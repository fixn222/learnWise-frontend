import { useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadFile } from "@/lib/upload";

type UploadWidgetProps = {
  /** Address of the current image. */
  value?: string | null;
  onChange: (url: string | null) => void;
  onUploadingChange?: (isUploading: boolean) => void;
};

/** Picks and uploads a course banner. */
const UploadWidget = ({
  value,
  onChange,
  onUploadingChange,
}: UploadWidgetProps) => {
  const input = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    setError("");
    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      const { url } = await uploadFile<{ url: string }>(
        "classes/banner",
        file,
        5 * 1024 * 1024
      );
      onChange(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
    }
  };

  if (value) {
    return (
      <div className="upload-preview">
        <img src={value} alt="Uploaded preview" />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onChange(null)}
        >
          Remove
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <input
        ref={input}
        type="file"
        hidden
        accept=".png,.jpg,.jpeg,.webp"
        aria-label="Choose a banner image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Lets the same file be chosen again after an error.
          e.target.value = "";
          if (file) upload(file);
        }}
      />
      <button
        type="button"
        className="upload-dropzone"
        disabled={isUploading}
        onClick={() => input.current?.click()}
      >
        <span className="upload-prompt">
          {isUploading ? (
            <Loader2 className="icon animate-spin" />
          ) : (
            <UploadCloud className="icon" />
          )}
          <span>{isUploading ? "Uploading..." : "Click to upload photo"}</span>
          <span>PNG, JPG or WebP up to 5 MB</span>
        </span>
      </button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default UploadWidget;
