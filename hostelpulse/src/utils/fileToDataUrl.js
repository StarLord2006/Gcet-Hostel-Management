export const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function fileToDataUrl(file) {
  if (!file) return Promise.reject(new Error("Choose an image to upload."));
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return Promise.reject(new Error("Use a JPEG, PNG, or WebP image."));
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return Promise.reject(new Error("Images must be 3 MB or smaller."));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The image could not be read. Try another file."));
    reader.readAsDataURL(file);
  });
}
