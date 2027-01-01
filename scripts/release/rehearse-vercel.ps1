#requires -Version 7.4
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$CandidatePath,
  [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$CandidateSha,
  [Parameter(Mandatory)][ValidatePattern('^prj_[a-zA-Z0-9]+$')][string]$ProjectId,
  [ValidateSet('preview')][string]$Target = 'preview',
  [ValidateRange(1024,65535)][int]$Port = 4187
)

$ErrorActionPreference = 'Stop'
if ($Target -cne 'preview') { throw 'Only the local Preview environment is allowed.' }
if ((Test-Path Env:VERCEL_PROJECT_ID) -or (Test-Path Env:VERCEL_ORG_ID) -or (Test-Path Env:VERCEL_ENV) -or (Test-Path Env:VERCEL_TARGET_ENV)) {
  throw 'Clear the Vercel project and team environment overrides before rehearsal.'
}

Push-Location -LiteralPath $CandidatePath
try {
  $root = git rev-parse --show-toplevel
  if ($LASTEXITCODE -ne 0 -or (Resolve-Path -LiteralPath $root).Path -ne (Get-Location).Path) {
    throw 'Use the root of an isolated candidate checkout.'
  }
  $revision = git rev-parse HEAD
  if ($LASTEXITCODE -ne 0 -or $revision -cne $CandidateSha) { throw 'Candidate SHA does not match.' }
  $changes = git --no-optional-locks status --porcelain
  if ($LASTEXITCODE -ne 0 -or $changes) { throw 'Candidate checkout must have a clean Git status.' }

  $project = Get-Content -LiteralPath '.vercel/project.json' -Raw | ConvertFrom-Json
  if ($project.projectId -cne $ProjectId) { throw 'Linked project is not the approved Vercel project.' }

  # Refresh only Preview settings using the existing verified link.
  & vercel pull --environment=preview --non-interactive
  if ($LASTEXITCODE -ne 0) { throw 'Vercel Preview settings pull failed.' }
  $project = Get-Content -LiteralPath '.vercel/project.json' -Raw | ConvertFrom-Json
  if ($project.projectId -cne $ProjectId) { throw 'Vercel project link changed during Preview pull.' }

  & vercel build --environment=preview --non-interactive
  if ($LASTEXITCODE -ne 0) { throw 'Local Vercel Preview build failed.' }
  foreach ($artifact in @('.vercel/output/config.json', '.next/standalone/server.js')) {
    if (!(Test-Path -LiteralPath $artifact -PathType Leaf)) { throw "Missing build artifact: $artifact" }
  }

  foreach ($asset in @('public', '.next/static')) {
    $destination = Join-Path '.next/standalone' $asset
    New-Item -ItemType Directory -Path $destination -Force | Out-Null
    foreach ($entry in Get-ChildItem -LiteralPath $asset -Force) {
      Copy-Item -LiteralPath $entry.FullName -Destination $destination -Recurse -Force
    }
  }

  $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Port)
  $listener.Start()
  $listener.Stop()
  $nodeExecutable = & node -p 'process.execPath'
  if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $nodeExecutable -PathType Leaf)) { throw 'Node executable unavailable.' }
  $server = Start-Process -FilePath $nodeExecutable -ArgumentList 'server.js' -WorkingDirectory (
    (Resolve-Path -LiteralPath '.next/standalone').Path
  ) -Environment @{ HOSTNAME = '127.0.0.1'; PORT = [string]$Port } -WindowStyle Hidden -PassThru
  try {
    $origin = "http://127.0.0.1:$Port"
    $deadline = [DateTime]::UtcNow.AddSeconds(30)
    do {
      if ($server.HasExited) { throw 'The local standalone server exited before route checks.' }
      try {
        $homepageResponse = Invoke-WebRequest -Uri "$origin/" -TimeoutSec 2 -MaximumRedirection 0 -SkipHttpErrorCheck
      } catch {
        $homepageResponse = $null
      }
      if ($homepageResponse) { break }
      Start-Sleep -Milliseconds 300
    } while ([DateTime]::UtcNow -lt $deadline)
    if (!$homepageResponse -or $homepageResponse.StatusCode -ne 200) { throw 'The local homepage did not respond with HTTP 200.' }
    'PASS /'

    foreach ($path in @('/projects', '/privacy', '/google1ab91fb4cfeffaae.html')) {
      $response = Invoke-WebRequest -Uri "$origin$path" -TimeoutSec 10 -MaximumRedirection 0 -SkipHttpErrorCheck
      if ($response.StatusCode -ne 200) { throw "Expected HTTP 200 from $path." }
      if ($path.EndsWith('.html') -and [Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray()).TrimEnd() -cne
        'google-site-verification: google1ab91fb4cfeffaae.html') { throw 'Verification file content differs.' }
      "PASS $path"
    }
  } finally {
    if (!$server.HasExited) { Stop-Process -InputObject $server }
  }
} finally {
  Pop-Location
}
