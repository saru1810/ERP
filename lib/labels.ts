import type {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RESULTS,
  ADMISSION_TYPES,
  BLOOD_GROUPS,
  COMMUNITIES,
  GENDERS,
  RELIGIONS,
  STUDENT_STATUSES,
  YES_NO,
} from "@/lib/enums";

// Labels read "English / தமிழ்". Tamil text must come from the owner: never machine-translate.
// To add Tamil, fill in the `ta` field of a label. Nothing else changes.
export type Bilingual = { en: string; ta?: string };

export function bilingual({ en, ta }: Bilingual): string {
  return ta ? `${en} / ${ta}` : en;
}

export const LABELS = {
  // Tab 1
  registerNo: { en: "Register Number" },
  studentName: { en: "Student Name" },
  department: { en: "Department" },
  batch: { en: "Batch" },
  dob: { en: "Date of Birth" },
  gender: { en: "Gender" },
  bloodGroup: { en: "Blood Group" },
  fatherName: { en: "Father Name" },
  motherName: { en: "Mother Name" },
  address: { en: "Address for Communication" },
  mobileStudent: { en: "Mobile (Student)" },
  mobileParent: { en: "Mobile (Parent)" },
  email: { en: "Email ID" },
  community: { en: "Community" },
  religion: { en: "Religion" },
  // Tab 2
  programme: { en: "Programme" },
  degree: { en: "Degree" },
  branch: { en: "Branch" },
  academicYear: { en: "Academic Year" },
  currentSemester: { en: "Current Semester" },
  yearOfStudy: { en: "Year" },
  regulation: { en: "Regulation" },
  admissionType: { en: "Admission Type" },
  firstGraduate: { en: "First Graduate" },
  currentStatus: { en: "Current Status" },
  totalWorkingDays: { en: "Total Working Days" },
  daysPresent: { en: "Days Present" },
  attendancePct: { en: "Attendance %" },
  hallTicket: { en: "Hall Ticket" },
  school10Name: { en: "10th School Name" },
  school10Pct: { en: "10th Percentage" },
  school12Name: { en: "12th School Name" },
  school12Pct: { en: "12th Percentage" },
  ugCollegeName: { en: "UG College Name" },
  ugPct: { en: "UG Percentage" },
  // Tab 3
  subjectCode: { en: "Subject Code" },
  subjectName: { en: "Subject Name" },
  monthYear: { en: "Month/Year" },
  grade: { en: "Grade" },
  gpa: { en: "GPA" },
  cgpa: { en: "CGPA" },
  arrears: { en: "Arrears" },
  resultStatus: { en: "Result" },
  // Tab 4
  tuition: { en: "Tuition Fee" },
  hostel: { en: "Hostel Fee" },
  breakage: { en: "Breakage Amount" },
  scholarship: { en: "Scholarship Amount" },
  amountPaid: { en: "Amount Paid" },
  busRoute: { en: "Bus Route Number/Name" },
  boardingPoint: { en: "Boarding Point" },
  busFee: { en: "Bus Fee" },
  busPaid: { en: "Bus Fee Paid" },
  totalFee: { en: "Total Fee" },
  balance: { en: "Balance" },
  feeStatus: { en: "Status" },
  // Tab 6
  category: { en: "Category" },
  title: { en: "Title" },
  result: { en: "Result" },
  eventDate: { en: "Date" },
} satisfies Record<string, Bilingual>;

export function label(key: keyof typeof LABELS): string {
  return bilingual(LABELS[key]);
}

type Option<T extends string> = { value: T; label: string };

export const GENDER_OPTIONS: Option<(typeof GENDERS)[number]>[] = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Transgender" },
];

export const BLOOD_GROUP_OPTIONS: Option<(typeof BLOOD_GROUPS)[number]>[] = [
  { value: "A_POS", label: "A+" },
  { value: "A_NEG", label: "A-" },
  { value: "B_POS", label: "B+" },
  { value: "B_NEG", label: "B-" },
  { value: "AB_POS", label: "AB+" },
  { value: "AB_NEG", label: "AB-" },
  { value: "O_POS", label: "O+" },
  { value: "O_NEG", label: "O-" },
];

export const COMMUNITY_OPTIONS: Option<(typeof COMMUNITIES)[number]>[] = [
  { value: "OC", label: "OC" },
  { value: "BC", label: "BC" },
  { value: "BCM", label: "BCM" },
  { value: "MBC", label: "MBC" },
  { value: "DNC", label: "DNC" },
  { value: "SC", label: "SC" },
  { value: "SCA", label: "SCA" },
  { value: "ST", label: "ST" },
];

export const RELIGION_OPTIONS: Option<(typeof RELIGIONS)[number]>[] = [
  { value: "HINDU", label: "Hindu" },
  { value: "MUSLIM", label: "Muslim" },
  { value: "CHRISTIAN", label: "Christian" },
  { value: "OTHER", label: "Other" },
];

export const ADMISSION_TYPE_OPTIONS: Option<(typeof ADMISSION_TYPES)[number]>[] = [
  { value: "COUNSELLING", label: "Counselling" },
  { value: "MANAGEMENT", label: "Management" },
];

export const STATUS_OPTIONS: Option<(typeof STUDENT_STATUSES)[number]>[] = [
  { value: "STUDYING", label: "Studying" },
  { value: "COMPLETED", label: "Completed" },
  { value: "DISCONTINUED", label: "Discontinued" },
];

export const YES_NO_OPTIONS: Option<(typeof YES_NO)[number]>[] = [
  { value: "YES", label: "Yes" },
  { value: "NO", label: "No" },
];

export const CATEGORY_OPTIONS: Option<(typeof ACHIEVEMENT_CATEGORIES)[number]>[] = [
  { value: "SPORTS", label: "Sports Participation" },
  { value: "CULTURAL", label: "Cultural Activities" },
  { value: "TECH_SYMPOSIUM", label: "Technical Symposium" },
  { value: "PAPER_PRESENTATION", label: "Paper Presentation" },
  { value: "PROJECT", label: "Projects Done" },
  { value: "HACKATHON", label: "Hackathon Participation" },
  { value: "NSS_NCC", label: "NSS/NCC" },
];

export const RESULT_OPTIONS: Option<(typeof ACHIEVEMENT_RESULTS)[number]>[] = [
  { value: "PARTICIPATION", label: "Participation" },
  { value: "WINNER", label: "Winner" },
];