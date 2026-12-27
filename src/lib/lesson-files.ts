import { API_ORIGIN } from "@/constants";
import { uploadFile } from "@/lib/upload";
import type { LessonFile } from "@/types/index.types";

export const MAX_LESSON_FILE_SIZE = 10 * 1024 * 1024;
// The API checks this again, including what's inside the file.
export const LESSON_FILE_TYPES =
  ".pdf,.png,.jpg,.jpeg,.gif,.webp,.docx,.pptx,.xlsx,.zip,.txt,.csv";

export const lessonFileUrl = (id: number) => `${API_ORIGIN}/api/files/${id}`;

export const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Uploads one file to a lesson. Throws an error with a message fit to show. */
export const uploadLessonFile = (lessonId: number, file: File) =>
  uploadFile<LessonFile>(`lessons/${lessonId}/files`, file, MAX_LESSON_FILE_SIZE);
