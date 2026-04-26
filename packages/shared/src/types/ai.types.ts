export interface AIParseResult {
  name: string | null;
  phone_number: string | null;
  reason: string | null;
  confidence: "high" | "medium" | "low";
  raw_transcript?: string;
}
