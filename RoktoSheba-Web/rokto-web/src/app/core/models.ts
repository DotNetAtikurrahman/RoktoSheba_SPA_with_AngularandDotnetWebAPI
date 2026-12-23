export const BLOOD_GROUPS = ['APositive', 'ANegative', 'BPositive', 'BNegative', 'ABPositive', 'ABNegative', 'OPositive', 'ONegative'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface Entity { id: number; photoPath: string | null; createdAt: string; }
export interface Donor extends Entity {
  publicId: string; fullName: string; phone: string; district: string; gender: 'M' | 'F';
  bloodGroup: BloodGroup; dateOfBirth: string; weightKg: number; heightCm: number | null;
  latitude: number | null; longitude: number | null; isAvailable: boolean; lastDonationDate: string | null;
}
export interface DonorView { donor: Donor; lastDonatedOn: string | null; isEligible: boolean; }
export interface BloodRequest extends Entity {
  patientName: string; hospital: string; district: string; contactPhone: string; bloodGroup: BloodGroup;
  bagsNeeded: number; neededDate: string; neededTime: string; isUrgent: boolean;
  status: 'Open' | 'Fulfilled' | 'Cancelled';
}
export interface Donation extends Entity {
  donorId: number; bloodRequestId: number; donatedOn: string; volumeMl: number;
  receiptNumber: number; notes: string | null;
}
