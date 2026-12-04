# Strava feasibility decision

Date reviewed: 2026-12-04  
Decision: Conditional go for evaluation only; no production integration

## Evidence reviewed

- Strava requires OAuth 2.0 and registered applications for athlete data.
- New applications start in Single Player Mode, limited to the developer's
  own account until access is upgraded/reviewed.
- The documented default limits are 200 requests per 15 minutes and 2,000
  requests per day, with separate non-upload limits.
- Strava documents webhooks for deauthorization and to avoid polling.
- Strava requires compliance with its API Agreement and brand guidelines.
- Current activity-read scopes must be selected deliberately; `activity:read`
  and `activity:read_all` have different visibility implications.

Sources reviewed on 2026-12-04:

- [Strava getting started](https://developers.strava.com/docs/getting-started/)
- [Strava authentication](https://developers.strava.com/docs/authentication/)
- [Strava rate limits](https://developers.strava.com/docs/rate-limits/)
- [Strava API reference](https://developers.strava.com/docs/reference/)
- [Strava brand guidelines](https://developers.strava.com/guidelines/)

## Decision

KUUVA may continue a technical feasibility evaluation, but must not ship a
Strava connection button, request production credentials, or import Strava
data until eligibility, required approval, branding, data-retention,
deauthorization and deletion requirements are confirmed.

## Conditions for a future go decision

- Confirm the content-creation use case is eligible under the current API
  Agreement.
- Obtain the required app access/review outcome.
- Use OAuth with minimal read scopes and secure token storage.
- Implement webhook/deauthorization handling and rate-limit backoff.
- Preserve provider attribution and stable source identity.
- Document data deletion and privacy disclosures before release.

Until those conditions are met, Apple Health and Health Connect remain the
only supported source providers.
