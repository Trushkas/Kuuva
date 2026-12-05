import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import type { TemplateDefinition } from '@/src/domain/models/template';
import { colors, spacing, typography } from '@/src/design-system/theme';

export function TemplateCard({
  template,
  compatible,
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
      <View style={[styles.preview, { backgroundColor: background }, selected && styles.selected]}>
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
        <Text numberOfLines={1} style={styles.name}>
          {displayName ?? template.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '31%',
    flexGrow: 1,
    maxWidth: '32%',
  },
  selected: { borderColor: colors.primary, borderWidth: 3 },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.62 },
  preview: {
    aspectRatio: 0.66,
    borderColor: 'transparent',
    borderRadius: 18,
    borderWidth: 0,
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: spacing.sm,
  },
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
  body: { paddingTop: spacing.sm },
  name: {
    color: colors.ink,
    fontSize: typography.secondary.fontSize,
    fontWeight: '800',
    textAlign: 'center',
  },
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
});
