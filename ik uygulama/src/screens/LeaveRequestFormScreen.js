import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useLeaves } from '../context/LeaveContext';
import GradientButton from '../components/GradientButton';

const LEAVE_TYPES = ['Yıllık İzin', 'Hastalık İzni', 'Mazeret İzni'];
const DATE_REGEX = /^\d{2}\.\d{2}\.\d{4}$/;

// "GG.AA.YYYY" formatındaki metni gerçek bir Date nesnesine çeviriyoruz,
// ki bitiş tarihinin başlangıçtan önce olup olmadığını karşılaştırabilelim.
function parseDate(str) {
  const [day, month, year] = str.split('.').map(Number);
  return new Date(year, month - 1, day);
}

export default function LeaveRequestFormScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { createRequest } = useLeaves();

  const [type, setType] = useState(LEAVE_TYPES[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const next = {};
    if (!DATE_REGEX.test(startDate.trim())) next.startDate = 'Tarihi GG.AA.YYYY olarak gir.';
    if (!DATE_REGEX.test(endDate.trim())) next.endDate = 'Tarihi GG.AA.YYYY olarak gir.';

    if (!next.startDate && !next.endDate) {
      if (parseDate(endDate) < parseDate(startDate)) {
        next.endDate = 'Bitiş tarihi başlangıçtan önce olamaz.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;

    setSubmitting(true);
    try {
      await createRequest(currentUser.id, currentUser.name, {
        type,
        startDate: startDate.trim(),
        endDate: endDate.trim(),
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Hata', err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.fieldLabel}>İzin Türü</Text>
        <View style={styles.typeRow}>
          {LEAVE_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeChip, type === t && styles.typeChipActive]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.fieldLabel}>Başlangıç Tarihi</Text>
        <TextInput
          style={styles.input}
          placeholder="GG.AA.YYYY"
          placeholderTextColor={colors.textMuted}
          value={startDate}
          onChangeText={setStartDate}
        />
        {!!errors.startDate && <Text style={styles.error}>{errors.startDate}</Text>}

        <Text style={styles.fieldLabel}>Bitiş Tarihi</Text>
        <TextInput
          style={styles.input}
          placeholder="GG.AA.YYYY"
          placeholderTextColor={colors.textMuted}
          value={endDate}
          onChangeText={setEndDate}
        />
        {!!errors.endDate && <Text style={styles.error}>{errors.endDate}</Text>}

        <GradientButton title="Talebi Gönder" onPress={handleSubmit} loading={submitting} style={{ marginTop: spacing.lg }} />

        <Text style={styles.hint}>
          Talebin "Bekliyor" durumunda oluşturulur, yöneticinin onayından sonra durumu güncellenir.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 6, marginTop: spacing.sm },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  typeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeChipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  typeChipTextActive: { color: '#fff' },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
    fontSize: 14,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 11, marginTop: 4 },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  submitButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  hint: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, lineHeight: 16 },
});
