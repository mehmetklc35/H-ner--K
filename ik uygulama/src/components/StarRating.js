// onChange verilirse (admin formu) yıldızlara dokunarak puan verilebiliyor.
// onChange verilmezse (çalışanın kendi görünümü) sadece salt-okunur gösterim oluyor.
// Bu tek prop farkıyla aynı bileşeni iki farklı senaryoda kullanabiliyoruz.

import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/theme';

export default function StarRating({ value = 0, onChange, size = 22 }) {
  const editable = typeof onChange === 'function';

  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity
          key={n}
          disabled={!editable}
          onPress={() => editable && onChange(n)}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
        >
          <Ionicons
            name={n <= value ? 'star' : 'star-outline'}
            size={size}
            color={colors.warning}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}
