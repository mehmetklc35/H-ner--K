// PayrollListScreen ile aynı desen: route.params.employeeId varsa admin
// başka birinin değerlendirmelerine bakıyor demektir (ve "+" butonuyla yeni
// değerlendirme ekleyebilir). Yoksa çalışan kendi değerlendirmelerini görüyor.

import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fonts, shadow } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { usePerformance } from '../context/PerformanceContext';
import StarRating from '../components/StarRating';
import FloatingAddButton from '../components/FloatingAddButton';
import FadeSlideIn from '../components/FadeSlideIn';
import AnimatedPressable from '../components/AnimatedPressable';

function overallScore(scores) {
  const vals = Object.values(scores);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export default function PerformanceListScreen({ route, navigation }) {
  const { currentUser } = useAuth();
  const { getReviewsForEmployee } = usePerformance();

  const employeeId = route?.params?.employeeId ?? currentUser.id;
  const employeeName = route?.params?.employeeName;
  const isAdminView = !!route?.params?.employeeId;
  const reviews = getReviewsForEmployee(employeeId);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{employeeName ? `${employeeName} - Performans` : 'Performansım'}</Text>
        {isAdminView && (
          <FloatingAddButton onPress={() => navigation.navigate('PerformanceForm', { employeeId, employeeName })} />
        )}
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz bir değerlendirme bulunmuyor.</Text>
        }
        renderItem={({ item, index }) => {
          const avg = overallScore(item.scores);
          return (
            <FadeSlideIn index={index}>
              <AnimatedPressable
                style={[styles.row, shadow.sm]}
                onPress={() => navigation.navigate('PerformanceDetail', { review: item, employeeName })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.period}>{item.period}</Text>
                  <Text style={styles.reviewer}>Değerlendiren: {item.reviewedBy}</Text>
                  <StarRating value={Math.round(avg)} size={14} />
                </View>
                <Text style={styles.avgScore}>{avg.toFixed(1)}</Text>
              </AnimatedPressable>
            </FadeSlideIn>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm,
  },
  title: { fontSize: 22, fontFamily: fonts.display, color: colors.text, flex: 1 },
  addButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  period: { fontSize: 15, fontWeight: '600', color: colors.text },
  reviewer: { fontSize: 12, color: colors.textMuted, marginTop: 2, marginBottom: 6 },
  avgScore: { fontSize: 22, fontWeight: '700', color: colors.warning, marginLeft: spacing.sm },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
});
