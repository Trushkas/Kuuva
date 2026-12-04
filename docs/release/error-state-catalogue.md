# Error-state catalogue

| Failure                | Expected behavior                                  | Current status                                                          |
| ---------------------- | -------------------------------------------------- | ----------------------------------------------------------------------- |
| Provider unavailable   | Explain availability and allow retry/settings path | Implemented in connection flow; device test pending                     |
| Permission not granted | Explain limitation without trapping the user       | Implemented with provider-specific result handling; device test pending |
| No workouts            | Show a helpful empty state                         | Implemented                                                             |
| Missing metrics        | Omit unavailable metrics rather than showing zero  | Implemented in detail/render model                                      |
| Import failure         | Preserve existing records and offer safe retry     | Implemented in coordinator; recovery test pending                       |
| Unsupported activity   | Preserve or safely skip without crashing           | Mapper policy test pending                                              |
| Template incompatible  | Offer compatible templates                         | Implemented in template compatibility layer                             |
| Rendering failure      | Preserve editor state and allow retry              | Implemented in export surface; device test pending                      |
| Save/share failure     | Explain failure and preserve rendered file         | Implemented in coordinator; device test pending                         |
| Data deletion failure  | Report failure without claiming deletion           | Deletion flow not implemented                                           |
