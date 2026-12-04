Pod::Spec.new do |s|
  s.name           = 'KUUVAVideoExport'
  s.version        = '1.0.0'
  s.summary        = 'KUUVA local silent MP4 frame encoder'
  s.description    = 'Expo module for encoding rendered PNG frames into a silent H.264 MP4.'
  s.author         = 'KUUVA'
  s.homepage       = 'https://kuuva.app'
  s.license        = { type: 'MIT' }
  s.platforms      = { ios: '15.1' }
  s.source         = { git: 'https://example.invalid/kuuva-video-export.git', tag: s.version.to_s }
  s.source_files   = '*.swift'
  s.swift_version  = '5.9'
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'AVFoundation'
end
