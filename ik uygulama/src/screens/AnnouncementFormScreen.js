import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useAnnouncements } from '../context/AnnouncementContext';
import { todayFormatted } from '../utils/format';
import GradientButton from '../components/GradientButton';

export default function AnnouncementFormScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { addAnnouncement } = useAnnouncements();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('normal');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!title.trim() || !body.trim()) {
      setError('Başlık ve içerik zorunlu.');
      return;
    }

    addAnnouncement({
      title: title.trim(),
      body: body.trim(),
      priority,
      author: currentUser.name,
      date: todayFormatted(),
      // Yayınlayan kişi kendi duyurusunu zaten "okumuş" sayılır.
      readBy: [currentUser.id],
    });
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.fieldLabel}>Başlık</Text>
        <TextInput
          style={styles.input}
          placeholder="Duyuru başlığı"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.fieldLabel}>İçerik</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Duyuru metnini yaz..."
          placeholderTextColor={colors.textMuted}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />

        <Text style={styles.fieldLabel}>Öncelik</Text>
        <View style={styles.priorityRow}>
          <TouchableOpacity
            style={[styles.priorityChip, priority === 'normal' && styles.priorityChipActive]}
            onPress={() => setPriority('normal')}
          >
            <Text style={[styles.priorityChipText, priority === 'normal' && styles.priorityChipTextActive]}>
              Bilgi
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.priorityChip, priority === 'important' && styles.priorityChipActiveImportant]}
            onPress={() => setPriority('important')}
          >
            <Text style={[styles.priorityChipText, priority === 'important' && styles.priorityChipTextActive]}>
              Önemli
            </Text>
          </TouchableOpacity>
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <GradientButton title="Duyuruyu Yayınla" onPress={handleSubmit} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 6, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, height: 48, fontSize: 14, color: colors.text,
  },
  textArea: { height: 140, paddingTop: spacing.sm },
  priorityRow: { flexDirection: 'row', gap: spacing.sm },
  priorityChip: {
    flex: 1, paddingVertical: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', backgroundColor: colors.card,
  },
  priorityChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  priorityChipActiveImportant: { backgroundColor: colors.danger, borderColor: colors.danger },
  priorityChipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  priorityChipTextActive: { color: '#fff' },
  error: { color: colors.danger, fontSize: 12, marginTop: spacing.sm },
  submitButton: {
    backgroundColor: colors.primary, borderRadius: radius.md, height: 50,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg,
  },
  submitButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
