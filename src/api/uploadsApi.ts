import axios from "axios";
import { apiClient } from "./client";

interface PresignedUrlResponse {
  uploadUrl: string;
  fileUrl: string;
}

/**
 * Direct-to-S3 upload flow: obtain a pre-signed URL from the backend, then
 * PUT the file straight to S3 so large files never pass through API Gateway.
 */
export async function uploadImage(file: File): Promise<string> {
  const { data } = await apiClient.post<PresignedUrlResponse>("/uploads/presigned-url", {
    fileName: file.name,
    contentType: file.type,
    size: file.size,
  });
  if (import.meta.env.VITE_USE_MOCK_API !== "true") {
    await axios.put(data.uploadUrl, file, { headers: { "Content-Type": file.type } });
  }
  return data.fileUrl;
}

