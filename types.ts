export enum Role {
  ADMIN = 'ADMIN',
  CLEANER = 'CLEANER',
  INSPECTOR = 'INSPECTOR',
  CLIENT = 'CLIENT',
}

export enum JobStatus {
  REQUESTED = 'REQUESTED',
  SCHEDULED = 'SCHEDULED',
  ACTIVE = 'ACTIVE',
  REPORT_PENDING = 'REPORT_PENDING', // Cleaner Done, waiting Admin/Inspector
  PAYMENT_PENDING = 'PAYMENT_PENDING', // Admin Approved, Sent to Client
  COMPLETED = 'COMPLETED', // Paid
  INSPECTED = 'INSPECTED',
  REPORT_SENT = 'REPORT_SENT',
  CANCELLED = 'CANCELLED',
}

export type ViewType = 'DASHBOARD' | 'TEAM' | 'CLIENT_PROPERTIES' | 'SCHEDULE' | 'AVAILABILITY' | 'PAYOUTS' | 'SETTINGS' | 'HISTORY' | 'REPORTS' | 'ANALYTICS';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  roles: Role[];
  avatarUrl?: string;
  availability?: string[]; // Array of YYYY-MM-DD strings representing UNAVAILABLE dates
  timezone?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  minLevel?: number;
}

export interface InventoryOverride {
  id: string;
  jobId: string;
  itemId: string;
  value: number;
  role: Role;
  userId: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  requiresPhoto: boolean;
  requiresVideo: boolean;
  isCompleted: boolean;
  role?: Role;
  referenceImageUrl?: string;
  uploadedPhotoUrl?: string; // New field for cleaner uploads
}

export interface Issue {
  id: string;
  text: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  createdBy: string;
  photoUrl?: string;
}

export interface Job {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  clientName: string;
  clientId: string;
  status: JobStatus;
  date: string;
  startTimePlanned: string;
  dueTimePlanned: string;
  startedAt?: string;
  endedAt?: string;
  payoutAmount: number; // Cleaner payout
  inspectorPayoutAmount?: number; // Inspector payout
  clientChargeAmount?: number;
  assignedCleanerId?: string;
  assignedInspectorId?: string;
  inventoryOverrides: InventoryOverride[];
  checklist: ChecklistItem[];
  issues: Issue[];
  media: {
    beforeVideo?: string;
    afterVideo?: string;
    issuePhotos: string[];
  };
  cleanerReview?: {
    stars: number;
    notes: string;
  };
  // Payment Tracking
  isClientPaid?: boolean;
  isCleanerPaid?: boolean;
  isInspectorPaid?: boolean;
}

export interface Property {
  id: string;
  clientId: string;
  name: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  bedsCount: number;
  bedTypes: string;
  isPetFriendly: boolean;
  hasPool: boolean;
  hasPatio: boolean;
  listingUrl?: string;
  icalUrl?: string;
  notesForCleaner?: string;
  notesPrivateAdmin?: string;
  doorCode?: string;
  wifiName?: string;
  wifiPass?: string;
  instructions?: string;
  inventoryLocation?: string;
  inventoryAccess?: string;
  inventoryConfig: { itemId: string; name: string; unit: string }[];
  customChecklist?: ChecklistItem[]; 
  
  // New Fields
  status?: 'ACTIVE' | 'PENDING';
  defaultClientPay?: number;
  defaultCleanerPay?: number;
  defaultInspectorPay?: number;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
}