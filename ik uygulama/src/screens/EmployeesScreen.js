// useMemo: arama/filtre her tuş vuruşunda TÜM listeyi yeniden hesaplamak
// yerine, sadece searchQuery/selectedDepartment/employees değiştiğinde
// yeniden hesaplar. Küçük listede fark etmez ama doğru alışkanlık bu.

import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useEmployees } from '../context/EmployeeContext';
import FloatingAddButton from '../components/FloatingAddButton';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

function initials(name) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

// Türkçe karakterler (İ/i, I/ı) yüzünden normal toLowerCase() bazen yanlış
// sonuç verir - 'tr' locale'i ile karşılaştırmak daha güvenilir.
function normalize(text) {
  return text.toLocaleLowerCase('tr-TR');
}

export default function EmployeesScreen({ navigation }) {
  const { employees } = useEmployees();
  const [query, setQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('Tümü');

  const departments = useMemo(
    () => ['Tümü', ...new Set(employees.map((e) => e.department))],
    [employees]
  );

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const matchesDept = selectedDept === 'Tümü' || e.department === selectedDept;
      const q = normalize(query.trim());
      const matchesQuery =
        q === '' ||
        normalize(e.name).includes(q) ||
        normalize(e.position).includes(q) ||
        normalize(e.department).includes(q);
      return matchesDept && matchesQuery;
    });
  }, [employees, query, selectedDept]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Çalışanlar</Text>
          <Text style={styles.count}>{filtered.length} / {employees.length} kişi</Text>
        </View>
        <FloatingAddButton onPress={() => navigation.navigate('EmployeeForm', { mode: 'add' })} />
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="İsim, departman veya pozisyon ara..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={departments}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.chipsRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, selectedDept === item && styles.chipActive]}
            onPress={() => setSelectedDept(item)}
          >
            <Text style={[styles.chipText, selectedDept === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aramanla eşleşen çalışan bulunamadı.</Text>
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn index={index}>
            <AnimatedPressable
              style={[styles.row, shadow.sm]}
              onPress={() => navigation.navigate('EmployeeDetail', { employee: item })}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials(item.name)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.role}>{item.position} · {item.department}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </AnimatedPressable>
          </FadeSlideIn>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  title: { fontSize: 24, fontFamily: fonts.display, color: colors.text },
  count: { fontSize: 13, color: colors.textMuted },
  addButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    height: 44,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text },
  chipsRow: { paddingHorizontal: spacing.md, paddingVertical: spacing.md, gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: { color: '#fff', fontWeight: '700' },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  role: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
