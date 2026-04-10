import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ScreenWrapper} from '@/shared/components';
import {colors, spacing} from '@/shared/theme';
import {typography} from '@/shared/typography';
import {usePetStore} from '@/store/zustand';
import {PetSpecies} from '@/features/pet-medication/types';

const SPECIES_OPTIONS: {label: string; value: PetSpecies; emoji: string}[] = [
  {label: 'Dog', value: 'dog', emoji: '🐶'},
  {label: 'Cat', value: 'cat', emoji: '🐱'},
  {label: 'Other', value: 'other', emoji: '🐾'},
];

export const AddPetScreen = () => {
  const navigation = useNavigation();
  const {addPet} = usePetStore();

  const [name, setName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [breed, setBreed] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Info', 'Please enter your pet\'s name.');
      return;
    }
    setIsSaving(true);
    await addPet({name: name.trim(), species, breed: breed.trim() || undefined});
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
          <Text style={typography.h2}>Add Pet</Text>
          <View style={{width: 60}} />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Pet Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Max, Luna"
            placeholderTextColor={colors.textDisabled}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Species</Text>
          <View style={styles.optionsRow}>
            {SPECIES_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.optionBtn,
                  species === opt.value && styles.optionBtnActive,
                ]}
                onPress={() => setSpecies(opt.value)}>
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                <Text
                  style={[
                    styles.optionLabel,
                    species === opt.value && styles.optionLabelActive,
                  ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Breed (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Golden Retriever"
            placeholderTextColor={colors.textDisabled}
            value={breed}
            onChangeText={setBreed}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}>
          <Text style={styles.saveBtnText}>
            {isSaving ? 'Saving...' : 'Add Pet'}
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
  optionsRow: {
    flexDirection: 'row',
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
  optionBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionEmoji: {
    fontSize: 28,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  optionLabelActive: {
    color: colors.primary,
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
