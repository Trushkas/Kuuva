# Privacy data inventory

Status: implementation-aligned draft; policy and store review pending.

| Data                 | Purpose                                         | Storage                                                       | Transmission                                | Retention / deletion                                                          |
| -------------------- | ----------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------- |
| Workout fields       | Browse and create stories                       | App document storage                                          | No KUUVA server                             | Retained until app data is removed; explicit in-app deletion is pending       |
| Source identifiers   | Idempotent sync and attribution                 | App document storage                                          | No KUUVA server                             | Same as workout records                                                       |
| Route data           | Not imported by the current MVP adapters        | Not stored by current MVP path                                | None                                        | Not applicable                                                                |
| Editor project state | Restore current customization during navigation | In-memory store                                               | None                                        | Current project lasts for the app process; durable project storage is pending |
| Exported media       | Save/share user-created image                   | Temporary app file and user-selected Photos/share destination | Only through the user-selected share action | Temporary cleanup behavior requires device verification                       |
| Diagnostics          | Reliability during development                  | System/build logs                                             | No configured analytics service             | Review release logging before submission                                      |

The app must not claim that no data is transmitted until native SDK and
share-sheet behavior have been reviewed for the release configuration.
