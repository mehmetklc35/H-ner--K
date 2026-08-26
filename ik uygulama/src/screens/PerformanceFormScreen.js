import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../theme/theme';
import { usePerformance } from '../context/PerformanceContext';
import StarRating from '../components/StarRating';
import GradientButton from '../components/GradientButton';

const CATEGORIES = [
  { key: 'isKalitesi', label: 'İş Kalitesi' },
  { key: 'iletisim', label: 'İletişim' },
  { key: 'takimCalismasi', label: 'Takım Çalışması' },
  { key: 'hedeflereUlasma', label: 'Hedeflere Ulaşma' },
];

export default function PerformanceFormScreen({ route, navigation }) {
  const { employeeId, employeeName } = route.params;
  const { addReview } = usePerformance();

  const [period, setPeriod] = useState('');
  const [scores, setScores] = useState({
    isKalitesi: 0,
    iletisim: 0,
    takimCalismasi: 0,
    hedeflereUlasma: 0,
  });
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function setScore(key, val) {
    setScores((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit() {
    if (!period.trim()) {
      setError('Değerlendirme dönemini gir (örn. 2026 Çeyrek 3).');
      return;
    }
    if (Object.values(scores).some((v) => v === 0)) {
      setError('Lütfen tüm kriterleri puanla.');
      return;
    }
    if (!comment.trim()) {
      setError('Kısa bir yorum ekle.');
      return;
    }

    setSaving(true);
    try {
      await addReview(employeeId, {
        period: period.trim(),
        scores,
        comment: comment.trim(),
      });
      navigation.goBack();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.fieldLabel}>Çalışan</Text>
        <Text style={styles.employeeName}>{employeeName}</Text>

        <Text style={styles.fieldLabel}>Değerlendirme Dönemi</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn. 2026 Çeyrek 3"
          placeholderTextColor={colors.textMuted}
          value={period}
          onChangeText={setPeriod}
        />

        <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Kriterler</Text>
        {CATEGORIES.map((cat) => (
          <View key={cat.key} style={styles.scoreRow}>
            <Text style={styles.scoreRowLabel}>{cat.label}</Text>
            <StarRating value={scores[cat.key]} onChange={(v) => setScore(cat.key, v)} size={26} />
          </View>
        ))}

        <Text style={styles.fieldLabel}>Yorum</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Bu dönemki performansı hakkında kısa bir değerlendirme yaz..."
          placeholderTextColor={colors.textMuted}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <GradientButton title="Değerlendirmeyi Kaydet" onPress={handleSubmit} loading={saving} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 6, marginTop: spacing.sm },
  employeeName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, height: 48, fontSize: 14, color: colors.text,
  },
  textArea: { height: 100, paddingTop: spacing.sm },
  scoreRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  scoreRowLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  error: { color: colors.danger, fontSize: 12, marginTop: spacing.sm },
  submitButton: {
    backgroundColor: colors.primary, borderRadius: radius.md, height: 50,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg,
  },
  submitButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
