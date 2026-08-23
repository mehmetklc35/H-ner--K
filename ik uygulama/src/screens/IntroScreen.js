// Bu ekran, App.js'te en başta ~2.2 saniye gösteriliyor, sonra otomatik
// olarak Login ekranına geçiyor (onFinish callback'i ile).
//
// "Alev" şeklini SVG olmadan, düz View'larla yapıyoruz: bir kare alıp
// 3 köşesini tam yuvarlak, bir köşesini keskin bırakıp 45 derece döndürünce
// klasik "damla/alev" formu ortaya çıkıyor (yaygın bir CSS tekniği).
// Animated.loop ile de hafif titreşim/büyüme vererek "yanıyormuş" hissi
// yaratıyoruz.

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { colors, fonts } from '../theme/theme';

export default function IntroScreen({ onFinish }) {
  const entrance = useRef(new Animated.Value(0)).current;
  const flicker = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // Alev "tutuşuyormuş" gibi büyüyerek giriyor
    Animated.spring(entrance, {
      toValue: 1,
      friction: 4,
      tension: 50,
      useNativeDriver: true,
    }).start();

    // Sürekli titreşim döngüsü - gerçek bir alev gibi hafifçe oynasın
    Animated.loop(
      Animated.sequence([
        Animated.timing(flicker, {
          toValue: 1,
          duration: 220,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(flicker, {
          toValue: 0,
          duration: 260,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Alevin arkasındaki turuncu parıltı da nefes alır gibi pulslasın
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 0.6, duration: 500, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.3, duration: 500, useNativeDriver: true }),
      ])
    ).start();

    Animated.timing(textOpacity, {
      toValue: 1,
      duration: 450,
      delay: 550,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(onFinish, 2200);
    return () => clearTimeout(timer);
  }, []);

  const scale = entrance.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const flickerScaleY = flicker.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const flickerSkew = flicker.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glow, { opacity: glow }]} />

      <Animated.View
        style={[
          styles.flameWrap,
          { transform: [{ scale }, { scaleY: flickerScaleY }, { rotate: flickerSkew }] },
        ]}
      >
        <View style={styles.flameOuter} />
        <View style={styles.flameInner} />
      </Animated.View>

      <Animated.Text style={[styles.title, { opacity: textOpacity }]}>
        Hüner Mühendislik
      </Animated.Text>
      <Animated.Text style={[styles.subtitle, { opacity: textOpacity }]}>
        Kurumsal Çözümler
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.accent,
  },
  flameWrap: {
    width: 100,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  flameOuter: {
    position: 'absolute',
    width: 88,
    height: 88,
    backgroundColor: colors.accent,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 0,
    transform: [{ rotate: '-45deg' }],
  },
  flameInner: {
    position: 'absolute',
    top: 22,
    width: 46,
    height: 46,
    backgroundColor: colors.accentLight,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    borderBottomLeftRadius: 23,
    borderBottomRightRadius: 0,
    transform: [{ rotate: '-45deg' }],
  },
  title: { fontSize: 20, fontFamily: fonts.display, color: '#fff' },
  subtitle: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
});
