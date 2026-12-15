export type Role = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST';
export type UserStatus = 'ACTIVE' | 'DISABLED';
export type OutboxStatus = 'PENDING' | 'PUBLISHED' | 'DEAD_LETTER';
export type DataRequestType = 'DELETE' | 'EXPORT';
export type DataRequestStatus = 'RECEIVED' | 'IN_PROGRESS' | 'DONE' | 'REJECTED';
export type RequestedVia = 'CLINIC' | 'WHATSAPP' | 'EMAIL';
export type TemplateStatus = 'APPROVED' | 'PENDING' | 'REJECTED';
export type WhatsappNumberStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';
export type QualityRating = 'GREEN' | 'YELLOW' | 'RED';

export const ROLES: Role[] = ['DOCTOR', 'RECEPTIONIST', 'ADMIN'];
export const OUTBOX_STATUSES: OutboxStatus[] = ['PENDING', 'PUBLISHED', 'DEAD_LETTER'];
export const DATA_REQUEST_TYPES: DataRequestType[] = ['DELETE', 'EXPORT'];
export const REQUESTED_VIA: RequestedVia[] = ['CLINIC', 'WHATSAPP', 'EMAIL'];

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' }
];

export const E164_PATTERN = /^\+[1-9]\d{7,14}$/;
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
