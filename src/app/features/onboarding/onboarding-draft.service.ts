import { Injectable } from '@angular/core';
import { Clinic, Template, User, WhatsappNumber } from '../../shared/models';

export interface OnboardingDraft {
  step: number;
  clinicForm: Record<string, unknown>;
  clinicKey: string;
  clinic: Clinic | null;
  doctorForm: Record<string, unknown>;
  doctorKey: string;
  doctor: User | null;
  whatsappForm: Record<string, unknown>;
  whatsapp: WhatsappNumber | null;
  templates: Template[] | null;
}

const KEY = 'pulsora.admin.onboarding-draft';

@Injectable({ providedIn: 'root' })
export class OnboardingDraftService {
  load(): OnboardingDraft {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        return { ...this.empty(), ...(JSON.parse(raw) as Partial<OnboardingDraft>) };
      }
    } catch {
      localStorage.removeItem(KEY);
    }
    return this.empty();
  }

  save(draft: OnboardingDraft): void {
    localStorage.setItem(KEY, JSON.stringify(draft));
  }

  clear(): void {
    localStorage.removeItem(KEY);
  }

  empty(): OnboardingDraft {
    return {
      step: 0,
      clinicForm: {},
      clinicKey: crypto.randomUUID(),
      clinic: null,
      doctorForm: {},
      doctorKey: crypto.randomUUID(),
      doctor: null,
      whatsappForm: {},
      whatsapp: null,
      templates: null
    };
  }
}
