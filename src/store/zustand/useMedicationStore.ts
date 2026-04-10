import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Medication, MedicationLog} from '@/features/pet-medication/types';
import {generateId} from '@/shared/utils';

const MEDICATIONS_KEY = '@pawpills/medications';
const LOGS_KEY = '@pawpills/medication_logs';

interface MedicationState {
  medications: Medication[];
  logs: MedicationLog[];
  isLoading: boolean;
  loadMedications: () => Promise<void>;
  addMedication: (
    med: Omit<Medication, 'id' | 'createdAt' | 'isActive'>,
  ) => Promise<void>;
  updateMedication: (
    id: string,
    updates: Partial<Medication>,
  ) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  removeMedicationsAndLogsForPet: (petId: string) => Promise<void>;
  getMedicationsByPetId: (petId: string) => Medication[];
  logMedication: (
    medicationId: string,
    petId: string,
    scheduledAt: string,
  ) => Promise<void>;
  isLoggedToday: (medicationId: string) => boolean;
  getLogsByPetId: (petId: string) => MedicationLog[];
}

export const useMedicationStore = create<MedicationState>((set, get) => ({
  medications: [],
  logs: [],
  isLoading: false,

  loadMedications: async () => {
    set({isLoading: true});
    try {
      const [storedMeds, storedLogs] = await Promise.all([
        AsyncStorage.getItem(MEDICATIONS_KEY),
        AsyncStorage.getItem(LOGS_KEY),
      ]);
      set({
        medications: storedMeds ? JSON.parse(storedMeds) : [],
        logs: storedLogs ? JSON.parse(storedLogs) : [],
      });
    } catch {
      set({medications: [], logs: []});
    } finally {
      set({isLoading: false});
    }
  },

  addMedication: async medData => {
    const newMed: Medication = {
      ...medData,
      id: generateId(),
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().medications, newMed];
    set({medications: updated});
    await AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(updated));
  },

  updateMedication: async (id, updates) => {
    const updated = get().medications.map(m =>
      m.id === id ? {...m, ...updates} : m,
    );
    set({medications: updated});
    await AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(updated));
  },

  deleteMedication: async id => {
    const updated = get().medications.filter(m => m.id !== id);
    const logs = get().logs.filter(l => l.medicationId !== id);
    set({medications: updated, logs});
    await Promise.all([
      AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(updated)),
      AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs)),
    ]);
  },

  removeMedicationsAndLogsForPet: async petId => {
    const meds = get().medications.filter(m => m.petId !== petId);
    const logs = get().logs.filter(l => l.petId !== petId);
    set({medications: meds, logs});
    await Promise.all([
      AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(meds)),
      AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs)),
    ]);
  },

  getMedicationsByPetId: petId =>
    get().medications.filter(m => m.petId === petId && m.isActive),

  logMedication: async (medicationId, petId, scheduledAt) => {
    const newLog: MedicationLog = {
      id: generateId(),
      medicationId,
      petId,
      givenAt: new Date().toISOString(),
      scheduledAt,
    };
    const updated = [...get().logs, newLog];
    set({logs: updated});
    await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(updated));
  },

  isLoggedToday: medicationId => {
    const today = new Date().toDateString();
    return get().logs.some(
      l =>
        l.medicationId === medicationId &&
        new Date(l.givenAt).toDateString() === today,
    );
  },

  getLogsByPetId: petId =>
    get()
      .logs.filter(l => l.petId === petId)
      .sort(
        (a, b) => new Date(b.givenAt).getTime() - new Date(a.givenAt).getTime(),
      ),
}));
