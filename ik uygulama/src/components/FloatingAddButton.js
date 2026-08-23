// Çalışanlar, İzinler, Duyurular gibi listelerin sağ üstündeki "+" butonu.
// Hepsi bunu kullanıyor ki turuncu gradyan ve zıplama efekti her yerde
// birebir aynı olsun.

import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { gradients, shadow } from '../theme/theme';
import AnimatedPressable from './AnimatedPressable';

export default function FloatingAddButton({ onPress, size = 40, icon = 'add' }) {
  return (
    <AnimatedPressable onPress={onPress} style={shadow.sm}>
      <LinearGradient
        colors={gradients.flow}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Ionicons name={icon} size={size * 0.55} color="#fff" />
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});
