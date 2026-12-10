-- CreateEnum
CREATE TYPE "Programme" AS ENUM ('UG', 'PG');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateEnum
CREATE TYPE "BloodGroup" AS ENUM ('A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG', 'O_POS', 'O_NEG');

-- CreateEnum
CREATE TYPE "Community" AS ENUM ('OC', 'BC', 'BCM', 'MBC', 'DNC', 'SC', 'SCA', 'ST');

-- CreateEnum
CREATE TYPE "Religion" AS ENUM ('HINDU', 'MUSLIM', 'CHRISTIAN', 'OTHER');

-- CreateEnum
CREATE TYPE "AdmissionType" AS ENUM ('COUNSELLING', 'MANAGEMENT');

-- CreateEnum
CREATE TYPE "StudentStatus" AS ENUM ('STUDYING', 'COMPLETED', 'DISCONTINUED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('PHOTO', 'MARKSHEET_10', 'MARKSHEET_12', 'DEGREE_CERTIFICATE', 'TRANSFER_CERTIFICATE', 'COMMUNITY_CERTIFICATE', 'AADHAAR_DOCUMENT');

-- CreateEnum
CREATE TYPE "AchievementCategory" AS ENUM ('SPORTS', 'CULTURAL', 'TECH_SYMPOSIUM', 'PAPER_PRESENTATION', 'PROJECT', 'HACKATHON', 'NSS_NCC');

-- CreateEnum
CREATE TYPE "AchievementResult" AS ENUM ('PARTICIPATION', 'WINNER');

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "programme" "Programme" NOT NULL,
    "degree" TEXT NOT NULL,
    "branch" TEXT NOT NULL,
    "durationYears" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "registerNo" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "joiningYear" INTEGER NOT NULL,
    "gender" "Gender" NOT NULL,
    "bloodGroup" "BloodGroup" NOT NULL,
    "dob" DATE NOT NULL,
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "mobileStudent" TEXT NOT NULL,
    "mobileParent" TEXT NOT NULL,
    "email" TEXT,
    "aadhaarEnc" TEXT,
    "aadhaarLast4" TEXT,
    "aadhaarHash" TEXT,
    "community" "Community" NOT NULL,
    "religion" "Religion" NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicInfo" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "studentId" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "currentSemester" INTEGER NOT NULL,
    "regulation" TEXT NOT NULL,
    "admissionType" "AdmissionType" NOT NULL,
    "firstGraduate" BOOLEAN NOT NULL,
    "currentStatus" "StudentStatus" NOT NULL,
    "totalWorkingDays" INTEGER NOT NULL,
    "daysPresent" INTEGER NOT NULL,
    "school10Name" TEXT NOT NULL,
    "school10Pct" DOUBLE PRECISION NOT NULL,
    "school12Name" TEXT NOT NULL,
    "school12Pct" DOUBLE PRECISION NOT NULL,
    "ugCollegeName" TEXT,
    "ugPct" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SemesterResult" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "studentId" TEXT NOT NULL,
    "semester" INTEGER NOT NULL,
    "gpa" DOUBLE PRECISION,
    "cgpa" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SemesterResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubjectGrade" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "semesterResultId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "monthYear" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubjectGrade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeRecord" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "studentId" TEXT NOT NULL,
    "tuition" INTEGER NOT NULL DEFAULT 0,
    "hostel" INTEGER NOT NULL DEFAULT 0,
    "breakage" INTEGER NOT NULL DEFAULT 0,
    "scholarship" INTEGER NOT NULL DEFAULT 0,
    "amountPaid" INTEGER NOT NULL DEFAULT 0,
    "busRoute" TEXT,
    "boardingPoint" TEXT,
    "busFee" INTEGER NOT NULL DEFAULT 0,
    "busPaid" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "studentId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "objectKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Achievement" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT,
    "studentId" TEXT NOT NULL,
    "category" "AchievementCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "result" "AchievementResult" NOT NULL,
    "eventDate" DATE,
    "certificateKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Department_code_key" ON "Department"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Student_registerNo_key" ON "Student"("registerNo");

-- CreateIndex
CREATE UNIQUE INDEX "Student_aadhaarHash_key" ON "Student"("aadhaarHash");

-- CreateIndex
CREATE INDEX "Student_departmentId_idx" ON "Student"("departmentId");

-- CreateIndex
CREATE INDEX "Student_joiningYear_idx" ON "Student"("joiningYear");

-- CreateIndex
CREATE INDEX "Student_name_idx" ON "Student"("name");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicInfo_studentId_key" ON "AcademicInfo"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "SemesterResult_studentId_semester_key" ON "SemesterResult"("studentId", "semester");

-- CreateIndex
CREATE INDEX "SubjectGrade_semesterResultId_idx" ON "SubjectGrade"("semesterResultId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeRecord_studentId_key" ON "FeeRecord"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Document_studentId_type_key" ON "Document"("studentId", "type");

-- CreateIndex
CREATE INDEX "Achievement_studentId_idx" ON "Achievement"("studentId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicInfo" ADD CONSTRAINT "AcademicInfo_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SemesterResult" ADD CONSTRAINT "SemesterResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectGrade" ADD CONSTRAINT "SubjectGrade_semesterResultId_fkey" FOREIGN KEY ("semesterResultId") REFERENCES "SemesterResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeRecord" ADD CONSTRAINT "FeeRecord_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
