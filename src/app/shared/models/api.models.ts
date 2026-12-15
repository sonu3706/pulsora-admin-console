import {
  DataRequestStatus, DataRequestType, OutboxStatus, QualityRating, RequestedVia, Role,
  TemplateStatus, UserStatus, WhatsappNumberStatus
} from './enums';

export interface FieldIssue {
  field: string;
  issue: string;
}

export interface ErrorInfo {
  code: string;
  message: string;
  fields: FieldIssue[];
}

export interface ResponsePayload<T> {
  requestId: string;
  correlationId: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILURE';
  data: T;
  error: ErrorInfo | null;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface ItemsResponse<T> {
  items: T[];
  total: number;
}

export interface UserBrief {
  id: string;
  name: string;
  role: Role;
  clinicId: string | null;
  clinicName: string | null;
}

export interface TokenResponse {
  accessToken: string;
  accessExpiresInSeconds: number;
  refreshToken: string;
  user: UserBrief;
}

export interface MeResponse {
  id: string;
  name: string;
  role: Role;
  phone: string;
  hprId: string | null;
  registrationNumber: string | null;
  clinic: { id: string; name: string; slug: string; timezone: string; defaultLanguage: string } | null;
  settings: { defaultFollowUpDays: number; remindersDefaultOn: boolean; hasPrescriptionTemplate: boolean } | null;
}

export interface Address {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
}

export interface TimeRange {
  from: string;
  to: string;
}

export interface DoseTimes {
  morning: string;
  afternoon: string;
  night: string;
}

export interface ClinicSettings {
  defaultFollowUpDays: number;
  remindersDefaultOn: boolean;
  quietHours: TimeRange | null;
  doseTimes: DoseTimes | null;
  defaultLanguage: string;
}

export interface ClinicSettingsRequest {
  defaultFollowUpDays?: number;
  remindersDefaultOn?: boolean;
  quietHours?: TimeRange;
  doseTimes?: DoseTimes;
  defaultLanguage?: string;
}

export interface ClinicWhatsappNumber {
  displayPhone: string;
  status: WhatsappNumberStatus;
  qualityRating: QualityRating | null;
}

export interface Clinic {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  address: Address | null;
  contactPhone: string | null;
  hfrId: string | null;
  whatsappNumber: ClinicWhatsappNumber | null;
  settings: ClinicSettings | null;
  createdAt: string;
}

export interface ClinicRequest {
  name: string;
  slug: string;
  timezone: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  address: Address | null;
  contactPhone: string | null;
  hfrId: string | null;
}

export interface User {
  id: string;
  clinicId: string;
  name: string;
  phone: string;
  role: Role;
  registrationNumber: string | null;
  hprId: string | null;
  qualification: string | null;
  speciality: string | null;
  preferredLanguage: string | null;
  status: UserStatus;
  createdAt: string;
}

export interface UserRequest {
  name: string;
  phone: string;
  role: Role;
  registrationNumber: string | null;
  hprId: string | null;
  qualification: string | null;
  speciality: string | null;
  preferredLanguage: string | null;
}

export interface WhatsappNumberRequest {
  phoneNumberId: string;
  wabaId: string;
  displayName: string;
  displayPhone: string;
}

export interface WhatsappNumberTemplate {
  name: string;
  language: string;
  status: TemplateStatus;
}

export interface WhatsappNumber {
  id: string;
  clinicId: string;
  displayPhone: string;
  status: WhatsappNumberStatus;
  templates: WhatsappNumberTemplate[];
}

export interface Template {
  clinicId: string | null;
  clinicName: string | null;
  displayPhone: string | null;
  name: string;
  category: string;
  language: string;
  status: TemplateStatus;
  body: string;
  buttons: string[];
}

export interface OutboxEvent {
  id: string;
  type: string;
  aggregateId: string;
  clinicId: string | null;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  status: OutboxStatus;
}

export interface DataRequest {
  id: string;
  patientId: string;
  type: DataRequestType;
  status: DataRequestStatus;
  dueBy: string;
  createdAt: string;
}

export interface DataRequestRequest {
  patientId: string;
  type: DataRequestType;
  requestedVia: RequestedVia;
  note: string | null;
}

export interface DataRequestExecuteResponse {
  id: string;
  status: DataRequestStatus;
  deleted: { messages: number; reminderJobs: number };
  anonymised: { consults: number; prescriptions: number };
  executedAt: string;
}

export interface ClinicHealth {
  clinicId: string;
  last7Days: {
    consults: number;
    prescriptionsApproved: number;
    rxDeliveredPct: number;
    optInPct: number;
    remindersTakenPct: number;
    checkInAnsweredPct: number;
    inboxOpen: number;
    deadLetterEvents: number;
  };
  whatsapp: { qualityRating: QualityRating | null; messagingLimit: string | null };
}
