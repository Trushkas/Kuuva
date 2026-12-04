import ExpoModulesCore
import HealthKit

public class KUUVAHealthKitModule: Module {
  private let healthStore = HKHealthStore()

  public func definition() -> ModuleDefinition {
    Name("KUUVAHealthKit")

    AsyncFunction("isHealthDataAvailable") { () -> Bool in
      HKHealthStore.isHealthDataAvailable()
    }

    AsyncFunction("requestWorkoutReadAccess") { () async -> [String: String] in
      guard HKHealthStore.isHealthDataAvailable() else {
        return ["status": "unavailable"]
      }

      var readTypes = Set<HKObjectType>()
      readTypes.insert(HKObjectType.workoutType())
      if let activeEnergy = HKObjectType.quantityType(forIdentifier: .activeEnergyBurned) {
        readTypes.insert(activeEnergy)
      }
      if let distanceWalking = HKObjectType.quantityType(forIdentifier: .distanceWalkingRunning) {
        readTypes.insert(distanceWalking)
      }
      if let distanceCycling = HKObjectType.quantityType(forIdentifier: .distanceCycling) {
        readTypes.insert(distanceCycling)
      }

      do {
        try await healthStore.requestAuthorization(toShare: [], read: readTypes)
        return ["status": "request_completed"]
      } catch {
        return ["status": "failed", "code": "HEALTHKIT_AUTHORIZATION_REQUEST_FAILED", "message": error.localizedDescription]
      }
    }

    AsyncFunction("queryWorkouts") { (options: [String: Any]) async throws -> [String: Any] in
      guard HKHealthStore.isHealthDataAvailable() else {
        throw NSError(domain: "KUUVAHealthKit", code: 1, userInfo: [NSLocalizedDescriptionKey: "HealthKit is unavailable."])
      }

      let startDate = Self.date(options["startDate"] as? String) ?? Date(timeIntervalSinceNow: -180 * 24 * 60 * 60)
      let endDate = Self.date(options["endDate"] as? String) ?? Date()
      let limit = (options["limit"] as? Int) ?? 100
      let predicate = HKQuery.predicateForSamples(withStart: startDate, end: endDate, options: .strictStartDate)

      let samples: [HKWorkout] = try await withCheckedThrowingContinuation { continuation in
        let query = HKSampleQuery(
          sampleType: HKObjectType.workoutType(),
          predicate: predicate,
          limit: limit,
          sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: false)]
        ) { _, results, error in
          if let error {
            continuation.resume(throwing: error)
            return
          }
          continuation.resume(returning: (results as? [HKWorkout]) ?? [])
        }
        healthStore.execute(query)
      }

      return [
        "workouts": samples.map(Self.payload),
        "hasMore": samples.count == limit,
        "nextCursor": NSNull()
      ]
    }
  }

  private static func date(_ value: String?) -> Date? {
    guard let value else { return nil }
    return ISO8601DateFormatter().date(from: value)
  }

  private static func payload(_ workout: HKWorkout) -> [String: Any?] {
    let distance = workout.totalDistance?.doubleValue(for: HKUnit.meter())
    let energy = workout.totalEnergyBurned?.doubleValue(for: HKUnit.kilocalorie())
    return [
      "sourceWorkoutId": workout.uuid.uuidString,
      "activityType": activityName(workout.workoutActivityType),
      "title": title(workout.workoutActivityType),
      "startDate": ISO8601DateFormatter().string(from: workout.startDate),
      "endDate": ISO8601DateFormatter().string(from: workout.endDate),
      "timeZone": TimeZone.current.identifier,
      "durationSeconds": workout.duration,
      "distanceMeters": distance,
      "activeEnergyKcal": energy,
      "totalEnergyKcal": nil,
      "averageHeartRateBpm": nil,
      "maxHeartRateBpm": nil,
      "elevationGainMeters": nil
    ]
  }

  private static func activityName(_ type: HKWorkoutActivityType) -> String {
    switch type {
    case .running: return "running"
    case .walking: return "walking"
    case .cycling: return "cycling"
    case .hiking: return "hiking"
    case .swimming: return "swimming"
    case .traditionalStrengthTraining, .coreTraining, .functionalStrengthTraining: return "strength_training"
    case .flexibility, .mindAndBody: return "yoga"
    default: return "other"
    }
  }

  private static func title(_ type: HKWorkoutActivityType) -> String {
    switch type {
    case .running: return "Apple Health run"
    case .walking: return "Apple Health walk"
    case .cycling: return "Apple Health ride"
    case .hiking: return "Apple Health hike"
    case .swimming: return "Apple Health swim"
    default: return "Apple Health workout"
    }
  }
}
