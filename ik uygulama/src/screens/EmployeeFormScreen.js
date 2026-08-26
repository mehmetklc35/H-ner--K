// TEK FORM, İKİ MOD: route.params.mode 'add' ya da 'edit' olabilir.
// Aynı form bileşenini iki iş için kullanmak, iki ayrı ekran yazmaktan daha
// az kod tekrarı demek. route.params.employee varsa (edit modu), alanları
// onun verisiyle önceden dolduruyoruz.
//
// GERÇEK BACKEND NOTU: addEmployee/updateEmployee/deleteEmployee artık
// gerçek ağ istekleri (async). Bu yüzden "await" ile çağırıp, sunucudan
// dönebilecek hataları (örn. "bu e-posta zaten kayıtlı") yakalayıp
// ekranda gösteriyoruz.

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useEmployees } from '../context/EmployeeContext';
import { useSites } from '../context/SiteContext';
import GradientButton from '../components/GradientButton';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{2}\.\d{2}\.\d{4}$/;

function FormField({ label, ...inputProps }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.textMuted}
        {...inputProps}
      />
    </View>
  );
}

export default function EmployeeFormScreen({ route, navigation }) {
  const { mode, employee } = route.params || { mode: 'add' };
  const isEdit = mode === 'edit';
  const { addEmployee, updateEmployee, deleteEmployee, employees } = useEmployees();
  const { sites } = useSites();

  const [name, setName] = useState(employee?.name ?? '');
  const [department, setDepartment] = useState(employee?.department ?? '');
  const [position, setPosition] = useState(employee?.position ?? '');
  const [email, setEmail] = useState(employee?.email ?? '');
  const [phone, setPhone] = useState(employee?.phone ?? '');
  const [startDate, setStartDate] = useState(employee?.startDate ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(employee?.role ?? 'employee');
  const [siteId, setSiteId] = useState(employee?.siteId ?? null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validate() {
    const next = {};
    if (!name.trim()) next.name = 'Ad soyad zorunlu.';
    if (!department.trim()) next.department = 'Departman zorunlu.';
    if (!position.trim()) next.position = 'Pozisyon zorunlu.';
    if (!EMAIL_REGEX.test(email.trim())) next.email = 'Geçerli bir e-posta gir.';
    if (!phone.trim()) next.phone = 'Telefon zorunlu.';
    if (!DATE_REGEX.test(startDate.trim())) next.startDate = 'Tarihi GG.AA.YYYY olarak gir.';
    if (!isEdit && password.trim().length < 4) next.password = 'Şifre en az 4 karakter olmalı.';

    // E-posta başka bir çalışanda kayıtlı mı? (kendisi hariç) - anlık geri
    // bildirim için burada da kontrol ediyoruz, ama asıl garanti backend'de.
    const emailTaken = employees.some(
      (e) => e.email.toLowerCase() === email.trim().toLowerCase() && e.id !== employee?.id
    );
    if (emailTaken) next.email = 'Bu e-posta başka bir çalışanda kayıtlı.';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;

    const data = {
      name: name.trim(),
      department: department.trim(),
      position: position.trim(),
      email: email.trim(),
      phone: phone.trim(),
      startDate: startDate.trim(),
      role,
      siteId,
    };
    if (!isEdit) data.password = password.trim();

    setSaving(true);
    try {
      if (isEdit) {
        await updateEmployee(employee.id, data);
      } else {
        await addEmployee(data);
      }
      navigation.goBack();
    } catch (err) {
      // Backend'den dönen hata (örn. "Bu e-posta zaten kayıtlı") burada yakalanıyor.
      setErrors((prev) => ({ ...prev, email: err.message }));
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert(
      'Çalışanı sil',
      `${employee.name} silinsin mi? Bu işlem geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmployee(employee.id);
              // Detay ekranı artık var olmayan bir çalışanı göstermeye çalışmasın
              // diye direkt listeye dönüyoruz (Detail ekranını stack'ten atlıyoruz).
              navigation.navigate('EmployeesList');
            } catch (err) {
              Alert.alert('Hata', err.message);
            }
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <FormField
          label="Ad Soyad"
          placeholder="Örn. Ahmet Yıldız"
          value={name}
          onChangeText={setName}
        />
        {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}

        <FormField
          label="Departman"
          placeholder="Örn. Teknik Servis"
          value={department}
          onChangeText={setDepartment}
        />
        {!!errors.department && <Text style={styles.error}>{errors.department}</Text>}

        <FormField
          label="Pozisyon"
          placeholder="Örn. Backend Geliştirici"
          value={position}
          onChangeText={setPosition}
        />
        {!!errors.position && <Text style={styles.error}>{errors.position}</Text>}

        <FormField
          label="E-posta"
          placeholder="ornek@hunerm.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        {!!errors.email && <Text style={styles.error}>{errors.email}</Text>}

        <FormField
          label="Telefon"
          placeholder="05xx xxx xx xx"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        {!!errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

        <FormField
          label="İşe Başlama Tarihi"
          placeholder="GG.AA.YYYY"
          value={startDate}
          onChangeText={setStartDate}
        />
        {!!errors.startDate && <Text style={styles.error}>{errors.startDate}</Text>}

        {!isEdit && (
          <>
            <FormField
              label="Şifre"
              placeholder="En az 4 karakter"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {!!errors.password && <Text style={styles.error}>{errors.password}</Text>}
          </>
        )}

        <Text style={styles.fieldLabel}>Rol</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[styles.roleChip, role === 'employee' && styles.roleChipActive]}
            onPress={() => setRole('employee')}
          >
            <Text style={[styles.roleChipText, role === 'employee' && styles.roleChipTextActive]}>
              Çalışan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleChip, role === 'admin' && styles.roleChipActive]}
            onPress={() => setRole('admin')}
          >
            <Text style={[styles.roleChipText, role === 'admin' && styles.roleChipTextActive]}>
              Yönetici
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Şantiye (saha çalışanı ise)</Text>
        <View style={styles.siteWrapRow}>
          <TouchableOpacity
            style={[styles.siteChip, !siteId && styles.roleChipActive]}
            onPress={() => setSiteId(null)}
          >
            <Text style={[styles.roleChipText, !siteId && styles.roleChipTextActive]}>Yok</Text>
          </TouchableOpacity>
          {sites.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.siteChip, siteId === s.id && styles.roleChipActive]}
              onPress={() => setSiteId(s.id)}
            >
              <Text style={[styles.roleChipText, siteId === s.id && styles.roleChipTextActive]} numberOfLines={1}>
                {s.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <GradientButton
          title={isEdit ? "Değişiklikleri Kaydet" : "Çalışanı Ekle"}
          onPress={handleSave}
          loading={saving}
          style={{ marginTop: spacing.lg }}
        />

        {isEdit && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Çalışanı Sil</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fieldWrap: { marginBottom: spacing.sm },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 6, marginTop: spacing.xs },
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
  roleRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  roleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  roleChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  roleChipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  roleChipTextActive: { color: '#fff' },
  siteWrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  siteChip: {
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingVertical: spacing.md,
  },
  deleteButtonText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
