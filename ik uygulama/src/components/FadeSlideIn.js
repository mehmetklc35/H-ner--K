// FlatList/ScrollView içindeki her öğeyi bununla sarınca, ekran açıldığında
// öğeler sırayla (index'e göre gecikmeli) hafifçe kayarak ve belirerek
// giriyor. Tek bir yerden yönetildiği için tüm liste ekranlarında aynı his.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

export default function FadeSlideIn({ index = 0, children, style }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      delay: Math.min(index, 8) * 55, // 8'den sonra gecikmeyi sabitle, liste uzunsa sonsuza kadar beklemesin
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  return (
    <Animated.View style={[{ opacity: anim, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}
