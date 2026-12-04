import ExpoModulesCore
import HealthKit
import CoreLocation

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
      readTypes.insert(HKSeriesType.workoutRoute())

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

      var workouts: [[String: Any?]] = []
      for sample in samples {
        workouts.append(await Self.payload(sample, healthStore: healthStore))
      }

      return [
        "workouts": workouts,
        "hasMore": samples.count == limit,
        "nextCursor": NSNull()
      ]
    }
  }

  private static func date(_ value: String?) -> Date? {
    guard let value else { return nil }
    return ISO8601DateFormatter().date(from: value)
  }

  private static func payload(_ workout: HKWorkout, healthStore: HKHealthStore) async -> [String: Any?] {
    let distance = workout.totalDistance?.doubleValue(for: HKUnit.meter())
    let energy = workout.totalEnergyBurned?.doubleValue(for: HKUnit.kilocalorie())
    let route = try? await routePayload(for: workout, healthStore: healthStore)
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
      "elevationGainMeters": nil,
      "route": route ?? nil
    ]
  }

  private static func routePayload(for workout: HKWorkout, healthStore: HKHealthStore) async throws -> [String: Any] {
    let predicate = HKQuery.predicateForObjects(from: workout)
    let routes: [HKWorkoutRoute] = try await withCheckedThrowingContinuation { continuation in
      let query = HKSampleQuery(
        sampleType: HKSeriesType.workoutRoute(),
        predicate: predicate,
        limit: 1,
        sortDescriptors: nil
      ) { _, results, error in
        if let error {
          continuation.resume(throwing: error)
          return
        }
        continuation.resume(returning: (results as? [HKWorkoutRoute]) ?? [])
      }
      healthStore.execute(query)
    }

    guard let route = routes.first else {
      throw NSError(domain: "KUUVAHealthKit", code: 2, userInfo: [NSLocalizedDescriptionKey: "No workout route found."])
    }

    let locations: [CLLocation] = try await withCheckedThrowingContinuation { continuation in
      var collected: [CLLocation] = []
      let query = HKWorkoutRouteQuery(route: route) { _, batch, done, error in
        if let error {
          continuation.resume(throwing: error)
          return
        }
        if let batch {
          collected.append(contentsOf: batch)
        }
        if done {
          continuation.resume(returning: collected)
        }
      }
      healthStore.execute(query)
    }

    let routeDistance = zip(locations.dropLast(), locations.dropFirst()).reduce(0.0) { total, pair in
      total + pair.0.distance(from: pair.1)
    }

    let maxRoutePoints = 1200
    let stride = max(1, Int(ceil(Double(locations.count) / Double(maxRoutePoints))))
    let sampledLocations = locations.enumerated().compactMap { index, location in
      index % stride == 0 || index == locations.count - 1 ? location : nil
    }

    return [
      "id": route.uuid.uuidString,
      "sourceRouteId": route.uuid.uuidString,
      "pointCount": locations.count,
      "distanceMeters": routeDistance,
      "points": sampledLocations.map { location in
        [
          "latitude": location.coordinate.latitude,
          "longitude": location.coordinate.longitude,
          "timestamp": ISO8601DateFormatter().string(from: location.timestamp),
          "elevationMeters": location.altitude >= 0 ? (location.altitude as Any) : (NSNull() as Any)
        ]
      }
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
