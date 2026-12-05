import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import type { TemplateDefinition } from '@/src/domain/models/template';
import { colors, spacing, typography } from '@/src/design-system/theme';

export function TemplateCard({
  template,
  compatible,
  reason,
  onPress,
  displayName,
  selected = false,
  previewImage,
}: {
  template: TemplateDefinition;
  compatible: boolean;
  reason?: string;
  onPress: () => void;
  displayName?: string;
  selected?: boolean;
  previewImage?: ImageSourcePropType;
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
        selected && styles.selected,
        pressed && styles.pressed,
        !compatible && styles.disabled,
      ]}
    >
      <View style={[styles.preview, { backgroundColor: background }]}>
        {previewImage ? (
          <Image
            accessibilityIgnoresInvertColors
            source={previewImage}
            style={styles.previewImage}
          />
        ) : (
          <>
            <Text style={styles.previewEyebrow}>MOSTRA</Text>
            <Text numberOfLines={2} style={styles.previewTitle}>
              {displayName ?? template.name}
            </Text>
            <View style={styles.previewMetric} />
            <Ionicons color={colors.white} name="play-circle-outline" size={27} />
          </>
        )}
        {selected && (
          <View style={styles.check}>
            <Ionicons color={colors.white} name="checkmark" size={17} />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={styles.name}>
            {displayName ?? template.name}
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
    flexBasis: '31%',
    flexGrow: 1,
    maxWidth: '32%',
    overflow: 'hidden',
  },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.62 },
  preview: { aspectRatio: 0.66, justifyContent: 'space-between', padding: spacing.sm },
  previewImage: { ...StyleSheet.absoluteFillObject, height: undefined, width: undefined },
  previewEyebrow: { color: colors.warm, fontSize: 9, fontWeight: '900', letterSpacing: 1.3 },
  previewTitle: { color: colors.white, fontSize: 15, fontWeight: '900', lineHeight: 18 },
  previewMetric: { backgroundColor: colors.warm, borderRadius: 3, height: 7, width: '55%' },
  check: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderRadius: 15,
    borderWidth: 2,
    height: 30,
    justifyContent: 'center',
    position: 'absolute',
    right: 7,
    top: 7,
    width: 30,
  },
  body: { paddingHorizontal: 4, paddingVertical: spacing.sm },
  nameRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.ink, flex: 1, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  description: {
    color: colors.muted,
    fontSize: typography.caption.fontSize,
    lineHeight: 16,
    marginTop: 4,
  },
  metaRow: { display: 'none' },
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
