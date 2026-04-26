import { SyncableRecord } from './sync.types';

export interface SaveLocation {
  latitude: number;
  longitude: number;
  label: string;  // "Mumbai, Maharashtra"
}

export interface Contact extends SyncableRecord {
  id: string;
  user_id: string;
  name: string;
  phone_number: string;  // E.164 format: "+919876543210"
  reason: string;
  avatar_url?: string;
  tags?: string[];
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;    // ISO 8601
}

export interface TimelineNote extends SyncableRecord {
  id: string;
  contact_id: string;
  user_id: string;
  note: string;
  note_type: 'auto' | 'manual' | 'call_log';
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;
}

export interface CreateContactInput {
  name: string;
  phone_number: string;
  reason: string;
  lat?: number;
  lng?: number;
  location_label?: string;
  tags?: string[];
}

export interface UpdateContactInput {
  name?: string;
  reason?: string;
  tags?: string[];
  avatar_url?: string;
}
