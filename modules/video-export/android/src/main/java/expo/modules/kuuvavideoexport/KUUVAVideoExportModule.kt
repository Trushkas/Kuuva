package expo.modules.kuuvavideoexport

import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import android.net.Uri
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import kotlinx.coroutines.delay

class KUUVAVideoExportModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("KUUVAVideoExport")

    AsyncFunction("isAvailable") { true }

    AsyncFunction("encodePngFrames") Coroutine { options: Map<String, Any?> ->
      encode(options)
    }
  }

  private suspend fun encode(options: Map<String, Any?>): Map<String, Any> {
    val frames = (options["frames"] as? List<*>)?.filterIsInstance<String>().orEmpty()
    require(frames.isNotEmpty()) { "No rendered frames were supplied." }
    val width = (options["width"] as? Number)?.toInt() ?: 1080
    val height = (options["height"] as? Number)?.toInt() ?: 1920
    val fps = (options["fps"] as? Number)?.toInt() ?: 30
    val output = (options["outputPath"] as? String)?.let(::File)
      ?: File(appContext.reactContext!!.cacheDir, "kuuva-${UUID.randomUUID()}.mp4")
    output.parentFile?.mkdirs()
    if (output.exists()) output.delete()

    val format = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, width, height).apply {
      setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
      setInteger(MediaFormat.KEY_BIT_RATE, width * height * 4)
      setInteger(MediaFormat.KEY_FRAME_RATE, fps)
      setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
    }
    val codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
    val muxer = MediaMuxer(output.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    var track = -1
    var muxerStarted = false
    codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
    val surface = codec.createInputSurface()
    codec.start()

    fun drain(endOfStream: Boolean) {
      if (endOfStream) codec.signalEndOfInputStream()
      val info = MediaCodec.BufferInfo()
      while (true) {
        when (val index = codec.dequeueOutputBuffer(info, 10_000)) {
          MediaCodec.INFO_TRY_AGAIN_LATER -> if (!endOfStream) return
          MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> {
            check(!muxerStarted)
            track = muxer.addTrack(codec.outputFormat)
            muxer.start()
            muxerStarted = true
          }
          else -> if (index >= 0) {
            val buffer = codec.getOutputBuffer(index)
            if (buffer != null && info.size > 0 && muxerStarted) {
              buffer.position(info.offset)
              buffer.limit(info.offset + info.size)
              muxer.writeSampleData(track, buffer, info)
            }
            codec.releaseOutputBuffer(index, false)
            if ((info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return
          }
        }
      }
    }

    try {
      frames.forEach { frame ->
        val bitmap = BitmapFactory.decodeFile(Uri.parse(frame).path ?: frame)
          ?: error("A rendered video frame could not be loaded.")
        val canvas: Canvas = surface.lockCanvas(null)
        canvas.drawColor(Color.BLACK)
        val scale = minOf(width.toFloat() / bitmap.width, height.toFloat() / bitmap.height)
        val left = (width - bitmap.width * scale) / 2f
        val top = (height - bitmap.height * scale) / 2f
        canvas.drawBitmap(bitmap, null, android.graphics.RectF(left, top, left + bitmap.width * scale, top + bitmap.height * scale), null)
        surface.unlockCanvasAndPost(canvas)
        bitmap.recycle()
        drain(false)
        delay(1000L / fps)
      }
      drain(true)
    } finally {
      surface.release()
      codec.stop()
      codec.release()
      if (muxerStarted) muxer.stop()
      muxer.release()
    }
    return mapOf("uri" to Uri.fromFile(output).toString(), "fileName" to output.name, "width" to width, "height" to height, "fps" to fps, "durationMs" to (frames.size * 1000 / fps))
  }
}
