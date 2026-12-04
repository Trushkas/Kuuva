Pod::Spec.new do |s|
  s.name           = 'KUUVAHealthKit'
  s.version        = '1.0.0'
  s.summary        = 'KUUVA Apple HealthKit integration'
  s.description    = 'Local Expo module for importing completed Apple Health workouts.'
  s.author         = 'KUUVA'
  s.homepage       = 'https://kuuva.app'
  s.license        = { type: 'MIT' }
  s.platforms      = { ios: '15.1' }
  s.source         = { git: 'https://example.invalid/kuuva-healthkit.git', tag: s.version.to_s }
  s.source_files   = '*.swift'
  s.swift_version  = '5.9'
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'HealthKit'
end
