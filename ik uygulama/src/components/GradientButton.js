// Uygulamadaki tüm "ana aksiyon" butonları (Giriş Yap, Kaydet, Gönder vb.)
// bunu kullanıyor. AnimatedPressable sayesinde dokununca hafifçe küçülüp
// geri zıplıyor - düz TouchableOpacity'nin saydamlaşmasından çok daha
// belirgin bir "basma" hissi veriyor.

import React from 'react';
import { Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients, fonts, radius } from '../theme/theme';
import AnimatedPressable from './AnimatedPressable';

export default function GradientButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  colorsSet = gradients.dark,
  style,
}) {
  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.wrap, (disabled || loading) && styles.disabled, style]}
    >
      <LinearGradient
        colors={colorsSet}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.text}>{title}</Text>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.md, overflow: 'hidden' },
  disabled: { opacity: 0.6 },
  gradient: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: '#fff', fontFamily: fonts.bodySemi, fontSize: 15, letterSpacing: 0.2 },
});
