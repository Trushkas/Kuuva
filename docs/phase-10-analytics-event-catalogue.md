# Phase 10 analytics event catalogue

Status: schema only; no analytics SDK is installed or enabled.

Events must remain coarse and must never include raw workouts, titles,
metrics, route coordinates, tokens, generated media or personal identifiers.

| Event                       | Purpose                             | Allowed properties                                                          |
| --------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| `onboarding_completed`      | Measure first-run completion        | `connection_choice`: `apple_health`, `health_connect`, `skipped`            |
| `connection_flow_completed` | Measure provider connection success | `provider`, `result`: `success`, `empty`, `denied`, `unavailable`, `failed` |
| `workout_import_completed`  | Understand import reliability       | `provider`, `count_band`: `0`, `1_5`, `6_20`, `21_plus`                     |
| `template_selected`         | Understand template demand          | `template_id`, `output_mode`: `static`, `video`                             |
| `export_completed`          | Measure creation completion         | `media_type`, `preset_id`                                                   |
| `export_failed`             | Categorize failures                 | `media_type`, `error_category`, `retryable`                                 |

Before implementation, review consent, opt-out, retention, provider
processing, platform tracking rules and whether the selected SDK transmits
any automatic device or user identifiers.
