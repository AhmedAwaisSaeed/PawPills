import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {ScreenWrapper} from '@/shared/components';
import {colors, spacing} from '@/shared/theme';
import {typography} from '@/shared/typography';
import {usePetStore, useMedicationStore} from '@/store/zustand';
import {MedicationFrequency} from '@/features/pet-medication/types';
import {RootStackParamList} from '@/navigation/types';

type RouteType = RouteProp<RootStackParamList, 'AddMedication'>;

const FREQUENCY_OPTIONS: {label: string; value: MedicationFrequency}[] = [
  {label: 'Daily', value: 'daily'},
  {label: 'Weekly', value: 'weekly'},
  {label: 'Monthly', value: 'monthly'},
  {label: 'Custom', value: 'custom'},
];

export const AddMedicationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const {pets} = usePetStore();
  const {addMedication} = useMedicationStore();

  const [selectedPetId, setSelectedPetId] = useState<string>(
    route.params?.petId ?? (pets[0]?.id || ''),
  );
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<MedicationFrequency>('daily');
  const [timeOfDay, setTimeOfDay] = useState('08:00 AM');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fromRoute = route.params?.petId;
    if (fromRoute) {
      setSelectedPetId(fromRoute);
      return;
    }
    if (!selectedPetId && pets.length > 0) {
      setSelectedPetId(pets[0].id);
    }
  }, [route.params?.petId, pets, selectedPetId]);

  const handleSave = async () => {
    if (!medName.trim() || !dosage.trim()) {
      Alert.alert('Missing Info', 'Please fill in medication name and dosage.');
      return;
    }
    if (!selectedPetId) {
      Alert.alert('No Pet', 'Please add a pet first.');
      return;
    }
    setIsSaving(true);
    await addMedication({
      petId: selectedPetId,
      name: medName.trim(),
      dosage: dosage.trim(),
      frequency,
      timeOfDay,
      startDate: new Date().toISOString(),
      notes: notes.trim() || undefined,
    });
    setIsSaving(false);
    navigation.goBack();
  };

  return (
    <ScreenWrapper>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={typography.h2}>Add Medication</Text>
          <View style={{width: 60}} />
        </View>

        {pets.length > 1 && (
          <View style={styles.field}>
            <Text style={typography.label}>For Which Pet?</Text>
            <View style={styles.optionsRow}>
              {pets.map(pet => (
                <TouchableOpacity
                  key={pet.id}
                  style={[
                    styles.optionBtn,
                    selectedPetId === pet.id && styles.optionBtnActive,
                  ]}
                  onPress={() => setSelectedPetId(pet.id)}>
                  <Text style={styles.optionEmoji}>
                    {pet.species === 'dog'
                      ? '🐶'
                      : pet.species === 'cat'
                        ? '🐱'
                        : '🐾'}
                  </Text>
                  <Text
                    style={[
                      styles.optionLabel,
                      selectedPetId === pet.id && styles.optionLabelActive,
                    ]}>
                    {pet.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.field}>
          <Text style={typography.label}>Medication Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Heartgard, Nexgard"
            placeholderTextColor={colors.textDisabled}
            value={medName}
            onChangeText={setMedName}
          />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Dosage *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 1 tablet, 2.5ml"
            placeholderTextColor={colors.textDisabled}
            value={dosage}
            onChangeText={setDosage}
          />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Frequency</Text>
          <View style={styles.optionsRow}>
            {FREQUENCY_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.freqBtn,
                  frequency === opt.value && styles.optionBtnActive,
                ]}
                onPress={() => setFrequency(opt.value)}>
                <Text
                  style={[
                    styles.optionLabel,
                    frequency === opt.value && styles.optionLabelActive,
                  ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Time of Day</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 08:00 AM"
            placeholderTextColor={colors.textDisabled}
            value={timeOfDay}
            onChangeText={setTimeOfDay}
          />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="e.g. Give with food"
            placeholderTextColor={colors.textDisabled}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}>
          <Text style={styles.saveBtnText}>
            {isSaving ? 'Saving...' : 'Add Medication'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  backBtn: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '500',
    width: 60,
  },
  field: {
    gap: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  notesInput: {
    height: 90,
    textAlignVertical: 'top',
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  freqBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionEmoji: {
    fontSize: 24,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  optionLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
