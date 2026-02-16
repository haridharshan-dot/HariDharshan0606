
export enum KYCStep {
  IDLE = 'IDLE',
  PERMISSION = 'PERMISSION',
  CALIBRATING = 'CALIBRATING',
  PPG_ANALYSIS = 'PPG_ANALYSIS',
  BREATHING_ANALYSIS = 'BREATHING_ANALYSIS',
  LIVENESS_CHALLENGE = 'LIVENESS_CHALLENGE',
  FINALIZING = 'FINALIZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface PPGDataPoint {
  time: number;
  value: number;
}

export interface VerificationResult {
  isHuman: boolean;
  confidence: number;
  heartRate?: number;
  respiratoryRate?: number;
  faceCount: number;
  details: string[];
}
