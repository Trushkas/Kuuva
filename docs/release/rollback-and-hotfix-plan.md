# Rollback and hotfix plan

Before submission:

1. Tag the last stable source revision and retain both signed release
   artifacts.
2. Record bundle/application identifiers, version, build number and signing
   configuration for each candidate.
3. Keep a hotfix branch based on the submitted release candidate.
4. For a critical crash, data-loss or privacy issue, pause staged rollout when
   the store permits it and publish the smallest tested fix.
5. Do not introduce a persistence migration that makes the previous release
   unable to read user data without an explicit compatibility plan.

Monitor only privacy-reviewed aggregate signals: crashes, launch failures,
import/export success rates and broad performance timings.
