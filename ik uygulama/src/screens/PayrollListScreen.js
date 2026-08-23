// BU EKRAN İKİ FARKLI YERDEN AÇILABİLİYOR:
// 1) Çalışanın kendi "Bordrom" sekmesinden -> route.params boş, kendi id'sini kullanır.
// 2) Admin'in Çalışan Detayı ekranından -> route.params.employeeId ile gelir.
// Bu sayede aynı ekranı iki senaryo için de yazmamıza gerek kalmadı.

import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { usePayroll } from '../context/PayrollContext';
import { formatCurrency } from '../utils/format';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

export default function PayrollListScreen({ route, navigation }) {
  const { currentUser } = useAuth();
  const { getPayslipsForEmployee } = usePayroll();

  const employeeId = route?.params?.employeeId ?? currentUser.id;
  const employeeName = route?.params?.employeeName;
  const payslips = getPayslipsForEmployee(employeeId);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>{employeeName ? `${employeeName} - Bordro` : 'Bordrom'}</Text>

      <FlatList
        data={payslips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz bordro kaydı yok.</Text>}
        renderItem={({ item, index }) => (
          <FadeSlideIn index={index}>
            <AnimatedPressable
              style={[styles.row, shadow.sm]}
              onPress={() => navigation.navigate('PayslipDetail', { payslip: item, employeeName })}
            >
              <View style={styles.iconWrap}>
                <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.month}>{item.month}</Text>
                <Text style={styles.subLabel}>Net Maaş</Text>
              </View>
              <Text style={styles.net}>{formatCurrency(item.net)}</Text>
            </AnimatedPressable>
          </FadeSlideIn>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 24, fontFamily: fonts.display, color: colors.text, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary + '20',
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  month: { fontSize: 15, fontWeight: '600', color: colors.text },
  subLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  net: { fontSize: 15, fontWeight: '700', color: colors.success },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
