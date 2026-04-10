import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Pet} from '@/features/pet-medication/types';
import {generateId} from '@/shared/utils';
import {useMedicationStore} from '@/store/zustand/useMedicationStore';

const PETS_STORAGE_KEY = '@pawpills/pets';

interface PetState {
  pets: Pet[];
  isLoading: boolean;
  loadPets: () => Promise<void>;
  addPet: (pet: Omit<Pet, 'id' | 'createdAt'>) => Promise<void>;
  updatePet: (id: string, updates: Partial<Pet>) => Promise<void>;
  deletePet: (id: string) => Promise<void>;
  getPetById: (id: string) => Pet | undefined;
}

export const usePetStore = create<PetState>((set, get) => ({
  pets: [],
  isLoading: false,

  loadPets: async () => {
    set({isLoading: true});
    try {
      const stored = await AsyncStorage.getItem(PETS_STORAGE_KEY);
      const pets: Pet[] = stored ? JSON.parse(stored) : [];
      set({pets});
    } catch {
      set({pets: []});
    } finally {
      set({isLoading: false});
    }
  },

  addPet: async petData => {
    const newPet: Pet = {
      ...petData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().pets, newPet];
    set({pets: updated});
    await AsyncStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(updated));
  },

  updatePet: async (id, updates) => {
    const updated = get().pets.map(p => (p.id === id ? {...p, ...updates} : p));
    set({pets: updated});
    await AsyncStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(updated));
  },

  deletePet: async id => {
    await useMedicationStore.getState().removeMedicationsAndLogsForPet(id);
    const updated = get().pets.filter(p => p.id !== id);
    set({pets: updated});
    await AsyncStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(updated));
  },

  getPetById: id => get().pets.find(p => p.id === id),
}));
