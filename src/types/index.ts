export type UserRole = 'resident' | 'security' | 'admin';

export type IncidentCategory = 
  | 'Theft & Robbery'
  | 'Burglary & Break-in'
  | 'Suspicious Activity'
  | 'Fire Emergency'
  | 'Medical Emergency'
  | 'Maintenance & Hazard'
  | 'Noise / Disturbance'
  | 'Vandalism';

export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL_SOS';

export type IncidentStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'REPORTED'
  | 'DISPATCHED'
  | 'ACCEPTED'
  | 'RESPONDING'
  | 'ON_SCENE'
  | 'INVESTIGATING'
  | 'RESOLVED'
  | 'CLOSED'
  | 'ESCALATED'
  | 'REOPENED'
  | 'DISMISSED';


export interface LocationData {
  latitude: number;
  longitude: number;
  addressName: string;
  zone: string;
}

export interface Incident {
  id: string;
  title: string;
  category: IncidentCategory;
  urgency: UrgencyLevel;
  status: IncidentStatus;
  description: string;
  location: LocationData;
  reportedBy: {
    id: string;
    name: string;
    phone: string;
    unitNumber: string;
  };
  assignedGuard?: {
    id: string;
    name: string;
    callsign: string;
    phone: string;
    badgeNumber: string;
  };
  photoUri?: string;
  audioUri?: string;
  createdAt: string;
  updatedAt: string;
  timeline: {
    status: IncidentStatus;
    timestamp: string;
    note: string;
    updatedBy: string;
  }[];
  resolutionNotes?: string;
}

export interface PanicAlert {
  id: string;
  residentName: string;
  unitNumber: string;
  phone: string;
  location: LocationData;
  timestamp: string;
  isActive: boolean;
  dispatchedGuardName?: string;
}

export interface PatrolCheckpoint {
  id: string;
  code: string;
  name: string;
  zone: string;
  latitude: number;
  longitude: number;
  lastCheckedTime?: string;
  lastCheckedGuard?: string;
  status: 'PENDING' | 'VERIFIED' | 'FLAGGED';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  timestamp: string;
  category: 'URGENT' | 'MAINTENANCE' | 'NOTICE' | 'EVENT';
  isImportant: boolean;
}

export interface Community {
  id: string;
  name: string;
  code: string;
  totalResidents: number;
  activeGuardsOnDuty: number;
  safetyScore: number;
}

export type ResidenceType = 'Owner' | 'Tenant' | 'Family' | 'Staff';

export interface ResidenceSetup {
  communityId: string;
  communityName: string;
  zone: string;
  streetAddress: string;
  unitNumber: string;
  residenceType: ResidenceType;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  callsign?: string; // For security guards
  badgeNumber?: string; // For security guards
  residence?: ResidenceSetup;
}

