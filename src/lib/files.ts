import { BACKEND_BASE_URL } from "@/constants";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
// The API checks this again, including what's inside the file.
export const FILE_TYPES =
  ".pdf,.png,.jpg,.jpeg,.gif,.webp,.docx,.pptx,.xlsx,.zip,.txt,.csv";

/** Which part of the API a file belongs to. */
export type FileResource = "files" | "assignment-files" | "submission-files";

export const fileUrl = (resource: FileResource, id: number) =>
  `${BACKEND_BASE_URL}${resource}/${id}`;

export const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
