// Bu ekran artık sadece "employee" rolündeki kullanıcılara gösteriliyor
// (RootNavigator'da öyle ayarladık), bu yüzden içeride role kontrolü YOK —
// gelen currentUser zaten bir çalışan. Sadece kendi izinlerini employeeId ile filtreliyoruz.

import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useLeaves } from '../context/LeaveContext';
import FloatingAddButton from '../components/FloatingAddButton';
import FadeSlideIn from '../components/FadeSlideIn';

function badgeColor(status) {
  if (status === 'Onaylandı') return colors.success;
  if (status === 'Reddedildi') return colors.danger;
  return colors.warning;
}

export default function LeaveScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { requests } = useLeaves();
  const myRequests = requests.filter((r) => r.employeeId === currentUser.id);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>İzinlerim</Text>
        <FloatingAddButton onPress={() => navigation.navigate('LeaveRequestForm')} />
      </View>

      <FlatList
        data={myRequests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz bir izin talebin bulunmuyor.</Text>
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn index={index}>
            <View style={[styles.card, shadow.sm]}>
              <View style={styles.cardTop}>
                <Text style={styles.type}>{item.type}</Text>
                <View style={[styles.badge, { backgroundColor: badgeColor(item.status) + '20' }]}>
                  <Text style={[styles.badgeText, { color: badgeColor(item.status) }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.dates}>{item.startDate} – {item.endDate}</Text>
            </View>
          </FadeSlideIn>
        )}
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
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontSize: 15, fontWeight: '600', color: colors.text },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.sm },
  badgeText: { fontSize: 11, fontWeight: '700' },
  dates: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
