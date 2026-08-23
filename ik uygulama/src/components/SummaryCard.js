// Hem HomeScreen hem AdminScreen aynı "özet kartı" görünümünü kullanıyor.
// value bir sayıysa (örn. 7), 0'dan başlayıp yukarı sayarak geliyor -
// "3 / 5" gibi metin değerlerde ise (bordro tarihi, oran vb.) sayaç
// çalışmıyor, direkt gösteriliyor.

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow, fonts } from '../theme/theme';

function useCountUp(target, duration = 700) {
  const [display, setDisplay] = useState(typeof target === 'number' ? 0 : target);

  useEffect(() => {
    if (typeof target !== 'number') {
      setDisplay(target);
      return;
    }
    let frame;
    const start = Date.now();
    function tick() {
      const progress = Math.min((Date.now() - start) / duration, 1);
      setDisplay(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    tick();
    return () => frame && cancelAnimationFrame(frame);
  }, [target]);

  return display;
}

export default function SummaryCard({ icon, label, value, gradientColors }) {
  const grad = gradientColors || [colors.primary, colors.primaryDark];
  const displayValue = useCountUp(value);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(entrance, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={[styles.card, shadow.sm, { transform: [{ scale: entrance }] }]}>
      <LinearGradient
        colors={grad}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconWrap}
      >
        <Ionicons name={icon} size={15} color="#fff" />
      </LinearGradient>
      <View style={{ flex: 1 }}>
        <Text style={styles.value} numberOfLines={1}>{displayValue}</Text>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { fontSize: 15, fontFamily: fonts.display, color: colors.text },
  label: { fontSize: 9.5, fontFamily: fonts.bodyBold, color: colors.textMuted, marginTop: 2, letterSpacing: 0.4, textTransform: 'uppercase' },
});
