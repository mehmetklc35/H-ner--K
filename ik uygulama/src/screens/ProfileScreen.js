// Profil fotoğrafı, EmployeeContext üzerinden çalışanın kendi kaydına
// (avatarUri alanı) yazılıyor. Böylece admin de o çalışanın detayına
// girdiğinde -ileride istersek- aynı fotoğrafı görebilir; tek kaynaktan
// yönetiliyor.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useEmployees } from '../context/EmployeeContext';

const MENU = [
  { icon: 'person-outline', label: 'Hesap Bilgilerim' },
  { icon: 'notifications-outline', label: 'Bildirimler' },
  { icon: 'lock-closed-outline', label: 'Güvenlik' },
  { icon: 'help-circle-outline', label: 'Yardım & Destek' },
];

function initials(name) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function ProfileScreen() {
  const { currentUser, logout } = useAuth();
  const { getEmployeeById, updateEmployee } = useEmployees();
  const [uploading, setUploading] = React.useState(false);

  // route.params yok burada, o yüzden en güncel veriyi (fotoğraf dahil)
  // context'ten id ile çekiyoruz.
  const employee = getEmployeeById(currentUser.id) ?? currentUser;

  function confirmLogout() {
    Alert.alert('Çıkış yap', 'Hesabından çıkış yapmak istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: logout },
    ]);
  }

  async function pickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('İzin gerekli', 'Profil fotoğrafı seçmek için galeri erişim izni vermelisin.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setUploading(true);
      // NOT: Burada dosyanın kendisini (byte'larını) sunucuya yüklemiyoruz,
      // sadece cihazdaki yerel dosya yolunu (uri) veritabanına kaydediyoruz.
      // Bu, SADECE bu telefonda çalışır - başka bir cihazdan bu fotoğraf
      // görüntülenemez. Gerçek çoklu-cihaz senaryosu için ileride dosya
      // yükleme (multipart/form-data) endpoint'i eklememiz gerekecek.
      try {
        await updateEmployee(currentUser.id, { avatarUri: result.assets[0].uri });
      } catch (err) {
        Alert.alert('Hata', err.message);
      } finally {
        setUploading(false);
      }
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.avatarWrap} onPress={pickPhoto} activeOpacity={0.85}>
          {employee.avatarUri ? (
            <Image source={{ uri: employee.avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(employee.name)}</Text>
            </View>
          )}
          <View style={[styles.cameraBadge, shadow.sm]}>
            {uploading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="camera" size={14} color="#fff" />
            )}
          </View>
        </TouchableOpacity>

        <Text style={styles.name}>{employee.name}</Text>
        <Text style={styles.email}>{employee.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {employee.role === 'admin' ? 'Yönetici' : 'Çalışan'}
          </Text>
        </View>
      </View>

      <View style={styles.menu}>
        {MENU.map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuRow}>
            <Ionicons name={item.icon} size={20} color={colors.primary} style={{ width: 30 }} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: 'center', paddingVertical: spacing.lg },
  avatarWrap: { marginBottom: spacing.sm },
  avatar: {
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarImage: { width: 84, height: 84, borderRadius: 42 },
  avatarText: { color: '#fff', fontFamily: fonts.display, fontSize: 24 },
  cameraBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.background,
  },
  name: { fontSize: 18, fontFamily: fonts.display, color: colors.text },
  email: { fontSize: 13, fontFamily: fonts.body, color: colors.textMuted, marginTop: 2 },
  roleBadge: {
    backgroundColor: colors.primary + '20', paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.sm, marginTop: spacing.sm,
  },
  roleBadgeText: { fontSize: 11, fontFamily: fonts.bodyBold, color: colors.primary },
  menu: { backgroundColor: colors.card, marginHorizontal: spacing.md, borderRadius: radius.md, overflow: 'hidden' },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  menuLabel: { flex: 1, fontSize: 14, fontFamily: fonts.bodyMedium, color: colors.text },
  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    marginHorizontal: spacing.md, marginTop: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.card, borderRadius: radius.md,
  },
  logoutText: { color: colors.danger, fontFamily: fonts.bodyBold, fontSize: 14 },
});
