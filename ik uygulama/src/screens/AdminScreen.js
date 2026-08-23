import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useLeaves } from '../context/LeaveContext';
import { useEmployees } from '../context/EmployeeContext';
import { useAttendance } from '../context/AttendanceContext';
import { useSites } from '../context/SiteContext';
import { formatDistance } from '../utils/format';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

function badgeColor(status) {
  if (status === 'Onaylandı') return colors.success;
  if (status === 'Reddedildi') return colors.danger;
  return colors.warning;
}

// Bir şantiyeye atanmış her çalışan için bugünkü mesai durumunu gösteren sıra.
// Admin, tek bakışta "kim nerede, saat kaçta girdi, şantiyede mi" görüyor.
// Dokununca haritada konumunu görebiliyor.
function FieldStatusRow({ employee, site, navigation }) {
  const { getTodayRecord } = useAttendance();
  const today = getTodayRecord(employee.id);

  return (
    <AnimatedPressable
      style={[styles.fieldRow, shadow.sm]}
      onPress={() =>
        navigation.navigate('EmployeeLocation', {
          employeeId: employee.id,
          employeeName: employee.name,
          site,
        })
      }
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.fieldName}>{employee.name}</Text>
        <View style={styles.fieldSiteRow}>
          <Ionicons name="location-outline" size={11} color={colors.textMuted} />
          <Text style={styles.fieldSite} numberOfLines={1}>{site.name}</Text>
        </View>
        {!today && <Text style={styles.fieldTime}>Henüz giriş yapmadı</Text>}
        {today && (
          <Text style={styles.fieldTime}>
            Giriş: {today.checkIn}{today.checkOut ? `  ·  Çıkış: ${today.checkOut}` : ''}
          </Text>
        )}
      </View>
      {today && typeof today.withinSite === 'boolean' ? (
        <View style={styles.statusBadge}>
          <Ionicons
            name={today.withinSite ? 'checkmark-circle' : 'warning'}
            size={14}
            color={today.withinSite ? colors.success : colors.warning}
          />
          <Text style={[styles.statusText, { color: today.withinSite ? colors.success : colors.warning }]}>
            {today.withinSite ? 'Şantiyede' : formatDistance(today.distanceMeters)}
          </Text>
        </View>
      ) : (
        <View style={styles.statusBadge}>
          <Ionicons name="ellipse-outline" size={12} color={colors.textMuted} />
          <Text style={[styles.statusText, { color: colors.textMuted }]}>Bekleniyor</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={{ marginLeft: 4 }} />
    </AnimatedPressable>
  );
}

export default function AdminScreen({ navigation }) {
  const { requests, updateStatus } = useLeaves();
  const { employees } = useEmployees();
  const { getSiteById } = useSites();
  const pending = requests.filter((r) => r.status === 'Bekliyor');
  const resolved = requests.filter((r) => r.status !== 'Bekliyor');

  const fieldWorkers = employees
    .filter((e) => e.siteId)
    .map((e) => ({ employee: e, site: getSiteById(e.siteId) }))
    .filter((f) => f.site);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Yönetim</Text>
          <Text style={styles.subtitle}>Saha, izin ve şantiye yönetimi</Text>
        </View>
        <TouchableOpacity style={styles.sitesButton} onPress={() => navigation.navigate('SitesList')}>
          <Ionicons name="location" size={16} color={colors.primary} />
          <Text style={styles.sitesButtonText}>Şantiyeler</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.sectionTitle}>Bugün Sahada</Text>
        {fieldWorkers.length === 0 ? (
          <Text style={styles.emptyText}>Henüz şantiyeye atanmış çalışan yok.</Text>
        ) : (
          fieldWorkers.map(({ employee, site }, index) => (
            <FadeSlideIn index={index} key={employee.id}>
              <FieldStatusRow employee={employee} site={site} navigation={navigation} />
            </FadeSlideIn>
          ))
        )}

        <Text style={styles.sectionTitle}>
          Bekleyen İzin Talepleri {pending.length > 0 && `(${pending.length})`}
        </Text>

        {pending.length === 0 ? (
          <Text style={styles.emptyText}>Bekleyen talep yok 🎉</Text>
        ) : (
          pending.map((item, index) => (
            <FadeSlideIn index={index} key={item.id}>
              <View style={styles.card}>
                <Text style={styles.name}>{item.employeeName}</Text>
                <Text style={styles.type}>{item.type}</Text>
                <Text style={styles.dates}>{item.startDate} – {item.endDate}</Text>

                <View style={styles.actionRow}>
                  <AnimatedPressable
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => updateStatus(item.id, 'Onaylandı')}
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.actionText}>Onayla</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => updateStatus(item.id, 'Reddedildi')}
                  >
                    <Ionicons name="close" size={16} color="#fff" />
                    <Text style={styles.actionText}>Reddet</Text>
                  </AnimatedPressable>
                </View>
              </View>
            </FadeSlideIn>
          ))
        )}

        <Text style={styles.sectionTitle}>Geçmiş</Text>
        {resolved.map((item, index) => (
          <FadeSlideIn index={index} key={item.id}>
            <View style={styles.historyRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.employeeName}</Text>
                <Text style={styles.type}>{item.type}</Text>
              </View>
              <Text style={[styles.badge, { color: badgeColor(item.status) }]}>{item.status}</Text>
            </View>
          </FadeSlideIn>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm,
  },
  title: { fontSize: 24, fontFamily: fonts.display, color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2, fontFamily: fonts.body },
  sitesButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: spacing.sm, paddingVertical: 8, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
  },
  sitesButtonText: { fontSize: 12, fontFamily: fonts.bodyBold, color: colors.primary },
  sectionTitle: { fontSize: 15, fontFamily: fonts.displaySemi, color: colors.text, marginTop: spacing.sm, marginBottom: spacing.sm },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', marginBottom: spacing.md },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  fieldName: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.text },
  fieldSiteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  fieldSite: { fontSize: 11, color: colors.textMuted, fontFamily: fonts.body },
  fieldTime: { fontSize: 11, color: colors.textMuted, marginTop: 3, fontFamily: fonts.body },
  statusBadge: { alignItems: 'center', gap: 2, marginLeft: spacing.sm },
  statusText: { fontSize: 10, fontFamily: fonts.bodyBold },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  type: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  dates: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 10, borderRadius: radius.sm,
  },
  approveButton: { backgroundColor: colors.success },
  rejectButton: { backgroundColor: colors.danger },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.sm,
  },
  badge: { fontSize: 12, fontWeight: '700' },
});
