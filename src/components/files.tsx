import { useRef, useState } from "react";
import { useDelete, useNotification } from "@refinedev/core";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { useRefresh } from "@/hooks/use-refresh";
import {
  FILE_TYPES,
  fileUrl,
  formatFileSize,
  MAX_FILE_SIZE,
  type FileResource,
} from "@/lib/files";
import { uploadFile } from "@/lib/upload";
import type { StoredFile } from "@/types/index.types";

type FileListProps = {
  files: StoredFile[];
  resource: FileResource;
  /** Adds a button to remove each file. */
  onRemove?: (file: StoredFile) => void;
};

export const FileList = ({ files, resource, onRemove }: FileListProps) => (
  <ul className="space-y-2">
    {files.map((file) => (
      <li key={file.id} className="flex items-center justify-between gap-2">
        <a
          href={fileUrl(resource, file.id)}
          target="_blank"
          rel="noopener"
          className="inline-flex min-w-0 items-center gap-2 underline-offset-4 hover:underline"
        >
          <FileText className="size-4 shrink-0" />
          <span className="truncate">{file.name}</span>
          <span className="shrink-0 text-sm text-muted-foreground">
            {formatFileSize(file.size)}
          </span>
        </a>
        {onRemove && (
          <ConfirmButton
            variant="ghost"
            size="icon"
            aria-label={`Remove ${file.name}`}
            title={`Remove ${file.name}?`}
            description="The file is deleted for good."
            confirmLabel="Remove file"
            onConfirm={() => onRemove(file)}
          >
            <Trash2 />
          </ConfirmButton>
        )}
      </li>
    ))}
  </ul>
);

type FileManagerProps = {
  files: StoredFile[];
  resource: FileResource;
  /** API path that new files are sent to. */
  uploadPath: string;
};

/** Adds and removes files. Each change is saved straight away. */
export const FileManager = ({ files, resource, uploadPath }: FileManagerProps) => {
  const input = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { open } = useNotification();
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();

  const handleFiles = async (chosen: File[]) => {
    setIsUploading(true);
    for (const file of chosen) {
      try {
        await uploadFile(uploadPath, file, MAX_FILE_SIZE);
      } catch (error) {
        open?.({
          type: "error",
          message: `${file.name} wasn't uploaded`,
          description: (error as Error).message,
        });
      }
    }
    setIsUploading(false);
    refresh();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        PDF, images, Word, PowerPoint, Excel, text or zip, up to 10 MB each.
        Files are saved straight away.
      </p>
      {files.length > 0 && (
        <FileList
          files={files}
          resource={resource}
          onRemove={(file) =>
            remove(
              { resource, id: file.id, successNotification: false },
              { onSuccess: refresh }
            )
          }
        />
      )}
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={FILE_TYPES}
        aria-label="Choose files"
        onChange={(e) => {
          const chosen = Array.from(e.target.files ?? []);
          // Lets the same file be chosen again after an error.
          e.target.value = "";
          if (chosen.length > 0) handleFiles(chosen);
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={isUploading}
        onClick={() => input.current?.click()}
      >
        {isUploading ? <Loader2 className="animate-spin" /> : <Upload />}
        {isUploading ? "Uploading..." : "Add files"}
      </Button>
    </div>
  );
};
