import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, radius, spacing, fonts } from '../theme/theme';
import { buildMapHtml } from '../utils/mapHtml';

// employeeMarker / siteMarker: { lat, lng } ya da null. siteRadius: metre.
export default function LocationMapPreview({ employeeMarker, siteMarker, siteRadius, height = 220 }) {
  if (!employeeMarker && !siteMarker) {
    return (
      <View style={[styles.placeholder, { height }]}>
        <Text style={styles.placeholderText}>Konum bilgisi yok</Text>
      </View>
    );
  }

  const html = buildMapHtml({ employeeMarker, siteMarker, siteRadius });

  return (
    <View style={[styles.wrap, { height }]}>
      <WebView
        source={{ html }}
        style={{ flex: 1, backgroundColor: 'transparent' }}
        scrollEnabled={false}
        javaScriptEnabled
        originWhitelist={['*']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  placeholder: {
    width: '100%',
    borderRadius: radius.md,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  placeholderText: { fontSize: 12, color: colors.textMuted, fontFamily: fonts.body, textAlign: 'center' },
});
