// Bu ekran artık currentUser.role'e bakıp İKİ FARKLI arayüz gösteriyor.
// Aynı dosya, "if" ile dallanıyor -> ayrı ayrı iki dosya yazmaktan daha az
// tekrar (duplication) demek, çünkü ortak kısımlar (stiller, layout) paylaşılıyor.
//
// TASARIM NOTU: Üstte tam genişlikte koyu gradyanlı bir "hero" alan var -
// marka ikonu, profil fotoğrafı, saate göre selamlama ve bugünün tarihini
// içeriyor. İçerik kartları bunun üstüne hafifçe taşarak (negatif margin)
// oturuyor. Hero'nun altında hızlı erişim kısayolları (rol bazlı) var.

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { colors, spacing, radius, shadow, fonts, gradients } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useLeaves } from '../context/LeaveContext';
import { useEmployees } from '../context/EmployeeContext';
import { useAttendance } from '../context/AttendanceContext';
import { useSites } from '../context/SiteContext';
import SummaryCard from '../components/SummaryCard';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';
import { diffHoursMinutes, distanceInMeters, formatDistance, getGreeting, getTodayLong } from '../utils/format';

function initials(name) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function statusStyle(status) {
  if (status === 'Onaylandı') return { color: colors.success };
  if (status === 'Reddedildi') return { color: colors.danger };
  return { color: colors.warning };
}

function LeaveRow({ item, showName, index = 0 }) {
  return (
    <FadeSlideIn index={index}>
      <View style={[styles.leaveRow, shadow.sm]}>
        <View style={{ flex: 1 }}>
          {showName && <Text style={styles.leaveName}>{item.employeeName}</Text>}
          <Text style={styles.leaveType}>{item.type}</Text>
        </View>
        <Text style={[styles.statusBadge, statusStyle(item.status)]}>{item.status}</Text>
      </View>
    </FadeSlideIn>
  );
}

// Çalışanın giriş/çıkış yaptığı kart. today.checkIn/checkOut durumuna göre
// üç farklı hal gösteriyor: hiç giriş yapılmamış / giriş yapılmış-çıkış bekleniyor / gün tamamlanmış.
//
// KONUM MANTIĞI: Çalışanın bir şantiyesi (siteId) atanmışsa, giriş/çıkış
// anında GPS konumu alınıp o şantiyenin koordinatlarına olan mesafe
// hesaplanıyor. Mesafe, şantiyenin "radius" (yarıçap) değerinden küçükse
// "şantiyede" sayılıyor - herhangi bir harita API'sine ihtiyaç yok, sadece
// iki nokta arası mesafe hesabı (Haversine formülü).
function AttendanceCard({ navigation }) {
  const { currentUser } = useAuth();
  const { getTodayRecord, checkIn, checkOut } = useAttendance();
  const { getEmployeeById } = useEmployees();
  const { getSiteById } = useSites();
  const [locating, setLocating] = useState(false);

  const today = getTodayRecord(currentUser.id);
  const employee = getEmployeeById(currentUser.id) ?? currentUser;
  const assignedSite = employee.siteId ? getSiteById(employee.siteId) : null;

  async function getLocationExtra() {
    if (!assignedSite) return {};

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Konum izni gerekli',
        'Şantiye konumunu doğrulamak için konum iznine ihtiyacımız var. İzin vermeden de giriş/çıkış yapabilirsin, ama konum kaydedilmeyecek.'
      );
      return {};
    }

    try {
      const position = await Location.getCurrentPositionAsync({});
      const distance = distanceInMeters(
        position.coords.latitude,
        position.coords.longitude,
        assignedSite.latitude,
        assignedSite.longitude
      );
      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        distanceMeters: distance,
        withinSite: distance <= assignedSite.radius,
        siteId: assignedSite.id,
        siteName: assignedSite.name,
      };
    } catch (e) {
      return {};
    }
  }

  async function handleCheckIn() {
    setLocating(true);
    const extra = await getLocationExtra();
    checkIn(currentUser.id, extra);
    setLocating(false);
  }

  async function handleCheckOut() {
    setLocating(true);
    const extra = await getLocationExtra();
    checkOut(currentUser.id, extra);
    setLocating(false);
  }

  return (
    <View style={[styles.attendanceCard, shadow.md]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.attendanceLabel}>BUGÜNKÜ MESAİ</Text>
        {assignedSite && (
          <View style={styles.siteRow}>
            <Ionicons name="location" size={11} color={colors.textMuted} />
            <Text style={styles.siteName} numberOfLines={1}>{assignedSite.name}</Text>
          </View>
        )}
        {!today && <Text style={styles.attendanceStatus}>Henüz giriş yapmadın</Text>}
        {today && !today.checkOut && (
          <Text style={styles.attendanceStatus}>Giriş: {today.checkIn}</Text>
        )}
        {today && today.checkOut && (
          <Text style={styles.attendanceStatus}>
            {today.checkIn} – {today.checkOut}  ·  {diffHoursMinutes(today.checkIn, today.checkOut)}
          </Text>
        )}
        {today && typeof today.withinSite === 'boolean' && (
          <View style={styles.withinBadge}>
            <Ionicons
              name={today.withinSite ? 'checkmark-circle' : 'warning'}
              size={12}
              color={today.withinSite ? colors.success : colors.warning}
            />
            <Text style={[styles.withinText, { color: today.withinSite ? colors.success : colors.warning }]}>
              {today.withinSite ? 'Şantiyede' : `Şantiye dışı · ${formatDistance(today.distanceMeters)}`}
            </Text>
          </View>
        )}
        <TouchableOpacity onPress={() => navigation.navigate('MyAttendance')}>
          <Text style={styles.attendanceLink}>Mesai geçmişim →</Text>
        </TouchableOpacity>
      </View>

      {locating && (
        <View style={styles.checkButton}>
          <ActivityIndicator size="small" color={colors.textMuted} />
        </View>
      )}
      {!locating && !today && (
        <TouchableOpacity activeOpacity={0.85} onPress={handleCheckIn}>
          <LinearGradient colors={gradients.flow} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.checkButton}>
            <Ionicons name="log-in-outline" size={16} color="#fff" />
            <Text style={styles.checkButtonText}>Giriş Yap</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
      {!locating && today && !today.checkOut && (
        <TouchableOpacity activeOpacity={0.85} onPress={handleCheckOut}>
          <LinearGradient colors={['#EF4444','#B91C1C']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.checkButton}>
            <Ionicons name="log-out-outline" size={16} color="#fff" />
            <Text style={styles.checkButtonText}>Çıkış Yap</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
      {today && today.checkOut && (
        <View style={styles.doneBadge}>
          <Ionicons name="checkmark-circle" size={24} color={colors.success} />
        </View>
      )}
    </View>
  );
}

// Üst "hero" alanı: marka ikonu + isim, profil fotoğrafı (dokununca Profil
// sekmesine gider), saate göre selamlama ve bugünün tarihi.
function Hero({ navigation, currentUser, subtitle }) {
  const insets = useSafeAreaInsets();
  const { getEmployeeById } = useEmployees();
  const employee = getEmployeeById(currentUser.id) ?? currentUser;
  const firstName = currentUser.name.split(' ')[0];

  return (
    <LinearGradient colors={gradients.hero} start={{x:0,y:0}} end={{x:1,y:1}} style={[styles.hero, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.heroTopRow}>
        <View style={styles.brandRow}>
          <Image
            source={require('../../assets/android-icon-monochrome.png')}
            style={styles.brandIcon}
            resizeMode="contain"
          />
          <Text style={styles.eyebrow}>HÜNER MÜHENDİSLİK</Text>
        </View>
        <AnimatedPressable onPress={() => navigation.navigate('Profil')}>
          {employee.avatarUri ? (
            <Image source={{ uri: employee.avatarUri }} style={styles.heroAvatar} />
          ) : (
            <View style={styles.heroAvatarFallback}>
              <Text style={styles.heroAvatarText}>{initials(employee.name)}</Text>
            </View>
          )}
        </AnimatedPressable>
      </View>

      <Text style={styles.greeting}>{getGreeting()}, {firstName}</Text>
      <View style={styles.dateRow}>
        <Text style={styles.subGreeting}>{subtitle}</Text>
        <View style={styles.dateDot} />
        <Ionicons name="calendar-outline" size={11} color="rgba(255,255,255,0.65)" />
        <Text style={styles.dateText}>{getTodayLong()}</Text>
      </View>
    </LinearGradient>
  );
}

function QuickAction({ icon, label, colorsSet, onPress, index }) {
  return (
    <FadeSlideIn index={index} style={{ flex: 1 }}>
      <AnimatedPressable onPress={onPress} style={styles.quickAction}>
        <LinearGradient colors={colorsSet} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.quickActionIcon}>
          <Ionicons name={icon} size={19} color="#fff" />
        </LinearGradient>
        <Text style={styles.quickActionLabel} numberOfLines={2}>{label}</Text>
      </AnimatedPressable>
    </FadeSlideIn>
  );
}

// Rol bazlı hızlı erişim kısayolları. Farklı sekme/stack'lere "derin bağlantı"
// ile gidiyor: navigation.navigate('SekmeAdı', { screen: 'İçindekiEkran' })
// deseni, React Navigation'ın iç içe navigatörlere atlamasını sağlıyor.
function QuickActionsRow({ navigation, isAdmin }) {
  const adminActions = [
    { icon: 'person-add-outline', label: 'Çalışan Ekle', colorsSet: [colors.primary, colors.primaryDark], onPress: () => navigation.navigate('Çalışanlar', { screen: 'EmployeeForm', params: { mode: 'add' } }) },
    { icon: 'shield-checkmark-outline', label: 'Onaylar', colorsSet: ['#3DDC97', '#15803D'], onPress: () => navigation.navigate('Yönetim') },
    { icon: 'megaphone-outline', label: 'Duyuru Paylaş', colorsSet: ['#FFC24B', '#B45309'], onPress: () => navigation.navigate('Duyurular', { screen: 'AnnouncementForm' }) },
    { icon: 'location-outline', label: 'Şantiyeler', colorsSet: ['#38BDF8', '#0369A1'], onPress: () => navigation.navigate('Yönetim', { screen: 'SitesList' }) },
  ];

  const employeeActions = [
    { icon: 'calendar-outline', label: 'İzin Talep Et', colorsSet: [colors.primary, colors.primaryDark], onPress: () => navigation.navigate('İzinlerim', { screen: 'LeaveRequestForm' }) },
    { icon: 'cash-outline', label: 'Bordrom', colorsSet: ['#3DDC97', '#15803D'], onPress: () => navigation.navigate('Bordrom') },
    { icon: 'star-outline', label: 'Performansım', colorsSet: ['#FFC24B', '#B45309'], onPress: () => navigation.navigate('Performansım') },
    { icon: 'megaphone-outline', label: 'Duyurular', colorsSet: ['#38BDF8', '#0369A1'], onPress: () => navigation.navigate('Duyurular') },
  ];

  const actions = isAdmin ? adminActions : employeeActions;

  return (
    <View style={styles.quickRow}>
      {actions.map((a, index) => (
        <QuickAction key={a.label} index={index} {...a} />
      ))}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { requests } = useLeaves();
  const { employees } = useEmployees();
  const { getTodayCheckedInCount } = useAttendance();
  const isAdmin = currentUser.role === 'admin';

  if (isAdmin) {
    const pendingCount = requests.filter((r) => r.status === 'Bekliyor').length;
    const recent = requests.slice(0, 3);
    const checkedInToday = getTodayCheckedInCount(employees.map((e) => e.id));

    return (
      <View style={styles.container}>
        <Hero navigation={navigation} currentUser={currentUser} subtitle="Şirket geneli özet" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <QuickActionsRow navigation={navigation} isAdmin />

          <View style={styles.row}>
            <SummaryCard icon="people-outline" label="Toplam Çalışan" value={employees.length} gradientColors={[colors.primary, colors.primaryDark]} />
            <SummaryCard icon="time-outline" label="Bekleyen İzin" value={pendingCount} gradientColors={['#F59E0B', '#B45309']} />
          </View>
          <View style={styles.row}>
            <SummaryCard
              icon="checkmark-done-outline"
              label="Bugün Giriş Yapan"
              value={`${checkedInToday} / ${employees.length}`}
              gradientColors={['#22C55E', '#15803D']}
            />
          </View>

          <Text style={styles.sectionTitle}>Son İzin Talepleri</Text>
          {recent.map((item, index) => (
            <LeaveRow key={item.id} item={item} showName index={index} />
          ))}
        </ScrollView>
      </View>
    );
  }

  // --- Çalışan (employee) görünümü ---
  const myRequests = requests.filter((r) => r.employeeId === currentUser.id);
  const myPending = myRequests.filter((r) => r.status === 'Bekliyor').length;

  return (
    <View style={styles.container}>
      <Hero navigation={navigation} currentUser={currentUser} subtitle={`${currentUser.position} · ${currentUser.department}`} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <QuickActionsRow navigation={navigation} isAdmin={false} />

        <AttendanceCard navigation={navigation} />

        <View style={styles.row}>
          <SummaryCard icon="calendar-outline" label="Bekleyen İzin Talebim" value={myPending} gradientColors={['#F59E0B', '#B45309']} />
          <SummaryCard icon="briefcase-outline" label="İşe Başlama" value={currentUser.startDate} gradientColors={[colors.primary, colors.primaryDark]} />
        </View>

        <Text style={styles.sectionTitle}>İzin Geçmişim</Text>
        {myRequests.length === 0 ? (
          <Text style={styles.emptyText}>Henüz izin talebin yok.</Text>
        ) : (
          myRequests.map((item, index) => <LeaveRow key={item.id} item={item} index={index} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  heroTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.md,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandIcon: { width: 18, height: 18, opacity: 0.9 },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 1.2,
  },
  heroAvatar: { width: 34, height: 34, borderRadius: 17 },
  heroAvatarFallback: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  heroAvatarText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 12 },
  greeting: { fontSize: 22, fontFamily: fonts.display, color: '#fff' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  subGreeting: { fontSize: 12, fontFamily: fonts.body, color: 'rgba(255,255,255,0.7)' },
  dateDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'rgba(255,255,255,0.4)' },
  dateText: { fontSize: 12, fontFamily: fonts.body, color: 'rgba(255,255,255,0.7)' },
  scrollContent: { padding: spacing.md, paddingTop: 0, marginTop: -spacing.xs },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  quickAction: {
    alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, paddingVertical: spacing.sm, paddingHorizontal: 4,
  },
  quickActionIcon: {
    width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  quickActionLabel: { fontSize: 10, fontFamily: fonts.bodySemi, color: colors.text, textAlign: 'center', lineHeight: 13 },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontFamily: fonts.displaySemi, color: colors.text, marginTop: spacing.sm, marginBottom: spacing.sm },
  leaveRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  leaveName: { fontSize: 14, fontFamily: fonts.bodySemi, color: colors.text },
  leaveType: { fontSize: 12, fontFamily: fonts.body, color: colors.textMuted, marginTop: 2 },
  statusBadge: { fontSize: 12, fontFamily: fonts.bodyBold },
  emptyText: { fontSize: 13, color: colors.textMuted, fontFamily: fonts.body, fontStyle: 'italic' },
  attendanceCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  attendanceLabel: { fontSize: 11, color: colors.textMuted, fontFamily: fonts.bodyBold, letterSpacing: 0.6 },
  siteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  siteName: { fontSize: 11, color: colors.textMuted, fontFamily: fonts.bodyMedium, flexShrink: 1 },
  withinBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  withinText: { fontSize: 11, fontFamily: fonts.bodyBold },
  attendanceStatus: { fontSize: 15, color: colors.text, fontFamily: fonts.displaySemi, marginTop: 4 },
  attendanceLink: { fontSize: 12, color: colors.accentDeep, fontFamily: fonts.bodySemi, marginTop: 8 },
  checkButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: spacing.md, paddingVertical: 11, borderRadius: radius.md,
  },
  checkButtonText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 13 },
  doneBadge: { paddingHorizontal: spacing.sm },
});
