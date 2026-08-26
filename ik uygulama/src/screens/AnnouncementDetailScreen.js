// useEffect(..., []): ekran ilk açıldığında BİR KEZ çalışır. Burada bunu
// "bu duyuruyu okundu olarak işaretle" için kullanıyoruz - web'deki
// componentDidMount ile aynı mantık.

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useAnnouncements } from '../context/AnnouncementContext';

export default function AnnouncementDetailScreen({ route, navigation }) {
  const { announcement } = route.params;
  const { currentUser } = useAuth();
  const { markAsRead, deleteAnnouncement } = useAnnouncements();

  useEffect(() => {
    markAsRead(announcement.id, currentUser.id);
  }, []);

  function handleDelete() {
    Alert.alert('Duyuruyu sil', 'Bu duyuru silinsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAnnouncement(announcement.id);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Hata', err.message);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        {announcement.priority === 'important' && (
          <View style={styles.importantBadge}>
            <Ionicons name="alert-circle" size={14} color="#fff" />
            <Text style={styles.importantBadgeText}>Önemli Duyuru</Text>
          </View>
        )}
        <Text style={styles.title}>{announcement.title}</Text>
        <Text style={styles.meta}>{announcement.author} · {announcement.date}</Text>
        <Text style={styles.body}>{announcement.body}</Text>

        {currentUser.role === 'admin' && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Duyuruyu Sil</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  importantBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    backgroundColor: colors.danger, paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.sm, marginBottom: spacing.sm,
  },
  importantBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  title: { fontSize: 20, fontFamily: fonts.display, color: colors.text, marginBottom: 4 },
  meta: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.md },
  body: { fontSize: 14, color: colors.text, lineHeight: 22 },
  deleteButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: spacing.xl, paddingVertical: spacing.md,
  },
  deleteButtonText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
