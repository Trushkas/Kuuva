import { StyleSheet, Text, View } from 'react-native';

const BUILD_VERSION = '0.1.0';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.wordmark}>KUUVA</Text>
      <Text style={styles.subtitle}>Create your fitness story.</Text>
      <Text style={styles.version}>Foundation build {BUILD_VERSION}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#FBFAFE',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  wordmark: {
    color: '#29133F',
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 6,
  },
  subtitle: {
    color: '#624C73',
    fontSize: 16,
    marginTop: 12,
  },
  version: {
    bottom: 32,
    color: '#8A7C96',
    fontSize: 12,
    position: 'absolute',
  },
});
