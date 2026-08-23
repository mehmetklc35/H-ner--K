import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../theme/theme';
import { formatCurrency } from '../utils/format';

function Row({ label, value, isDeduction }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, isDeduction && styles.deductionValue]}>
        {isDeduction ? '- ' : ''}{formatCurrency(value)}
      </Text>
    </View>
  );
}

export default function PayslipDetailScreen({ route }) {
  const { payslip, employeeName } = route.params;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <View style={styles.netCard}>
          <Text style={styles.netLabel}>Net Maaş</Text>
          <Text style={styles.netValue}>{formatCurrency(payslip.net)}</Text>
          <Text style={styles.monthLabel}>{payslip.month}{employeeName ? ` · ${employeeName}` : ''}</Text>
        </View>

        <Text style={styles.sectionTitle}>Kazançlar</Text>
        <View style={styles.card}>
          <Row label="Brüt Maaş" value={payslip.gross} />
        </View>

        <Text style={styles.sectionTitle}>Kesintiler</Text>
        <View style={styles.card}>
          <Row label="SGK İşçi Payı" value={payslip.sgk} isDeduction />
          <Row label="İşsizlik Sigortası" value={payslip.issizlik} isDeduction />
          <Row label="Gelir Vergisi" value={payslip.gelirVergisi} isDeduction />
          <Row label="Damga Vergisi" value={payslip.damgaVergisi} isDeduction />
        </View>

        <Text style={styles.disclaimer}>
          Bu rakamlar örnek/gösterim amaçlıdır, gerçek bordro hesaplaması değildir.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  netCard: {
    backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg,
    alignItems: 'center', marginBottom: spacing.lg,
  },
  netLabel: { color: '#fff', fontSize: 13, opacity: 0.85 },
  netValue: { color: '#fff', fontSize: 32, fontWeight: '700', marginTop: 4 },
  monthLabel: { color: '#fff', fontSize: 12, opacity: 0.85, marginTop: 6 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 13, color: colors.textMuted },
  rowValue: { fontSize: 14, fontWeight: '600', color: colors.text },
  deductionValue: { color: colors.danger },
  disclaimer: { fontSize: 11, color: colors.textMuted, textAlign: 'center', fontStyle: 'italic', marginTop: spacing.sm },
});
