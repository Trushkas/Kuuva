import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/src/design-system/theme';

export function AppHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onBack}
          style={styles.back}
        >
          <Ionicons color={colors.ink} name="arrow-back" size={22} />
        </Pressable>
      ) : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', minHeight: 40 },
  back: { marginRight: spacing.md },
  title: { color: colors.ink, fontSize: typography.sectionTitle.fontSize, fontWeight: '700' },
});
