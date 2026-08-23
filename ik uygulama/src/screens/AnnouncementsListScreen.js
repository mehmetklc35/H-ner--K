import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useAnnouncements } from '../context/AnnouncementContext';
import FloatingAddButton from '../components/FloatingAddButton';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

export default function AnnouncementsListScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { announcements } = useAnnouncements();
  const isAdmin = currentUser.role === 'admin';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Duyurular</Text>
        {isAdmin && (
          <FloatingAddButton onPress={() => navigation.navigate('AnnouncementForm')} />
        )}
      </View>

      <FlatList
        data={announcements}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz duyuru yok.</Text>}
        renderItem={({ item, index }) => {
          const isUnread = !item.readBy.includes(currentUser.id);
          return (
            <FadeSlideIn index={index}>
              <AnimatedPressable
                style={[styles.row, shadow.sm]}
                onPress={() => navigation.navigate('AnnouncementDetail', { announcement: item })}
              >
                {isUnread && <View style={styles.unreadDot} />}
                <View style={{ flex: 1 }}>
                  <View style={styles.rowTop}>
                    <Text
                      style={[styles.itemTitle, isUnread && styles.itemTitleUnread]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {item.priority === 'important' && (
                      <View style={styles.importantBadge}>
                        <Text style={styles.importantBadgeText}>Önemli</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.snippet} numberOfLines={2}>{item.body}</Text>
                  <Text style={styles.meta}>{item.author} · {item.date}</Text>
                </View>
              </AnimatedPressable>
            </FadeSlideIn>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm,
  },
  title: { fontSize: 24, fontFamily: fonts.display, color: colors.text },
  addButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  row: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.sm,
  },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary,
    marginRight: spacing.sm, marginTop: 6,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  itemTitle: { fontSize: 15, fontWeight: '500', color: colors.text, flexShrink: 1 },
  itemTitleUnread: { fontWeight: '700' },
  importantBadge: { backgroundColor: colors.danger + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm },
  importantBadgeText: { fontSize: 10, fontWeight: '700', color: colors.danger },
  snippet: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  meta: { fontSize: 11, color: colors.textMuted, marginTop: 6 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
