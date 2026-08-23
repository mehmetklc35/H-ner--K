import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import { useSites } from '../context/SiteContext';
import { diffHoursMinutes, formatDistance } from '../utils/format';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

export default function AttendanceListScreen({ route, navigation }) {
  const { currentUser } = useAuth();
  const { getRecordsForEmployee } = useAttendance();
  const { getSiteById } = useSites();

  const employeeId = route?.params?.employeeId ?? currentUser.id;
  const employeeName = route?.params?.employeeName;
  const records = getRecordsForEmployee(employeeId);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>{employeeName ? `${employeeName} - Mesai` : 'Mesai Geçmişim'}</Text>

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz mesai kaydı yok.</Text>}
        renderItem={({ item, index }) => (
          <FadeSlideIn index={index}>
            <AnimatedPressable
              style={[styles.row, shadow.sm]}
              disabled={typeof item.latitude !== 'number'}
              onPress={() => {
                navigation.navigate('EmployeeLocation', {
                  employeeId,
                  employeeName: employeeName ?? currentUser.name,
                  site: item.siteId ? getSiteById(item.siteId) : null,
                  record: item,
                });
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.date}>{item.date}</Text>
                <Text style={styles.times}>
                  Giriş: {item.checkIn ?? '—'}   Çıkış: {item.checkOut ?? '—'}
                </Text>
                {item.siteName && (
                  <View style={styles.siteRow}>
                    <Ionicons name="location" size={11} color={colors.textMuted} />
                    <Text style={styles.siteText} numberOfLines={1}>{item.siteName}</Text>
                  </View>
                )}
                {typeof item.withinSite === 'boolean' && (
                  <View style={styles.withinRow}>
                    <Ionicons
                      name={item.withinSite ? 'checkmark-circle' : 'warning'}
                      size={11}
                      color={item.withinSite ? colors.success : colors.warning}
                    />
                    <Text style={[styles.withinText, { color: item.withinSite ? colors.success : colors.warning }]}>
                      {item.withinSite ? 'Şantiyede' : `Şantiye dışı (${formatDistance(item.distanceMeters)})`}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.duration}>
                {item.checkIn && item.checkOut ? diffHoursMinutes(item.checkIn, item.checkOut) : '—'}
              </Text>
              {typeof item.latitude === 'number' && (
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={{ marginLeft: 4 }} />
              )}
            </AnimatedPressable>
          </FadeSlideIn>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: {
    fontSize: 22, fontFamily: fonts.display, color: colors.text,
    paddingHorizontal: spacing.md, paddingTop: spacing.sm, marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  date: { fontSize: 15, fontFamily: fonts.bodyBold, color: colors.text },
  times: { fontSize: 12, color: colors.textMuted, marginTop: 4, fontFamily: fonts.body },
  siteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  siteText: { fontSize: 11, color: colors.textMuted, fontFamily: fonts.bodyMedium },
  withinRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  withinText: { fontSize: 11, fontFamily: fonts.bodyBold },
  duration: { fontSize: 14, fontFamily: fonts.display, color: colors.primary, marginLeft: spacing.sm },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
