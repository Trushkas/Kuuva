package expo.modules.kuuvahealthconnect

import android.content.Context
import android.content.Intent
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import expo.modules.kotlin.activityresult.AppContextActivityResultContract
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.time.Instant
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.HashSet

private class HealthConnectPermissionContract :
  AppContextActivityResultContract<HashSet<String>, HashSet<String>> {
  private val delegate = PermissionController.createRequestPermissionResultContract()

  override fun createIntent(context: Context, input: HashSet<String>): Intent =
    delegate.createIntent(context, input)

  override fun parseResult(input: HashSet<String>, resultCode: Int, intent: Intent?): HashSet<String> =
    delegate.parseResult(resultCode, intent).toHashSet()
}

class KUUVAHealthConnectModule : Module() {
  private val providerPackage = "com.google.android.apps.healthdata"
  private val requiredPermissions = setOf(
    HealthPermission.getReadPermission(ExerciseSessionRecord::class),
  )
  private var moduleContext: Context? = null
  private lateinit var permissionLauncher: expo.modules.kotlin.activityresult.AppContextActivityResultLauncher<HashSet<String>, HashSet<String>>

  override fun definition() = ModuleDefinition {
    Name("KUUVAHealthConnect")

    OnCreate {
      moduleContext = appContext.reactContext
    }

    RegisterActivityContracts {
      permissionLauncher = registerForActivityResult(HealthConnectPermissionContract())
    }

    AsyncFunction("getAvailability") {
      val context = appContext.reactContext
      if (context == null) {
        "unavailable"
      } else {
        when (HealthConnectClient.getSdkStatus(context, providerPackage)) {
          HealthConnectClient.SDK_AVAILABLE -> "available"
          HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "update_required"
          else -> "unavailable"
        }
      }
    }

    AsyncFunction("requestWorkoutReadAccess") Coroutine { _: Map<String, Any?>? ->
      requestWorkoutReadAccess()
    }

    AsyncFunction("queryWorkouts") Coroutine { options: Map<String, Any?> ->
      queryWorkouts(options)
    }
  }

  private suspend fun requestWorkoutReadAccess(): Map<String, String> {
    val context = moduleContext ?: throw IllegalStateException("Android context is unavailable.")
    return when (HealthConnectClient.getSdkStatus(context, providerPackage)) {
      HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ->
        mapOf("status" to "failed", "code" to "HEALTH_CONNECT_UPDATE_REQUIRED")
      HealthConnectClient.SDK_AVAILABLE -> {
        val client = HealthConnectClient.getOrCreate(context)
        val granted = client.permissionController.getGrantedPermissions()
        if (granted.containsAll(requiredPermissions)) {
          mapOf("status" to "request_completed")
        } else {
          val result = permissionLauncher.launch(HashSet(requiredPermissions))
          if (result.containsAll(requiredPermissions)) {
            mapOf("status" to "request_completed")
          } else {
            mapOf(
              "status" to "failed",
              "code" to "HEALTH_CONNECT_PERMISSION_DENIED",
              "message" to "Workout access was not granted.",
            )
          }
        }
      }
      else -> mapOf("status" to "unavailable")
    }
  }

  private suspend fun queryWorkouts(options: Map<String, Any?>): Map<String, Any?> {
    val context = moduleContext ?: throw IllegalStateException("Android context is unavailable.")
    val client = HealthConnectClient.getOrCreate(context)
    val granted = client.permissionController.getGrantedPermissions()
    if (!granted.containsAll(requiredPermissions)) {
      throw IllegalStateException("Health Connect workout permission is not granted.")
    }
    val start = parseInstant(options["startDate"] as? String)
      ?: Instant.now().minusSeconds(180L * 24L * 60L * 60L)
    val end = parseInstant(options["endDate"] as? String) ?: Instant.now()
    val limit = (options["limit"] as? Number)?.toInt()?.coerceIn(1, 100) ?: 100
    val request = ReadRecordsRequest(
      ExerciseSessionRecord::class,
      timeRangeFilter = TimeRangeFilter.between(start, end),
      pageSize = limit,
      pageToken = options["cursor"] as? String,
    )
    val response = client.readRecords(request)
    return mapOf(
      "workouts" to response.records.map(::payload),
      "nextCursor" to response.pageToken,
      "hasMore" to (response.pageToken != null),
    )
  }

  private fun parseInstant(value: String?): Instant? =
    value?.let { runCatching { Instant.parse(it) }.getOrNull() }

  private fun payload(record: ExerciseSessionRecord): Map<String, Any?> = mapOf(
    "sourceWorkoutId" to record.metadata.id,
    "activityType" to exerciseName(record.exerciseType),
    "title" to "Health Connect workout",
    "startDate" to DateTimeFormatter.ISO_INSTANT.format(record.startTime),
    "endDate" to DateTimeFormatter.ISO_INSTANT.format(record.endTime),
    "timeZone" to (record.startZoneOffset ?: ZoneOffset.UTC).id,
    "durationSeconds" to (record.endTime.epochSecond - record.startTime.epochSecond).coerceAtLeast(0),
    "distanceMeters" to null,
    "activeEnergyKcal" to null,
    "totalEnergyKcal" to null,
    "averageHeartRateBpm" to null,
    "maxHeartRateBpm" to null,
    "elevationGainMeters" to null,
  )

  private fun exerciseName(type: Int): String = when (type) {
    ExerciseSessionRecord.EXERCISE_TYPE_RUNNING -> "running"
    ExerciseSessionRecord.EXERCISE_TYPE_WALKING -> "walking"
    ExerciseSessionRecord.EXERCISE_TYPE_BIKING,
    ExerciseSessionRecord.EXERCISE_TYPE_BIKING_STATIONARY -> "cycling"
    ExerciseSessionRecord.EXERCISE_TYPE_HIKING -> "hiking"
    ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_OPEN_WATER,
    ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL -> "swimming"
    ExerciseSessionRecord.EXERCISE_TYPE_CALISTHENICS -> "strength_training"
    ExerciseSessionRecord.EXERCISE_TYPE_YOGA -> "yoga"
    else -> "other"
  }
}
