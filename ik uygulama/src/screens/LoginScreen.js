// KeyboardAvoidingView: Web'de klavye diye bir sorun yok, ama telefonda
// klavye açılınca ekranın alt kısmını kapatır. Bu bileşen, klavye açıldığında
// içeriği otomatik yukarı iter ki input'lar klavyenin altında kalmasın.

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow, fonts, gradients } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { useEmployees } from '../context/EmployeeContext';
import GradientButton from '../components/GradientButton';

export default function LoginScreen() {
  const { login } = useAuth();
  const { employees } = useEmployees();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Logo kartına hafif "nefes alma" (breathing) animasyonu - statik bir
  // resim yerine canlı, yaşayan bir marka hissi vermek için.
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const logoScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
  const glowOpacity = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.38] });

  async function handleLogin() {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('E-posta ve şifre zorunlu.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password, employees);
      // Başarılı olursa App.js'teki currentUser değişir ve
      // otomatik olarak ana uygulamaya (Tab Navigator) geçilir.
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={gradients.hero} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View style={styles.content}>
            <View style={styles.logoStage}>
              <Animated.View style={[styles.glow, { opacity: glowOpacity }]} />
              <Animated.View style={{ transform: [{ scale: logoScale }], alignItems: 'center' }}>
                <Image
                  source={require('../../assets/android-icon-monochrome.png')}
                  style={styles.logoMark}
                  resizeMode="contain"
                />
                <Text style={styles.brandTitle}>Hüner Mühendislik</Text>
              </Animated.View>
            </View>
            <Text style={styles.subtitle}>İnsan Kaynakları</Text>

            <View style={[styles.formCard, shadow.lg]}>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="E-posta"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Şifre"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword((s) => !s)}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>

              {!!error && <Text style={styles.error}>{error}</Text>}

              <GradientButton
                title="Giriş Yap"
                onPress={handleLogin}
                loading={loading}
                colorsSet={gradients.flow}
                style={{ marginTop: spacing.sm }}
              />
            </View>

            <Text style={styles.hint}>
              Admin girişi: ayse.yilmaz@hunerm.com{'\n'}
              Çalışan girişi: mehmet.demir@hunerm.com{'\n'}
              (şifre olarak herhangi bir şey, en az 4 karakter)
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg },
  logoStage: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  glow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.accent,
  },
  logoMark: { width: 84, height: 84 },
  brandTitle: {
    fontSize: 19,
    fontFamily: fonts.display,
    color: '#fff',
    marginTop: spacing.sm,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: fonts.bodyMedium,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    letterSpacing: 0.4,
    marginBottom: spacing.xl,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 50,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  input: { flex: 1, fontSize: 14, fontFamily: fonts.body, color: colors.text },
  error: { color: colors.danger, fontSize: 12, fontFamily: fonts.bodyMedium, marginBottom: spacing.sm },
  hint: {
    fontSize: 11,
    fontFamily: fonts.body,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: spacing.lg,
    lineHeight: 16,
  },
});
