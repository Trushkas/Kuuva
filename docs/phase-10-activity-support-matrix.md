# Activity and metric support matrix

Status: baseline from current adapters and templates

| Activity            | HealthKit mapping     | Health Connect mapping               | Current static template coverage | Route expectation                                     |
| ------------------- | --------------------- | ------------------------------------ | -------------------------------- | ----------------------------------------------------- |
| Running             | `running`             | `running`                            | Clean Stats, Distance Focus      | Optional; current adapters do not import route points |
| Walking             | `walking`             | `walking`                            | Clean Stats, Distance Focus      | Optional; current adapters do not import route points |
| Cycling             | `cycling`             | `cycling` / `biking`                 | Clean Stats, Distance Focus      | Optional; current adapters do not import route points |
| Hiking              | `hiking`              | `hiking`                             | Clean Stats, Distance Focus      | Optional; current adapters do not import route points |
| Swimming            | `swimming`            | `swimming`                           | Clean Stats, Distance Focus      | Not assumed                                           |
| Strength training   | `strength_training`   | `strength_training` / `calisthenics` | Clean Stats, Training Session    | Not assumed                                           |
| Functional training | `functional_training` | `functional_training`                | Clean Stats, Training Session    | Not assumed                                           |
| Yoga                | `yoga`                | `yoga`                               | Clean Stats                      | Not assumed                                           |
| Other               | fallback `other`      | fallback `other`                     | Clean Stats                      | Not assumed                                           |

## Next audit questions

- Which optional metrics are actually returned on the selected iOS and
  Android devices?
- Which new activity types have enough useful fields for a creator template?
- Which activity-specific labels and units need product review?
- Can route points be acquired under the current permission and privacy
  scope before enabling map templates?
