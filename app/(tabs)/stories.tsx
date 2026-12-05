import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';

import { AppCard } from '@/src/components/cards/AppCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { Screen } from '@/src/components/layout/Screen';
import { storyRepository } from '@/src/data/repositories/storyRepository';
import type { StoryRecord } from '@/src/domain/models/story';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';

type Filter = 'all' | 'favorites' | 'drafts' | 'deleted';
type Sort = 'newest' | 'oldest' | 'title';

export default function StoriesScreen() {
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [grid, setGrid] = useState(false);
  const load = useCallback(async () => {
    setStories(await storyRepository.list({ includeDeleted: filter === 'deleted' }));
  }, [filter]);
  useFocusEffect(useCallback(() => void load(), [load]));

  const visibleStories = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = stories.filter((story) => {
      const matchesFilter =
        filter === 'deleted'
          ? story.deletedAt !== null
          : story.deletedAt === null &&
            (filter === 'all' ||
              (filter === 'favorites' && story.favorite) ||
              (filter === 'drafts' && story.status === 'draft'));
      return matchesFilter && (!query || story.title.toLowerCase().includes(query));
    });
    return filtered.sort((left, right) => {
      if (sort === 'title') return left.title.localeCompare(right.title);
      const direction = sort === 'newest' ? -1 : 1;
      return (new Date(left.updatedAt).getTime() - new Date(right.updatedAt).getTime()) * direction;
    });
  }, [filter, search, sort, stories]);

  const refresh = async () =>
    setStories(await storyRepository.list({ includeDeleted: filter === 'deleted' }));
  const moveToTrash = (story: StoryRecord) =>
    Alert.alert('Move to Recently Deleted?', story.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await storyRepository.moveToTrash(story.id);
          await refresh();
        },
      },
    ]);
  const permanentlyDelete = (story: StoryRecord) =>
    Alert.alert('Delete permanently?', 'This story record cannot be recovered.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete permanently',
        style: 'destructive',
        onPress: async () => {
          await storyRepository.permanentlyDelete(story.id);
          await refresh();
        },
      },
    ]);

  return (
    <Screen fixedHeader={<BrandHeader />}>
      <Text style={styles.title}>My Stories</Text>
      <Text style={styles.subtitle}>
        Keep drafts, exports and favorite progress moments together.
      </Text>
      <TextInput
        accessibilityLabel="Search stories"
        onChangeText={setSearch}
        placeholder="Search stories"
        placeholderTextColor={colors.subtle}
        style={styles.search}
        value={search}
      />
      <View style={styles.filters}>
        {(['all', 'favorites', 'drafts', 'deleted'] as Filter[]).map((item) => (
          <Pressable
            accessibilityRole="button"
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.filter, filter === item && styles.filterActive]}
          >
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
              {item === 'all'
                ? 'All'
                : item === 'favorites'
                  ? 'Favorites'
                  : item === 'drafts'
                    ? 'Drafts'
                    : 'Recently deleted'}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.toolbar}>
        <View style={styles.sorts}>
          {(['newest', 'oldest', 'title'] as Sort[]).map((item) => (
            <Pressable
              key={item}
              onPress={() => setSort(item)}
              style={[styles.sort, sort === item && styles.sortActive]}
            >
              <Text style={[styles.sortText, sort === item && styles.sortTextActive]}>
                {item === 'newest' ? 'Newest' : item === 'oldest' ? 'Oldest' : 'A–Z'}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityLabel={grid ? 'Show list' : 'Show grid'}
          onPress={() => setGrid((value) => !value)}
        >
          <Ionicons
            color={colors.primary}
            name={grid ? 'list-outline' : 'grid-outline'}
            size={24}
          />
        </Pressable>
      </View>
      {visibleStories.length === 0 ? (
        <EmptyState
          title={filter === 'deleted' ? 'Nothing recently deleted' : 'No stories yet'}
          body={
            filter === 'drafts'
              ? 'Start customizing a workout to create a draft.'
              : 'Create a story from a completed workout to begin.'
          }
          icon={filter === 'favorites' ? 'heart-outline' : 'play-circle-outline'}
        />
      ) : (
        <View style={[styles.list, grid && styles.grid]}>
          {visibleStories.map((story) => (
            <AppCard key={story.id} style={[styles.card, grid && styles.gridCard]}>
              <View style={styles.cardHeader}>
                <View style={styles.thumbnail}>
                  {story.outputUri && story.outputKind === 'image' ? (
                    <Image source={{ uri: story.outputUri }} style={styles.thumbnailImage} />
                  ) : (
                    <Ionicons
                      color={colors.primary}
                      name={story.status === 'draft' ? 'create-outline' : 'play-outline'}
                      size={24}
                    />
                  )}
                </View>
                <View style={styles.cardCopy}>
                  <Text numberOfLines={1} style={styles.cardTitle}>
                    {story.title}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {story.status === 'draft' ? 'Draft' : 'Exported'} ·{' '}
                    {new Date(story.updatedAt).toLocaleDateString()}
                  </Text>
                </View>
                {story.deletedAt === null && (
                  <Pressable
                    accessibilityLabel="Favorite story"
                    onPress={async () => {
                      await storyRepository.toggleFavorite(story.id);
                      await refresh();
                    }}
                  >
                    <Ionicons
                      color={story.favorite ? colors.primary : colors.subtle}
                      name={story.favorite ? 'heart' : 'heart-outline'}
                      size={22}
                    />
                  </Pressable>
                )}
              </View>
              {story.deletedAt === null && story.templateId && (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/editor',
                      params: { workoutId: story.workoutId, templateId: story.templateId },
                    })
                  }
                >
                  <Text style={styles.action}>Continue editing</Text>
                </Pressable>
              )}
              <View style={styles.cardActions}>
                {story.deletedAt !== null ? (
                  <View style={styles.deletedActions}>
                    <Pressable
                      onPress={async () => {
                        await storyRepository.recover(story.id);
                        await refresh();
                      }}
                    >
                      <Text style={styles.action}>Recover</Text>
                    </Pressable>
                    <Pressable onPress={() => permanentlyDelete(story)}>
                      <Text style={styles.destructiveAction}>Delete permanently</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable onPress={() => moveToTrash(story)}>
                    <Text style={styles.action}>Move to deleted</Text>
                  </Pressable>
                )}
              </View>
            </AppCard>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.xl,
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  search: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.ink,
    fontSize: typography.secondary.fontSize,
    marginTop: spacing.lg,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md },
  filter: {
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '700' },
  filterTextActive: { color: colors.white },
  list: { gap: spacing.md, marginTop: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: { padding: spacing.md },
  gridCard: { width: '48%' },
  cardHeader: { alignItems: 'center', flexDirection: 'row' },
  thumbnail: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: radii.md,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  cardCopy: { flex: 1, marginHorizontal: spacing.md },
  thumbnailImage: { borderRadius: radii.md, height: 56, width: 56 },
  cardTitle: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  cardMeta: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: 4 },
  cardActions: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
  },
  action: { color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' },
  deletedActions: { flexDirection: 'row', gap: spacing.lg },
  destructiveAction: {
    color: colors.danger,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
  },
  toolbar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  sorts: { flexDirection: 'row', gap: spacing.xs },
  sort: {
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  sortActive: { backgroundColor: colors.surfaceTint, borderColor: colors.primary },
  sortText: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '700' },
  sortTextActive: { color: colors.primary },
});
