import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useSites } from '../context/SiteContext';
import FloatingAddButton from '../components/FloatingAddButton';

export default function SitesListScreen({ navigation }) {
  const { sites } = useSites();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Şantiyeler</Text>
          <Text style={styles.count}>{sites.length} konum</Text>
        </View>
        <FloatingAddButton onPress={() => navigation.navigate('SiteForm', { mode: 'add' })} />
      </View>

      <FlatList
        data={sites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz şantiye eklenmedi.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, shadow.sm]}
            onPress={() => navigation.navigate('SiteForm', { mode: 'edit', site: item })}
          >
            <View style={styles.iconWrap}>
              <Ionicons name="location" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.address}>{item.address} · {item.radius}m yarıçap</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm,
  },
  title: { fontSize: 22, fontFamily: fonts.display, color: colors.text },
  count: { fontSize: 12, color: colors.textMuted, fontFamily: fonts.body },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primary + '15',
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  name: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.text },
  address: { fontSize: 12, color: colors.textMuted, marginTop: 2, fontFamily: fonts.body },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
