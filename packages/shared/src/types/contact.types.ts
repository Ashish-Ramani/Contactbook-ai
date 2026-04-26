export interface SaveLocation {
  latitude: number;
  longitude: number;
  label: string;
}

export interface Contact {
  id: string;
  user_id: string;
  name: string;
  phone_number: string;
  reason?: string;
  avatar_url?: string;
  tags?: string[];
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;
  updated_at: string;
}

export type CreateContactInput = Omit<Contact, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export interface TimelineNote {
  id: string;
  contact_id: string;
  user_id: string;
  note: string;
  note_type: "auto" | "manual" | "call_log";
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;
}

export type AddNoteInput = Pick<TimelineNote, 'note'> & Partial<Pick<TimelineNote, 'note_type' | 'lat' | 'lng' | 'location_label'>>;
