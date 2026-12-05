import { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/src/design-system/theme';

export function Screen({
  children,
  contentContainerStyle,
  fixedHeader,
  fixedFooter,
}: PropsWithChildren<{
  contentContainerStyle?: StyleProp<ViewStyle>;
  fixedFooter?: ReactNode;
  fixedHeader?: ReactNode;
}>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      {fixedHeader ? (
        <View style={[styles.fixedHeader, { paddingTop: insets.top }]}>{fixedHeader}</View>
      ) : null}
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: fixedHeader ? spacing.md : Math.max(insets.top, spacing.lg) },
          { paddingBottom: fixedFooter ? spacing.xl + 84 : Math.max(insets.bottom, spacing.xl) },
          contentContainerStyle,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {fixedFooter ? (
        <View style={[styles.fixedFooter, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
          {fixedFooter}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.background, flex: 1 },
  fixedHeader: {
    backgroundColor: colors.background,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  fixedFooter: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  container: {
    backgroundColor: colors.background,
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
