import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TemplateDefinition } from '@/src/domain/models/template';
import { colors, spacing, typography } from '@/src/design-system/theme';

export function TemplateCard({
  template,
  compatible,
  reason,
  onPress,
}: {
  template: TemplateDefinition;
  compatible: boolean;
  reason?: string;
  onPress: () => void;
}) {
  const background = template.background.value.split('|')[0] ?? colors.primary;
  const pack =
    template.id === 'training-session'
      ? 'Gym'
      : template.id === 'distance-focus'
        ? 'Dynamic'
        : 'Minimal';
  return (
    <Pressable
      accessibilityLabel={`${template.name}${compatible ? '' : ', unavailable for this workout'}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: !compatible }}
      disabled={!compatible}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
        !compatible && styles.disabled,
      ]}
    >
      <View style={[styles.preview, { backgroundColor: background }]}>
        <Text style={styles.previewEyebrow}>KUUVA</Text>
        <Text numberOfLines={2} style={styles.previewTitle}>
          {template.name}
        </Text>
        <View style={styles.previewMetric} />
        <Text style={styles.previewRatio}>{template.aspectRatio.replace('_', ' · ')}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={styles.name}>
            {template.name}
          </Text>
          <Ionicons
            color={compatible ? colors.primary : colors.subtle}
            name={compatible ? 'chevron-forward' : 'lock-closed-outline'}
            size={16}
          />
        </View>
        <Text numberOfLines={2} style={styles.description}>
          {template.description}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.pack}>{pack}</Text>
          <Text style={styles.meta}>
            {template.outputModes.includes('static') ? 'Static' : 'Video'}
          </Text>
        </View>
        {!compatible && reason ? <Text style={styles.warning}>{reason}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    maxWidth: '49%',
    overflow: 'hidden',
  },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.62 },
  preview: { aspectRatio: 0.82, justifyContent: 'space-between', padding: spacing.md },
  previewEyebrow: { color: colors.warm, fontSize: 9, fontWeight: '900', letterSpacing: 1.3 },
  previewTitle: { color: colors.white, fontSize: 18, fontWeight: '900', lineHeight: 21 },
  previewMetric: { backgroundColor: colors.warm, borderRadius: 3, height: 7, width: '55%' },
  previewRatio: { color: colors.cardText, fontSize: 9, fontWeight: '700' },
  body: { padding: spacing.sm },
  nameRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.ink, flex: 1, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  description: {
    color: colors.muted,
    fontSize: typography.caption.fontSize,
    lineHeight: 16,
    marginTop: 4,
  },
  metaRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  pack: {
    backgroundColor: colors.lilac,
    borderRadius: 999,
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  meta: { color: colors.subtle, fontSize: 10, fontWeight: '700' },
  warning: { color: colors.danger, fontSize: 10, lineHeight: 14, marginTop: spacing.xs },
});
