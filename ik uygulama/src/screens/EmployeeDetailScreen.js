import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useEmployees } from '../context/EmployeeContext';
import { useSites } from '../context/SiteContext';

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.primary} style={{ width: 26 }} />
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function EmployeeDetailScreen({ route, navigation }) {
  const { getEmployeeById } = useEmployees();
  const { getSiteById } = useSites();
  // route.params.employee, listeden tıklanan andaki veriyi taşıyor ama
  // düzenleme sonrası bayatlayabilir. Bu yüzden id ile context'ten GÜNCEL
  // veriyi çekiyoruz; bulunamazsa (silinmişse) route.params'a düşüyoruz.
  const employee = getEmployeeById(route.params.employee.id) ?? route.params.employee;
  const site = employee.siteId ? getSiteById(employee.siteId) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {employee.name.split(' ').map((p) => p[0]).join('')}
          </Text>
        </View>
        <Text style={styles.name}>{employee.name}</Text>
        <Text style={styles.role}>{employee.position}</Text>
      </View>

      <View style={styles.card}>
        <InfoRow icon="business-outline" label="Departman" value={employee.department} />
        <InfoRow icon="mail-outline" label="E-posta" value={employee.email} />
        <InfoRow icon="call-outline" label="Telefon" value={employee.phone} />
        <InfoRow icon="calendar-outline" label="İşe Başlama" value={employee.startDate} />
        <InfoRow
          icon="shield-outline"
          label="Rol"
          value={employee.role === 'admin' ? 'Yönetici' : 'Çalışan'}
        />
        {site && <InfoRow icon="location-outline" label="Şantiye" value={site.name} />}
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => navigation.navigate('EmployeeForm', { mode: 'edit', employee })}
      >
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.editButtonText}>Düzenle</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.payrollButton}
        onPress={() =>
          navigation.navigate('EmployeePayroll', { employeeId: employee.id, employeeName: employee.name })
        }
      >
        <Ionicons name="cash-outline" size={18} color={colors.primary} />
        <Text style={styles.payrollButtonText}>Bordro Geçmişi</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.payrollButton}
        onPress={() =>
          navigation.navigate('EmployeePerformance', { employeeId: employee.id, employeeName: employee.name })
        }
      >
        <Ionicons name="star-outline" size={18} color={colors.primary} />
        <Text style={styles.payrollButtonText}>Performans Değerlendirmeleri</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.payrollButton}
        onPress={() =>
          navigation.navigate('EmployeeAttendance', { employeeId: employee.id, employeeName: employee.name })
        }
      >
        <Ionicons name="time-outline" size={18} color={colors.primary} />
        <Text style={styles.payrollButtonText}>Mesai Geçmişi</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: 'center', paddingVertical: spacing.lg },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 22 },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  role: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    marginHorizontal: spacing.md,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  infoLabel: { fontSize: 12, color: colors.textMuted },
  infoValue: { fontSize: 14, color: colors.text, fontWeight: '600', marginTop: 1 },
  editButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    backgroundColor: colors.primary, marginHorizontal: spacing.md, marginTop: spacing.lg,
    paddingVertical: spacing.md, borderRadius: radius.md,
  },
  editButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  payrollButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    backgroundColor: colors.card, marginHorizontal: spacing.md, marginTop: spacing.sm,
    paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  payrollButtonText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
});
