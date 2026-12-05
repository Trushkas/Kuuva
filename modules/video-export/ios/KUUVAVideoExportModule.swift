import AVFoundation
import ExpoModulesCore
import UIKit

public class KUUVAVideoExportModule: Module {
  public func definition() -> ModuleDefinition {
    Name("KUUVAVideoExport")

    AsyncFunction("isAvailable") { () -> Bool in
      true
    }

    AsyncFunction("encodePngFrames") { (options: [String: Any]) async throws -> [String: Any] in
      let frames = options["frames"] as? [String] ?? []
      let width = options["width"] as? Int ?? 1080
      let height = options["height"] as? Int ?? 1920
      let fps = options["fps"] as? Int ?? 30
      guard !frames.isEmpty else {
        throw NSError(domain: "KUUVAVideoExport", code: 1, userInfo: [NSLocalizedDescriptionKey: "No rendered frames were supplied."])
      }
    let output = options["outputPath"] as? String ?? FileManager.default.temporaryDirectory.appendingPathComponent("kuuva-\(UUID().uuidString).mp4").path
      try encode(frames: frames, outputPath: output, width: width, height: height, fps: fps)
      return ["uri": URL(fileURLWithPath: output).absoluteString, "fileName": URL(fileURLWithPath: output).lastPathComponent, "width": width, "height": height, "fps": fps, "durationMs": Int(Double(frames.count) / Double(fps) * 1000)]
    }
  }

  private func encode(frames: [String], outputPath: String, width: Int, height: Int, fps: Int) throws {
    let outputURL = URL(fileURLWithPath: outputPath)
    try? FileManager.default.removeItem(at: outputURL)
    let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
    let settings: [String: Any] = [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: width * height * 4, AVVideoExpectedSourceFrameRateKey: fps, AVVideoMaxKeyFrameIntervalKey: fps]]
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB, kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height])
    guard writer.canAdd(input) else { throw NSError(domain: "KUUVAVideoExport", code: 2, userInfo: [NSLocalizedDescriptionKey: "The video writer could not accept its input."]) }
    writer.add(input)
    guard writer.startWriting() else {
      throw writer.error ?? NSError(domain: "KUUVAVideoExport", code: 6, userInfo: [NSLocalizedDescriptionKey: "The video writer could not start."])
    }
    writer.startSession(atSourceTime: .zero)
    for (index, framePath) in frames.enumerated() {
      while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
      let resolvedPath = URL(string: framePath)?.isFileURL == true ? (URL(string: framePath)?.path ?? framePath) : framePath
      guard FileManager.default.fileExists(atPath: resolvedPath), let image = UIImage(contentsOfFile: resolvedPath), let buffer = makeBuffer(image: image, width: width, height: height) else { throw NSError(domain: "KUUVAVideoExport", code: 3, userInfo: [NSLocalizedDescriptionKey: "A rendered video frame could not be loaded at \(resolvedPath)."] ) }
      if !adaptor.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(index), timescale: CMTimeScale(fps))) { throw writer.error ?? NSError(domain: "KUUVAVideoExport", code: 4, userInfo: [NSLocalizedDescriptionKey: "A video frame could not be encoded."]) }
    }
    input.markAsFinished()
    let semaphore = DispatchSemaphore(value: 0)
    writer.finishWriting { semaphore.signal() }
    semaphore.wait()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "KUUVAVideoExport", code: 5, userInfo: [NSLocalizedDescriptionKey: "The MP4 could not be finalized."]) }
  }

  private func makeBuffer(image: UIImage, width: Int, height: Int) -> CVPixelBuffer? {
    var buffer: CVPixelBuffer?
    CVPixelBufferCreate(kCFAllocatorDefault, width, height, kCVPixelFormatType_32ARGB, [kCVPixelBufferCGImageCompatibilityKey: true, kCVPixelBufferCGBitmapContextCompatibilityKey: true] as CFDictionary, &buffer)
    guard let buffer, let cgImage = image.cgImage else { return nil }
    CVPixelBufferLockBaseAddress(buffer, [])
    defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
    guard let context = CGContext(data: CVPixelBufferGetBaseAddress(buffer), width: width, height: height, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buffer), space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) else { return nil }
    context.setFillColor(UIColor.black.cgColor)
    context.fill(CGRect(x: 0, y: 0, width: width, height: height))
    context.interpolationQuality = .high
    context.draw(cgImage, in: AVMakeRect(aspectRatio: image.size, insideRect: CGRect(x: 0, y: 0, width: width, height: height)))
    return buffer
  }
}
