import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../theme/theme';
import StarRating from '../components/StarRating';

const CATEGORY_LABELS = {
  isKalitesi: 'İş Kalitesi',
  iletisim: 'İletişim',
  takimCalismasi: 'Takım Çalışması',
  hedeflereUlasma: 'Hedeflere Ulaşma',
};

function overallScore(scores) {
  const vals = Object.values(scores);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export default function PerformanceDetailScreen({ route }) {
  const { review, employeeName } = route.params;
  const avg = overallScore(review.scores);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Genel Puan</Text>
          <Text style={styles.scoreValue}>{avg.toFixed(1)} / 5</Text>
          <StarRating value={Math.round(avg)} size={22} />
          <Text style={styles.periodLabel}>
            {review.period}{employeeName ? ` · ${employeeName}` : ''}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Değerlendirme Kriterleri</Text>
        <View style={styles.card}>
          {Object.entries(review.scores).map(([key, val]) => (
            <View key={key} style={styles.row}>
              <Text style={styles.rowLabel}>{CATEGORY_LABELS[key]}</Text>
              <StarRating value={val} size={16} />
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Yönetici Yorumu</Text>
        <View style={styles.card}>
          <Text style={styles.comment}>{review.comment}</Text>
        </View>

        <Text style={styles.meta}>Değerlendiren: {review.reviewedBy} · {review.date}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scoreCard: {
    backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg,
    alignItems: 'center', marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border,
  },
  scoreLabel: { fontSize: 13, color: colors.textMuted },
  scoreValue: { fontSize: 32, fontWeight: '700', color: colors.text, marginTop: 4, marginBottom: spacing.sm },
  periodLabel: { fontSize: 12, color: colors.textMuted, marginTop: spacing.sm },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 13, color: colors.textMuted },
  comment: { fontSize: 14, color: colors.text, lineHeight: 20 },
  meta: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
});
