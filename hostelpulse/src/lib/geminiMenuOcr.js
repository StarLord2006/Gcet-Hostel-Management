import { DAYS } from "../data/menuData.js";
import { fileToDataUrl } from "../utils/fileToDataUrl";

export async function extractMenuWithGemini(file) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;

  const dataUrl = await fileToDataUrl(file);
  const [meta, base64] = dataUrl.split(",");
  const mimeType = meta.match(/data:(.*?);/)?.[1] || "image/jpeg";

  const prompt = `Extract the hostel mess menu from this image into strict JSON with keys: monday, tuesday, wednesday, thursday, friday, saturday, sunday. Each day must have keys: breakfast, lunch, snacks, dinner, each containing an array of dish name strings (exact spelling, no signatures/headers). Return ONLY valid JSON.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType, data: base64 } }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (!res.ok) throw new Error("Gemini Vision API error");
  const json = await res.json();
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty Gemini response");

  const obj = JSON.parse(raw);
  const menu = {};
  let extractedCount = 0;

  DAYS.forEach(day => {
    menu[day] = { breakfast: [], lunch: [], snacks: [], dinner: [] };
    ["breakfast", "lunch", "snacks", "dinner"].forEach(meal => {
      const list = Array.isArray(obj[day]?.[meal]) ? obj[day][meal] : [];
      menu[day][meal] = list.map((name, i) => {
        extractedCount++;
        return { id: `${day}-${meal}-${Date.now()}-${i}`, name: String(name).trim(), day, meal };
      });
    });
  });

  return { menu, extractedCount };
}
