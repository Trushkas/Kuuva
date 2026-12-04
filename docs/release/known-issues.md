# Known issues

1. Physical-device release evidence is pending for both platforms.
2. JSON persistence has no schema version or migration runner yet.
3. Settings does not yet expose separate disconnect and local-data deletion.
4. Editor projects are process-local and are not restored after termination.
5. Simulator/CoreSimulator is unavailable on the current Xcode installation;
   iOS device testing must use the physical-device path until repaired.
