"use client";

import imageCompression from "browser-image-compression";

export interface CompressedPhotoResult {
  file: File;
  previewUrl: string;
  originalBytes: number;
  compressedBytes: number;
  reductionPercent: number;
  signature: string;
}

/**
 * Compresse et convertit automatiquement une image côté client en WebP
 * (largeur max 1200px) avant son envoi vers Supabase Storage.
 */
export async function compressListingPhotoToWebP(
  rawFile: File
): Promise<CompressedPhotoResult> {
  const options = {
    maxWidthOrHeight: 1200,
    maxSizeMB: 0.45,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.82,
  };

  const compressedBlob = await imageCompression(rawFile, options);
  const baseName = rawFile.name.replace(/\.[^.]+$/, "") || "photo";
  const webpFile = new File([compressedBlob], `${baseName}.webp`, {
    type: "image/webp",
  });

  const previewUrl = URL.createObjectURL(webpFile);
  const originalBytes = rawFile.size;
  const compressedBytes = webpFile.size;
  const reductionPercent =
    originalBytes > 0
      ? Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100))
      : 0;

  // Signature simple pour détecter la réutilisation accidentelle du même fichier
  const signature = `${rawFile.name}|${rawFile.size}|${rawFile.lastModified}`;

  return {
    file: webpFile,
    previewUrl,
    originalBytes,
    compressedBytes,
    reductionPercent,
    signature,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}
