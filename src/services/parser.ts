import { APISubmission, PatientSubmission, PatientDetails } from '../types';
import {
  safeJSONParse,
  generateQueueNumber,
  parseDate,
  extractPatientName,
  extractAge,
  extractGender
} from '../utils/helpers';

/**
 * Parse raw API submission into typed PatientSubmission
 * Returns null if data is invalid or incomplete
 */
export function parseSubmission(raw: APISubmission): PatientSubmission | null {
  try {
    // Parse stringified JSON fields with fallbacks
    const complaints = safeJSONParse<string[]>(raw.complaints, []);
    const details = safeJSONParse<PatientDetails>(raw.details, {});
    
    // Extract patient information
    const patientName = extractPatientName(details);
    const age = extractAge(details);
    const gender = extractGender(details);
    
    // Validation: Must have at least name
    if (!patientName || patientName === 'Unknown Patient') {
      console.warn(`Submission ${raw.id} missing patient name`);
      // Still include but mark as incomplete
    }
    
    // Generate registration number
    const registrationNumber = (details.registrationNumber as string) || 
                               (details.rn as string) || 
                               `RN${String(raw.id).padStart(7, '0')}`;
    
    return {
      id: raw.id,
      queueNumber: generateQueueNumber(raw.id),
      registrationNumber,
      patientName,
      age,
      gender,
      complaints: Array.isArray(complaints) ? complaints : [],
      details,
      aiSummary: raw.ai_summary || 'No AI summary available',
      patientNotes: raw.final_notes_ai,
      triageZone: raw.triage_zone,
      isRedFlag: raw.red_flag?.toUpperCase() === 'YES',
      isPriority: raw.red_flag?.toUpperCase() === 'YES', // Initially prioritized if red-flag
      status: 'Waiting', // Default status
      arrivalTime: parseDate(raw.created_at),
      createdAt: raw.created_at
    };
  } catch (error) {
    console.error(`Failed to parse submission ${raw.id}:`, error);
    return null;
  }
}

/**
 * Parse array of API submissions
 * Filters out invalid/unparseable records
 */
export function parseSubmissions(rawSubmissions: APISubmission[]): PatientSubmission[] {
  const parsed = rawSubmissions
    .map(parseSubmission)
    .filter((submission): submission is PatientSubmission => submission !== null);
  
  const failedCount = rawSubmissions.length - parsed.length;
  if (failedCount > 0) {
    console.warn(`Failed to parse ${failedCount} submission(s)`);
  }
  
  return parsed;
}
