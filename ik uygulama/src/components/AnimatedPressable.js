// TouchableOpacity'nin yerine geçebilecek bir bileşen - ama sadece
// saydamlaşmak yerine hafifçe KÜÇÜLÜP geri zıplıyor (basma hissi çok daha
// belirgin oluyor). Aynı prop'ları (style, onPress, children) kabul ediyor,
// var olan TouchableOpacity kullanımlarının yerine doğrudan konabiliyor.

import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

export default function AnimatedPressable({ style, onPress, children, disabled, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;

  function pressIn() {
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  }
  function pressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 8 }).start();
  }

  return (
    <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} disabled={disabled} {...rest}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
