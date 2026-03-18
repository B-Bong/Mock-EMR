// API Response Types
export interface APISubmission {
  id: number;
  complaints: string;        // Stringified JSON array
  details: string;           // Stringified JSON object
  ai_summary: string;
  triage_zone: TriageZone;
  red_flag: 'YES' | 'NO';
  final_notes_ai?: string;   // AI-processed patient notes
  created_at: string;        // ISO format: "2026-01-13 04:22:41"
}

// Application Types
export interface PatientSubmission {
  id: number;
  queueNumber: string;
  registrationNumber: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  complaints: string[];
  details: PatientDetails;
  aiSummary: string;
  patientNotes?: string;     // AI-processed patient notes
  triageZone: TriageZone;
  isRedFlag: boolean;
  isPriority: boolean;       // Local state for "Attend First"
  status: PatientStatus;
  arrivalTime: Date;
  createdAt: string;
}

export interface PatientDetails {
  name?: string;
  age?: number | string;
  gender?: string;
  registrationNumber?: string;
  rn?: string;
  patientName?: string;
  patientAge?: number | string;
  patientGender?: string;
  // Additional fields from EMR form can be added here
  [key: string]: unknown;
}

export type TriageZone = 'RED' | 'YELLOW' | 'GREEN';
export type PatientStatus = 'Waiting' | 'In Progress' | 'Completed';

// Error Types
export interface APIError {
  message: string;
  code?: string;
  timestamp: Date;
}

// Context State
export interface AppState {
  submissions: PatientSubmission[];
  loading: boolean;
  error: string | null;
  lastRefresh: Date | null;
  autoRefreshEnabled: boolean;
  newRedFlags: PatientSubmission[];
}

// Context Actions
export interface AppActions {
  fetchSubmissions: () => Promise<void>;
  attendFirst: (id: number) => void;
  markNotUrgent: (id: number) => void;
  updateStatus: (id: number, status: PatientStatus) => void;
  toggleAutoRefresh: () => void;
  manualRefresh: () => void;
  dismissRedFlag: (id: number) => void;
  dismissAllRedFlags: () => void;
}
