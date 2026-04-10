import {Medication} from '@/features/pet-medication/types';

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/**
 * Whether this medication should appear on the given calendar day.
 * - daily: every day on/after startDate
 * - weekly: same weekday as startDate, on/after startDate
 * - monthly: same calendar day as startDate (clamped to last day of month), on/after startDate
 * - custom: MVP — treat as daily until interval UI exists
 */
export function isMedicationDueOnDate(medication: Medication, date: Date): boolean {
  const day = startOfDay(date);
  const start = startOfDay(new Date(medication.startDate));
  if (day < start) {
    return false;
  }

  switch (medication.frequency) {
    case 'daily':
    case 'custom':
      return true;
    case 'weekly':
      return day.getDay() === start.getDay();
    case 'monthly': {
      const anchorDay = start.getDate();
      const lastDayOfMonth = new Date(
        day.getFullYear(),
        day.getMonth() + 1,
        0,
      ).getDate();
      const expectedDay = Math.min(anchorDay, lastDayOfMonth);
      return day.getDate() === expectedDay;
    }
    default:
      return true;
  }
}
