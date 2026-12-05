import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/src/design-system/theme';

export function BrandHeader({ onProfile }: { onProfile?: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.brand} accessibilityLabel="Mostra">
        <Image
          accessibilityLabel="Winding Road K logo"
          source={require('../../../assets/brand/mostra-route-logo.png')}
          style={styles.logo}
        />
        <Text style={styles.name}>MOSTRA</Text>
      </View>
      {onProfile ? (
        <Pressable
          accessibilityLabel="Open profile and settings"
          accessibilityRole="button"
          hitSlop={10}
          onPress={onProfile}
          style={styles.profile}
        >
          <Ionicons color={colors.primary} name="person-outline" size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  brand: { alignItems: 'center', flexDirection: 'row' },
  logo: { height: 38, width: 38 },
  name: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginLeft: spacing.sm,
  },
  profile: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
});
