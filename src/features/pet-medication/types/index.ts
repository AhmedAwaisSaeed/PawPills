export type PetSpecies = 'dog' | 'cat' | 'other';

export type MedicationFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed?: string;
  weight?: number;
  dateOfBirth?: string;
  createdAt: string;
}

export interface Medication {
  id: string;
  petId: string;
  name: string;
  dosage: string;
  frequency: MedicationFrequency;
  timeOfDay: string;
  startDate: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  petId: string;
  givenAt: string;
  scheduledAt: string;
  notes?: string;
}
