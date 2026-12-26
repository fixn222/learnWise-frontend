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

declare global {
  interface CloudinaryUploadWidgetResults {
    event: string;
    info: {
      secure_url: string;
      public_id: string;
      delete_token?: string;
      resource_type: string;
      original_filename: string;
    };
  }

  interface CloudinaryWidget {
    open: () => void;
  }

  interface Window {
    cloudinary?: {
      createUploadWidget: (
        options: Record<string, unknown>,
        callback: (
          error: unknown,
          result: CloudinaryUploadWidgetResults
        ) => void
      ) => CloudinaryWidget;
    };
  }
}

export interface UploadWidgetValue {
  url: string;
  publicId: string;
}

export interface UploadWidgetProps {
  value?: UploadWidgetValue | null;
  onChange?: (value: UploadWidgetValue | null) => void;
  disabled?: boolean;
}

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
  subjectId: number;
  teacherId: string;
  bannerUrl?: string | null;
  bannerCldPubId?: string | null;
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