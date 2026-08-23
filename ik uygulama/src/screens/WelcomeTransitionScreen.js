// Giriş başarılı olduğunda App.js bu ekranı ~1.6 saniye gösterip sonra
// ana uygulamaya (RootNavigator) geçiyor. Mavi/serin tonlar ve kar tanesi
// ikonuyla "klima" temasını, alevin sıcaklığının tersine bir "ferahlık"
// hissiyle veriyoruz - şirketin hem ısıtma hem soğutma işini sembolize ediyor.

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../theme/theme';

export default function WelcomeTransitionScreen({ name }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const iconSpin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(iconSpin, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const rotate = iconSpin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <LinearGradient colors={['#38BDF8', '#0369A1']} style={styles.container}>
      <Animated.View style={{ opacity, transform: [{ scale }], alignItems: 'center' }}>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="snow" size={54} color="#fff" />
        </Animated.View>
        <Text style={styles.title}>Hoş geldin, {name}</Text>
        <Text style={styles.subtitle}>Hüner Mühendislik</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontSize: 22,
    fontFamily: fonts.display,
    color: '#fff',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: fonts.body,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
});
