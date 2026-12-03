import { DAYS } from "../data/menuData";

const MEAL_KEYWORDS = [
  { key: "breakfast", regex: /breakfast/i },
  { key: "lunch", regex: /lunch/i },
  { key: "snacks", regex: /(evening\s*snacks?|snacks?)/i },
  { key: "dinner", regex: /dinner/i },
];

export function parseMenuText(rawText, fallbackMenu) {
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.replace(/[|•✓✔*_=~]+/g, " ").replace(/\s+/g, " ").trim())
    .filter(l => l.length >= 3);

  const parsed = {};
  DAYS.forEach(d => {
    parsed[d] = { breakfast: [], lunch: [], snacks: [], dinner: [] };
  });

  let currentDay = null;
  let currentMeal = "lunch";

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Detect day header
    const matchedDay = DAYS.find(d => lower.includes(d));
    if (matchedDay) {
      currentDay = matchedDay;
    }

    // Detect meal header
    const matchedMeal = MEAL_KEYWORDS.find(m => m.regex.test(lower));
    if (matchedMeal) {
      currentMeal = matchedMeal.key;
    }

    // Strip day/meal header words to see if dish text remains on same line
    let cleaned = line
      .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|breakfast|lunch|evening\s*snacks?|snacks?|dinner|month|menu|november|december|january|february|march|april|may|june|july|august|september|october)\b/gi, "")
      .replace(/^[-:.,/\s]+|[-:.,/\s]+$/g, "")
      .trim();

    if (currentDay && cleaned.length >= 3 && !/^\d+$/.test(cleaned)) {
      // Split comma or pipe separated items if multiple on one row
      const parts = cleaned.split(/[,|]+/).map(p => p.trim()).filter(p => p.length >= 3);
      parts.forEach(name => {
        const list = parsed[currentDay][currentMeal];
        if (!list.some(x => x.name.toLowerCase() === name.toLowerCase())) {
          list.push({
            id: `${currentDay}-${currentMeal}-${Date.now()}-${list.length}`,
            name,
            day: currentDay,
            meal: currentMeal,
          });
        }
      });
    }
  }

  // Merge with fallback so empty slots aren't wiped if OCR missed a column
  let extractedCount = 0;
  DAYS.forEach(d => {
    ["breakfast", "lunch", "snacks", "dinner"].forEach(m => {
      if (parsed[d][m].length > 0) {
        extractedCount += parsed[d][m].length;
      } else if (fallbackMenu?.[d]?.[m]) {
        parsed[d][m] = fallbackMenu[d][m];
      }
    });
  });

  return { menu: parsed, extractedCount };
}
