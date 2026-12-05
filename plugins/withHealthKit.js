const {
  withAndroidManifest,
  withEntitlementsPlist,
  withInfoPlist,
} = require('@expo/config-plugins');

module.exports = function withHealthKitAndConnect(config) {
  config = withInfoPlist(config, (mod) => {
    mod.modResults.NSHealthShareUsageDescription =
      'Mostra reads completed workouts and supported metrics so you can create visual workout stories.';
    return mod;
  });
  config = withEntitlementsPlist(config, (mod) => {
    mod.modResults['com.apple.developer.healthkit'] = true;
    return mod;
  });
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const permissions = manifest['uses-permission'] ?? [];
    if (
      !permissions.some(
        (permission) =>
          permission.$?.['android:name'] === 'android.permission.health.READ_EXERCISE',
      )
    ) {
      permissions.push({ $: { 'android:name': 'android.permission.health.READ_EXERCISE' } });
    }
    manifest['uses-permission'] = permissions;
    const queries = manifest.queries?.[0] ?? {};
    const packages = queries.package ?? [];
    if (
      !packages.some((entry) => entry.$?.['android:name'] === 'com.google.android.apps.healthdata')
    ) {
      packages.push({ $: { 'android:name': 'com.google.android.apps.healthdata' } });
    }
    queries.package = packages;
    manifest.queries = [queries];
    return mod;
  });
};
