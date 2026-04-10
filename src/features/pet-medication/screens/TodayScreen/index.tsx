import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ScreenWrapper} from '@/shared/components';
import {colors, spacing} from '@/shared/theme';
import {typography} from '@/shared/typography';
import {usePetStore, useMedicationStore} from '@/store/zustand';
import {RootStackParamList} from '@/navigation/types';
import {Medication} from '@/features/pet-medication/types';
import {isMedicationDueOnDate} from '@/shared/utils';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export const TodayScreen = () => {
  const navigation = useNavigation<NavProp>();
  const {pets, loadPets, isLoading: petsLoading} = usePetStore();
  const {
    loadMedications,
    getMedicationsByPetId,
    logMedication,
    isLoggedToday,
    isLoading: medsLoading,
  } = useMedicationStore();

  useEffect(() => {
    loadPets();
    loadMedications();
  }, [loadMedications, loadPets]);

  const now = new Date();
  const todayMedications = pets.flatMap(pet =>
    getMedicationsByPetId(pet.id)
      .filter(med => isMedicationDueOnDate(med, now))
      .map(med => ({...med, petName: pet.name})),
  );

  const hasAnyMedications = pets.some(
    pet => getMedicationsByPetId(pet.id).length > 0,
  );

  const pending = todayMedications.filter(m => !isLoggedToday(m.id));
  const completed = todayMedications.filter(m => isLoggedToday(m.id));

  const handleCheck = async (med: Medication) => {
    await logMedication(med.id, med.petId, new Date().toISOString());
  };

  const isLoading = petsLoading || medsLoading;

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={typography.h1}>Today</Text>
        <TouchableOpacity
          style={styles.addPetBtn}
          onPress={() => navigation.navigate('AddPet')}>
          <Text style={styles.addPetBtnText}>+ Pet</Text>
        </TouchableOpacity>
      </View>

      {pets.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🐾</Text>
          <Text style={[typography.h3, styles.emptyTitle]}>No pets yet</Text>
          <Text style={typography.bodySmall}>
            Add your first pet to get started
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => navigation.navigate('AddPet')}>
            <Text style={styles.ctaButtonText}>Add Your Pet</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={[...pending, ...completed]}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Text style={styles.emptyIcon}>
                {!hasAnyMedications ? '📋' : '✅'}
              </Text>
              {!hasAnyMedications ? (
                <>
                  <Text style={[typography.h3, styles.emptyTitle]}>
                    No medications yet
                  </Text>
                  <Text style={typography.bodySmall}>
                    Add a medication to see today&apos;s schedule
                  </Text>
                  <TouchableOpacity
                    style={styles.ctaButton}
                    onPress={() =>
                      navigation.navigate('AddMedication', undefined)
                    }>
                    <Text style={styles.ctaButtonText}>Add medication</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={typography.body}>
                    Nothing due today for your schedule.
                  </Text>
                  <Text style={typography.bodySmall}>
                    Weekly and monthly meds only show on their due days.
                  </Text>
                </>
              )}
            </View>
          }
          ListHeaderComponent={
            pets.length > 0 ? (
              <View style={styles.petsRow}>
                {pets.map(pet => (
                  <View key={pet.id} style={styles.petRow}>
                    <TouchableOpacity
                      style={styles.petChip}
                      onPress={() =>
                        navigation.navigate('AddMedication', {petId: pet.id})
                      }>
                      <Text style={styles.petChipText}>
                        {pet.species === 'dog'
                          ? '🐶'
                          : pet.species === 'cat'
                            ? '🐱'
                            : '🐾'}{' '}
                        {pet.name}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.historyBtn}
                      onPress={() =>
                        navigation.navigate('MedicationHistory', {
                          petId: pet.id,
                        })
                      }
                      accessibilityLabel={`${pet.name} medication history`}>
                      <Text style={styles.historyBtnText}>History</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : null
          }
          renderItem={({item}) => {
            const done = isLoggedToday(item.id);
            return (
              <View style={[styles.card, done && styles.cardDone]}>
                <View style={styles.cardInfo}>
                  <Text style={[typography.label, done && styles.textDone]}>
                    {item.name}
                  </Text>
                  <Text style={typography.bodySmall}>
                    {(item as Medication & {petName: string}).petName} •{' '}
                    {item.dosage} • {item.timeOfDay}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.checkBtn, done && styles.checkBtnDone]}
                  onPress={() => !done && handleCheck(item)}
                  disabled={done}>
                  <Text
                    style={[
                      styles.checkIcon,
                      done ? styles.checkIconDone : styles.checkIconPending,
                    ]}>
                    {done ? '✓' : '○'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}

      {pets.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddMedication', undefined)}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  addPetBtn: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  addPetBtnText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
  },
  petsRow: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  petChip: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
  },
  historyBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  petChipText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardDone: {
    opacity: 0.5,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  textDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  checkBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkIcon: {
    fontSize: 16,
    fontWeight: '700',
  },
  checkIconPending: {
    color: colors.primary,
  },
  checkIconDone: {
    color: colors.white,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    marginTop: spacing.sm,
  },
  emptyList: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  ctaButton: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  ctaButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
  },
});
