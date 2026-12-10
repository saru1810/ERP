export const DOCUMENT_TYPES = [
  "PHOTO",
  "MARKSHEET_10",
  "MARKSHEET_12",
  "DEGREE_CERTIFICATE",
  "TRANSFER_CERTIFICATE",
  "COMMUNITY_CERTIFICATE",
  "AADHAAR_DOCUMENT",
] as const;
export type DocType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_LABELS: Record<DocType, string> = {
  PHOTO: "Profile Photograph",
  MARKSHEET_10: "10th Marksheet",
  MARKSHEET_12: "12th Marksheet",
  DEGREE_CERTIFICATE: "Degree Certificate",
  TRANSFER_CERTIFICATE: "Transfer Certificate",
  COMMUNITY_CERTIFICATE: "Community Certificate",
  AADHAAR_DOCUMENT: "Aadhaar Document",
};

export function isDocType(value: string): value is DocType {
  return (DOCUMENT_TYPES as readonly string[]).includes(value);
}

const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };
export const extensionFor = (mime: string) => EXT[mime] ?? "bin";