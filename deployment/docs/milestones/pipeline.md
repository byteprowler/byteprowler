# V3 CI and manual recovery

fix/v3-vercel-pipeline starts at 5dacaf5 on protected main. The previous manual launch process is retired. One CI job gates Vercel staging and promotion of the exact checked main revision. Tests exercise PR isolation, provider identity and movement of main during staging.

[Runbook](../../README.md) · [Verification](../VERIFICATION.md) · [Handoff](../STATUS.md)
