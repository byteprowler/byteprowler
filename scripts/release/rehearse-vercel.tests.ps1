#requires -Version 7.4
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot 'rehearse-vercel.ps1'
$tokens = $errors = $null
$ast = [System.Management.Automation.Language.Parser]::ParseFile($path, [ref]$tokens, [ref]$errors)
if ($errors.Count) { throw 'Rehearsal script has syntax errors.' }

# Exercise the real parameter and link guards in isolation, without executing the rehearsal.
$binding = [scriptblock]::Create($ast.ParamBlock.Extent.Text + [char]10 + '$ProjectId')
$id = 'prj_fZjnSUQemzADvjna7oG44zEJR6wn'
$argsForCandidate = @{ CandidatePath = 'synthetic'; CandidateSha = ('a' * 40); ProjectId = $id }
if ((& $binding @argsForCandidate -Target preview) -cne $id) { throw 'Existing project rejected in Preview mode.' }
'PASS shared project accepted for Preview'

foreach ($target in @('production', 'development', 'staging')) {
  $rejected = $false
  try { & $binding @argsForCandidate -Target $target | Out-Null } catch { $rejected = $true }
  if (!$rejected) { throw "Unexpected target accepted: $target" }
}
'PASS non-Preview targets rejected'

$guard = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.IfStatementAst] -and
  $n.Extent.Text -like '*$project.projectId -cne $ProjectId*' }, $true)
if ($guard.Count -ne 2) { throw 'Expected link checks before and after pull.' }
foreach ($check in $guard) {
  $ProjectId = $id
  $project = @{ projectId = $id }
  & ([scriptblock]::Create($check.Extent.Text))
  $project = @{ projectId = 'prj_wrong' }
  $rejected = $false
  try { & ([scriptblock]::Create($check.Extent.Text)) } catch { $rejected = $true }
  if (!$rejected) { throw 'Wrong project accepted.' }
}
'PASS exact linked project enforced before and after pull'

$commands = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] -and
  $n.GetCommandName() -eq 'vercel' }, $true)
$actual = @($commands | ForEach-Object { ($_.CommandElements | ForEach-Object { $_.Extent.Text }) -join ' ' })
$expected = @('vercel pull --environment=preview --non-interactive', 'vercel build --environment=preview --non-interactive')
if (($actual -join [char]10) -cne ($expected -join [char]10)) { throw 'Vercel command allowlist changed.' }
'PASS only explicit Preview pull and local build calls'
