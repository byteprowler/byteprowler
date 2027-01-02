# Release decisions

## One CI workflow for protected main

Use one dependency graph for PR validation, push builds and manual rebuilds. Rebuild the checked revision for Production so public values match the existing Vercel project. Serialize promotion, check the live ref twice around staging and verify the Vercel alias afterwards. The branch rules and ordinary review process govern changes. The workflow has read-only repository permissions. Provider authorization requires the existing V3 project and the current alias.

The earlier scheduler and host-independent promotion plan were retired after V3 became main. V1 keeps its Netlify guard and V2 stays in its Workers branch. The tracked CLI rehearsal remains Preview-only.
