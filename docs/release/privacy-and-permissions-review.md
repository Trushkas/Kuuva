# Privacy and permissions review

## Current behavior

- Apple Health is requested only after the user presses the connection action.
- Health Connect is requested only through the Android connection action.
- The MVP requests completed workout read access; route access is not part of
  the current import path.
- Imported data is kept locally by KUUVA's repository.
- The user can skip connection and continue into the app.

## Required before release

- Verify exact iOS HealthKit usage wording against the shipped data types.
- Verify Android Health Connect declarations and current Play policy.
- Add distinct disconnect and local-data deletion flows with confirmation.
- Review release logs for workout titles, identifiers, coordinates and tokens.
- Finalize privacy policy, App Store privacy answers and Play Data safety form.
