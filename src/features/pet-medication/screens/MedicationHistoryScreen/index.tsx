import React, {useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  RouteProp,
  useFocusEffect,
} from '@react-navigation/native';
import {ScreenWrapper} from '@/shared/components';
import {colors, spacing} from '@/shared/theme';
import {typography} from '@/shared/typography';
import {usePetStore, useMedicationStore} from '@/store/zustand';
import {RootStackParamList} from '@/navigation/types';
import {formatDate, formatTime} from '@/shared/utils';

type RouteType = RouteProp<RootStackParamList, 'MedicationHistory'>;

export const MedicationHistoryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const {getPetById, loadPets} = usePetStore();
  const {getLogsByPetId, medications, loadMedications} = useMedicationStore();

  useFocusEffect(
    useCallback(() => {
      loadPets();
      loadMedications();
    }, [loadMedications, loadPets]),
  );

  const pet = getPetById(route.params.petId);
  const logs = getLogsByPetId(route.params.petId);

  const getMedicationName = (medicationId: string) =>
    medications.find(m => m.id === medicationId)?.name ?? 'Unknown';

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={typography.h2}>
          {pet?.name ?? 'Pet'} History
        </Text>
        <View style={{width: 60}} />
      </View>

      <FlatList
        data={logs}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={typography.body}>No history yet</Text>
            <Text style={typography.bodySmall}>
              Logged medications will appear here
            </Text>
          </View>
        }
        renderItem={({item}) => {
          const givenDate = new Date(item.givenAt);
          return (
            <View style={styles.card}>
              <View style={styles.dateColumn}>
                <Text style={styles.dateText}>
                  {formatDate(givenDate)}
                </Text>
                <Text style={typography.caption}>
                  {formatTime(givenDate)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoColumn}>
                <Text style={typography.label}>
                  {getMedicationName(item.medicationId)}
                </Text>
                <View style={styles.doneBadge}>
                  <Text style={styles.doneBadgeText}>✓ Given</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  backBtn: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '500',
    width: 60,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    shadowColor: colors.black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  dateColumn: {
    alignItems: 'center',
    width: 72,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
  },
  infoColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  doneBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  doneBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: spacing.sm,
  },
  emptyIcon: {
    fontSize: 56,
  },
});
