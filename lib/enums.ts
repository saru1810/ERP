// Single source for the allowed values. They must match the enums in prisma/schema.prisma.
export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
export const BLOOD_GROUPS = ["A_POS", "A_NEG", "B_POS", "B_NEG", "AB_POS", "AB_NEG", "O_POS", "O_NEG"] as const;
export const COMMUNITIES = ["OC", "BC", "BCM", "MBC", "DNC", "SC", "SCA", "ST"] as const;
export const RELIGIONS = ["HINDU", "MUSLIM", "CHRISTIAN", "OTHER"] as const;
export const ADMISSION_TYPES = ["COUNSELLING", "MANAGEMENT"] as const;
export const STUDENT_STATUSES = ["STUDYING", "COMPLETED", "DISCONTINUED"] as const;
export const YES_NO = ["YES", "NO"] as const;
export const ACHIEVEMENT_CATEGORIES = [
  "SPORTS",
  "CULTURAL",
  "TECH_SYMPOSIUM",
  "PAPER_PRESENTATION",
  "PROJECT",
  "HACKATHON",
  "NSS_NCC",
] as const;
export const ACHIEVEMENT_RESULTS = ["PARTICIPATION", "WINNER"] as const;