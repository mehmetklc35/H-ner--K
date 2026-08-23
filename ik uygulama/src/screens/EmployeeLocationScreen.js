// Admin, "Yönetim" ekranındaki "Bugün Sahada" listesinden bir çalışana
// dokununca buraya düşüyor. route.params.record verilmezse (Yönetim'den
// geliniyorsa) bugünün kaydı otomatik çekiliyor; Mesai Geçmişi'nden
// belirli bir günün kaydıyla da açılabiliyor.

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAttendance } from '../context/AttendanceContext';
import { formatDistance } from '../utils/format';
import LocationMapPreview from '../components/LocationMapPreview';

export default function EmployeeLocationScreen({ route }) {
  const { employeeId, employeeName, site, record: recordParam } = route.params;
  const { getTodayRecord } = useAttendance();
  const record = recordParam ?? getTodayRecord(employeeId);

  const hasLocation = record && typeof record.latitude === 'number';
  const employeeMarker = hasLocation ? { lat: record.latitude, lng: record.longitude } : null;
  const siteMarker = site ? { lat: site.latitude, lng: site.longitude } : null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.name}>{employeeName}</Text>
        {site && (
          <View style={styles.siteRow}>
            <Ionicons name="location-outline" size={13} color={colors.textMuted} />
            <Text style={styles.siteText}>{site.name}</Text>
          </View>
        )}

        <View style={{ marginTop: spacing.md }}>
          <LocationMapPreview
            employeeMarker={employeeMarker}
            siteMarker={siteMarker}
            siteRadius={site?.radius}
            height={240}
          />
        </View>

        {employeeMarker && siteMarker && (
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.legendText}>Çalışanın konumu</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#38BDF8' }]} />
              <Text style={styles.legendText}>Şantiye</Text>
            </View>
          </View>
        )}

        <View style={[styles.card, shadow.sm]}>
          {!record && (
            <Text style={styles.emptyText}>Bu gün için mesai kaydı bulunamadı.</Text>
          )}
          {record && (
            <>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Tarih</Text>
                <Text style={styles.rowValue}>{record.date}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Giriş</Text>
                <Text style={styles.rowValue}>{record.checkIn ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Çıkış</Text>
                <Text style={styles.rowValue}>{record.checkOut ?? '—'}</Text>
              </View>
              {typeof record.withinSite === 'boolean' && (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Durum</Text>
                  <View style={styles.statusWrap}>
                    <Ionicons
                      name={record.withinSite ? 'checkmark-circle' : 'warning'}
                      size={14}
                      color={record.withinSite ? colors.success : colors.warning}
                    />
                    <Text style={[styles.rowValue, { color: record.withinSite ? colors.success : colors.warning }]}>
                      {record.withinSite ? 'Şantiyede' : `Şantiye dışı · ${formatDistance(record.distanceMeters)}`}
                    </Text>
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  name: { fontSize: 20, fontFamily: fonts.display, color: colors.text },
  siteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  siteText: { fontSize: 13, color: colors.textMuted, fontFamily: fonts.bodyMedium },
  legendRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm, marginBottom: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: colors.textMuted, fontFamily: fonts.body },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 13, color: colors.textMuted, fontFamily: fonts.body },
  rowValue: { fontSize: 14, color: colors.text, fontFamily: fonts.bodyBold },
  statusWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: spacing.md },
});
