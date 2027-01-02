# Release engineering product

V3 ships from protected main to the existing Vercel project. Every eligible release must pass the same checks, bind staging to the checked SHA, pass smoke tests and retain a usable recovery path. Netlify V1 and Cloudflare Workers V2 remain independent. See the [runbook](../README.md) for the three GitHub secret names and all application settings.
