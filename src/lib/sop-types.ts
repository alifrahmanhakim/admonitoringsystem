export type ForeignAuthority = "FAA" | "EASA" | "ANAC" | "CAAC" | "TCCA";

export type TechnicalDiscipline =
  | "Structure"
  | "Powerplant"
  | "Avionics / Electric"
  | "Mechanical Systems"
  | "Cabin Safety"
  | "PF/SC";

export type ImsisStatus =
  | "Pengumpulan"
  | "Diterima"
  | "Didisposisi"
  | "Dalam evaluasi"
  | "Diverifikasi"
  | "Diadopsi"
  | "Konsep AD"
  | "Ditandatangani"
  | "Diterbitkan"
  | "Ditutup";

export type SopStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type ActorRole =
  | "Program Manager"
  | "Admin"
  | "Direktur"
  | "Kasubdit"
  | "Koordinator E&ET"
  | "Spesialis";

export interface SopStepDefinition {
  step: SopStepNumber;
  title: string;
  actor: string;
  actorRoles: ActorRole[];
  detail: string;
  formCode?: "Form 39-01" | "Form 39-02";
  imsisStatus?: ImsisStatus;
  needsConfirmation?: boolean;
  hasDecisionGate?: boolean;
}

export interface DispositionHop {
  role: "Direktur" | "Kasubdit" | "Koordinator E&ET" | "PM";
  officer: string;
  timestamp?: string;
  note?: string;
  completed: boolean;
}

export interface Form3901Data {
  formNumber: string;
  specialistName: string;
  discipline: TechnicalDiscipline;
  affectedFleetIndonesia: string;
  applicabilitySummary: string;
  technicalEvaluation: string;
  complianceRecommendation: string;
  reviewedBy?: string;
  reviewedAt?: string;
  decision: "pending" | "ya" | "tidak";
  notAdoptedReasonImsis?: string;
}

export interface Form3902Data {
  dgcaAdNumber: string;
  draftedBy: string;
  draftedAt: string;
  effectiveDate: string;
  complianceWindow: string;
  regulatorySummary: string;
  signedBy?: string;
  signedAt?: string;
}

export interface PublicationData {
  dgcaPortalUrl: string;
  livingFileRef: string;
  publishedBy: string;
  publishedAt: string;
  imsisUploadedAt: string;
  notifiedParties: string[];
  executorConfirmed: boolean;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  step: SopStepNumber;
  actor: string;
  role: ActorRole;
  summary: string;
}

export interface AdRecord {
  id: string;
  imsisTicket: string;
  foreignAdNumber: string;
  authority: ForeignAuthority;
  aircraftOrProduct: string;
  subject: string;
  foreignEffectiveDate: string;
  receivedDate: string;
  discipline: TechnicalDiscipline;
  programManager: string;
  currentStep: SopStepNumber;
  status: ImsisStatus;
  isUrgent?: boolean;
  dispositionChain: DispositionHop[];
  form3901?: Form3901Data;
  form3902?: Form3902Data;
  publication?: PublicationData;
  auditTrail: AuditEntry[];
}
