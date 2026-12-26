import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants";
import type { UploadWidgetProps, UploadWidgetValue } from "@/types/index.types";
import { Button } from "@/components/ui/button";
import { UploadCloud } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const UploadWidget = ({
  value = null,
  onChange,
  disabled = false,
}: UploadWidgetProps) => {
  const [preview, setPreview] = useState<UploadWidgetValue | null>(value);
  const widgetRef = useRef<CloudinaryWidget | null>(null);
  const onChangeRef = useRef(onChange);
  
 
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange])

  const isConfigured = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);

  useEffect(() => {
    if (!isConfigured) return;
    if (typeof window === "undefined") return;

    const initializeWidget = () => {
      if (!window.cloudinary || widgetRef.current) return false;

      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName: CLOUDINARY_CLOUD_NAME,
          uploadPreset: CLOUDINARY_UPLOAD_PRESET,
          multiple: false,
          folder: "uploads",
          maxFileSize: 5_000_000,
          clientAllowedFormats: ["png", "jpg", "jpeg"],
        },
        (error, result) => {
          if (!error && result.event === "success") {
            const payload: UploadWidgetValue = {
              url: result.info.secure_url,
              publicId: result.info.public_id,
            };

            setPreview(payload);
            onChangeRef.current?.(payload);
          }
        }
      );

      return true;
    };

    if (initializeWidget()) return;

    const intervalId = window.setInterval(() => {
      if (initializeWidget()) {
        window.clearInterval(intervalId);
      }
    }, 500);

    return () => window.clearInterval(intervalId);
  }, [isConfigured]);


  const openWidget = () => {
    if (!disabled) {widgetRef.current?.open();}
  };

  if (!isConfigured) {
    return (
      <p className="text-sm text-muted-foreground">
        Image uploads aren't set up. Add the VITE_CLOUDINARY_* values from
        .env.example to your .env file.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="upload-preview">
          <img src={preview.url} alt="Uploaded preview" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => {
              setPreview(null);
              onChange?.(null);
            }}
          >
            Remove
          </Button>
        </div>
      ) : (
        <div className="upload-dropzone" role="button" tabIndex={0}

          onClick={openWidget} onKeyDown={(event) => {
            if (event.key == 'Enter') {
              event.preventDefault();
              openWidget();

            }
          }}
        >
          <div className="upload-prompt">
            <UploadCloud className="icon" />
            <p>Click to upload photo</p>
            <p>PNG , JPG up to 5MB</p>
          </div>

        </div>
      )}
    </div>
  );
};

export default UploadWidget;

