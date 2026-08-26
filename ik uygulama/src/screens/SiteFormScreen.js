// Gerçek bir haritadan konum seçme (harita API'si gerektirir) yerine,
// şimdilik admin enlem/boylamı elle giriyor - Google Maps'ten bir konuma
// sağ tıklayıp koordinatları kopyalamak yeterli.

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useSites } from '../context/SiteContext';
import GradientButton from '../components/GradientButton';

export default function SiteFormScreen({ route, navigation }) {
  const { mode, site } = route.params || { mode: 'add' };
  const isEdit = mode === 'edit';
  const { addSite, updateSite, deleteSite } = useSites();

  const [name, setName] = useState(site?.name ?? '');
  const [address, setAddress] = useState(site?.address ?? '');
  const [latitude, setLatitude] = useState(site?.latitude?.toString() ?? '');
  const [longitude, setLongitude] = useState(site?.longitude?.toString() ?? '');
  const [radius, setRadius] = useState(site?.radius?.toString() ?? '200');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validate() {
    const next = {};
    if (!name.trim()) next.name = 'Şantiye adı zorunlu.';
    if (!address.trim()) next.address = 'Adres zorunlu.';
    if (!latitude.trim() || isNaN(Number(latitude))) next.latitude = 'Geçerli bir enlem gir (örn. 38.4681).';
    if (!longitude.trim() || isNaN(Number(longitude))) next.longitude = 'Geçerli bir boylam gir (örn. 27.2166).';
    if (!radius.trim() || isNaN(Number(radius)) || Number(radius) <= 0) next.radius = 'Geçerli bir yarıçap gir (metre).';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;

    const data = {
      name: name.trim(),
      address: address.trim(),
      latitude: Number(latitude),
      longitude: Number(longitude),
      radius: Number(radius),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateSite(site.id, data);
      } else {
        await addSite(data);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Hata', err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert('Şantiyeyi sil', `${site.name} silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSite(site.id);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Hata', err.message);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.fieldLabel}>Şantiye Adı</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn. Bornova Konut Projesi"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
        />
        {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}

        <Text style={styles.fieldLabel}>Adres</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn. Bornova, İzmir"
          placeholderTextColor={colors.textMuted}
          value={address}
          onChangeText={setAddress}
        />
        {!!errors.address && <Text style={styles.error}>{errors.address}</Text>}

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Enlem (lat)</Text>
            <TextInput
              style={styles.input}
              placeholder="38.4681"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={latitude}
              onChangeText={setLatitude}
            />
            {!!errors.latitude && <Text style={styles.error}>{errors.latitude}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Boylam (lng)</Text>
            <TextInput
              style={styles.input}
              placeholder="27.2166"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={longitude}
              onChangeText={setLongitude}
            />
            {!!errors.longitude && <Text style={styles.error}>{errors.longitude}</Text>}
          </View>
        </View>

        <Text style={styles.fieldLabel}>Yarıçap (metre)</Text>
        <TextInput
          style={styles.input}
          placeholder="200"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          value={radius}
          onChangeText={setRadius}
        />
        {!!errors.radius && <Text style={styles.error}>{errors.radius}</Text>}
        <Text style={styles.hint}>
          Çalışan giriş yaparken bu yarıçapın içindeyse "şantiyede" sayılır.
        </Text>

        <GradientButton
          title={isEdit ? 'Değişiklikleri Kaydet' : 'Şantiyeyi Ekle'}
          onPress={handleSave}
          loading={saving}
          style={{ marginTop: spacing.lg }}
        />

        {isEdit && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Şantiyeyi Sil</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 6, marginTop: spacing.sm },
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
  row: { flexDirection: 'row', gap: spacing.sm },
  error: { color: colors.danger, fontSize: 11, marginTop: 4 },
  hint: { fontSize: 11, color: colors.textMuted, marginTop: spacing.sm, lineHeight: 16 },
  deleteButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: spacing.md, paddingVertical: spacing.md,
  },
  deleteButtonText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
