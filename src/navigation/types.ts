export type RootStackParamList = {
  Today: undefined;
  AddMedication: {petId: string} | undefined;
  MedicationHistory: {petId: string};
  AddPet: undefined;
  PetDetail: {petId: string};
  Settings: undefined;
};
