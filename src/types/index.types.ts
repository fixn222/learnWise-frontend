import type { DAYS_OF_WEEK } from "@/constants";

export type Subject = {
  id: number;
  name: string;
  code: string;
  description: string | null;
  departmentId: number;
  department?: Department;
  createdAt?: string;
};

export type ListResponse<T = unknown> = {
  data?: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type CreateResponse<T = unknown> = {
  data?: T;
};

export type GetOneResponse<T = unknown> = {
  data?: T;
};

export enum UserRole {
  STUDENT = "student",
  TEACHER = "teacher",
  ADMIN = "admin",
}

export type User = {
  id: string;
  createdAt: string;
  updatedAt: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified: boolean;
  image?: string;
  imageCldPubId?: string;
  department?: string;
};

export type Schedule = {
  day: (typeof DAYS_OF_WEEK)[number];
  startTime: string;
  endTime: string;
};

export type Department = {
  id: number;
  name: string;
  code: string;
  description: string | null;
  subjectCount?: number;
};

export type ClassDetails = {
  id: number;
  name: string;
  description: string;
  status: "active" | "inactive" | "archived";
  capacity: number;
  studentCount: number;
  lessonCount: number;
  completedCount?: number;
  subjectId: number;
  teacherId: string;
  bannerUrl?: string | null;
  subject?: Subject;
  teacher?: User;
  department?: Department;
  schedules: Schedule[];
  inviteCode?: string;
};

export type SignUpPayload = {
  email: string;
  name: string;
  password: string;
  image?: string;
  imageCldPubId?: string;
  role: UserRole;
};

export type LessonSummary = {
  id: number;
  title: string;
  status: "draft" | "published";
  completed?: boolean;
};

export type ModuleSummary = {
  id: number;
  title: string;
  lessons: LessonSummary[];
};

export type ClassContent = { id: number; modules: ModuleSummary[] };

export type LessonFile = { id: number; name: string; size: number };

export type LessonDetails = {
  id: number;
  title: string;
  /** HTML, already cleaned by the API. */
  content: string;
  videoUrl: string | null;
  videoEmbedUrl: string | null;
  links: { title: string; url: string }[];
  status: "draft" | "published";
  files: LessonFile[];
  module: { id: number; title: string };
  class: { id: number; name: string };
  completed: boolean;
};

export type EnrolledStudent = Pick<User, "id" | "name" | "email"> & {
  completedCount: number;
};
