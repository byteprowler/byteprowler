# Infrastructure learning

## CI and production builds

A successful build in a runner with public defaults validates application code. Rebuild with Vercel production settings before staging because Next.js inlines public values. Recheck main after the build and smoke tests. Serializing deployments alone cannot detect a newer push.
