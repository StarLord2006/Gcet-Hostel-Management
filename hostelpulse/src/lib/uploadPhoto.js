import { supabase } from "./supabase";
import { fileToDataUrl } from "../utils/fileToDataUrl";
import { checkImageSafety } from "./checkImageSafety";

export async function uploadPhoto(file, folder = "general") {
  if (!file) return null;

  // Block sexual/NSFW or harmful images before uploading
  await checkImageSafety(file);

  if (supabase) {
    const ext = file.name?.split(".").pop() || "jpg";
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("hostel-photos").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (!error) {
      const { data } = supabase.storage.from("hostel-photos").getPublicUrl(path);
      return data.publicUrl;
    }
  }

  // Fallback to local DataURL if Supabase isn't configured
  return await fileToDataUrl(file);
}
