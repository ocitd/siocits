"use client";

import { useRouter } from "next/navigation";
import { UploadDropzone } from "@/lib/uploadthing/client";

export function MediaUpload() {
  const router = useRouter();
  return <UploadDropzone endpoint="mediaUploader" onClientUploadComplete={() => router.refresh()} onUploadError={(error) => window.alert(`Upload gagal: ${error.message}`)} appearance={{ container: "ut-zone", uploadIcon: "ut-icon", label: "ut-label", allowedContent: "ut-allowed", button: "ut-button" }} />;
}
