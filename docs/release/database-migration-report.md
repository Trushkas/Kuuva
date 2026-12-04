# Database and migration report

Status: release blocker.

The current MVP stores persisted state in one JSON document in the app's
document directory. It has no explicit schema version, migration runner or
atomic transaction boundary. Workout writes are validated before being
serialized, but interruption recovery has not been proven on a device.

Before store release, add a versioned persistence envelope and test upgrade,
interrupted write, malformed state and recovery without silently deleting
records. A database migration is not required if the JSON store is formally
versioned and its recovery guarantees are demonstrated.
