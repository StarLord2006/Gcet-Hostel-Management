import { DAYS } from "../data/menuData.js";

function cleanDishName(str) {
  return str
    .replace(/[|•✓✔*_=~[\]{}]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[-:.,/\s]+|[-:.,/\s]+$/g, "")
    .trim();
}

export function parseMenuOcr(ocrData, fallbackMenu) {
  const words =
    ocrData?.words?.length
      ? ocrData.words
      : ocrData?.blocks?.flatMap(b =>
          b.paragraphs?.flatMap(p => p.lines?.flatMap(l => l.words || []) || []) || []
        ) || [];
  const rawText = ocrData?.text || "";

  const parsed = {};
  DAYS.forEach(d => {
    parsed[d] = { breakfast: [], lunch: [], snacks: [], dinner: [] };
  });

  // 1. Find meal column X-positions from header words (fuzzy)
  const mealAnchors = [];
  const findCol = (regex, key) => {
    const match = words.find(w => regex.test(w.text) && w.bbox);
    if (match) mealAnchors.push({ key, x: (match.bbox.x0 + match.bbox.x1) / 2, y: match.bbox.y1 });
  };
  findCol(/break\s*fast|br[ea]k/i, "breakfast");
  findCol(/lunch|lunc/i, "lunch");
  findCol(/snack|even[il]ng/i, "snacks");
  findCol(/dinn?er|din[ea]r/i, "dinner");
  mealAnchors.sort((a, b) => a.x - b.x);

  // 2. Find day row Y-positions (fuzzy prefix match)
  const dayAnchors = [];
  const DAY_PREFIX = {
    monday: /^mon/i,
    tuesday: /^tue/i,
    wednesday: /^wed/i,
    thursday: /^thu/i,
    friday: /^fri/i,
    saturday: /^sat/i,
    sunday: /^sun/i,
  };
  DAYS.forEach(day => {
    const match = words.find(w => DAY_PREFIX[day].test(w.text.replace(/[^a-z]/gi, "")) && w.bbox);
    if (match) {
      dayAnchors.push({ day, y: (match.bbox.y0 + match.bbox.y1) / 2, xEnd: match.bbox.x1 });
    }
  });
  dayAnchors.sort((a, b) => a.y - b.y);

  let extractedCount = 0;

  // If we detected at least 2 meal columns and 2 day rows, use 2D grid cell extraction!
  if (mealAnchors.length >= 2 && dayAnchors.length >= 2) {
    const headerBottomY = Math.max(...mealAnchors.map(m => m.y));
    const dayColMaxX = Math.max(...dayAnchors.map(d => d.xEnd));

    // Compute X boundaries between meal columns
    const colBounds = mealAnchors.map((col, idx) => {
      const prevX = idx === 0 ? dayColMaxX : (mealAnchors[idx - 1].x + col.x) / 2;
      const nextX = idx === mealAnchors.length - 1 ? Infinity : (col.x + mealAnchors[idx + 1].x) / 2;
      return { key: col.key, minX: prevX, maxX: nextX };
    });

    // Compute Y boundaries for each day row
    const avgRowHeight =
      dayAnchors.length > 1
        ? (dayAnchors[dayAnchors.length - 1].y - dayAnchors[0].y) / (dayAnchors.length - 1)
        : 120;

    const rowBounds = dayAnchors.map((row, idx) => {
      const minY = idx === 0 ? Math.max(headerBottomY, row.y - avgRowHeight * 0.55) : (dayAnchors[idx - 1].y + row.y) / 2;
      const maxY = idx === dayAnchors.length - 1 ? row.y + avgRowHeight * 0.6 : (row.y + dayAnchors[idx + 1].y) / 2;
      return { day: row.day, minY, maxY };
    });

    // Group words into (day, meal) cells, then cluster by Y-line inside each cell
    rowBounds.forEach(rb => {
      colBounds.forEach(cb => {
        const cellWords = words.filter(w => {
          if (!w.bbox) return false;
          const cx = (w.bbox.x0 + w.bbox.x1) / 2;
          const cy = (w.bbox.y0 + w.bbox.y1) / 2;
          return cx >= cb.minX && cx < cb.maxX && cy >= rb.minY && cy < rb.maxY;
        });

        // Sort top-to-bottom, then left-to-right
        cellWords.sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0);

        const lines = [];
        cellWords.forEach(w => {
          const cy = (w.bbox.y0 + w.bbox.y1) / 2;
          const h = Math.max(10, w.bbox.y1 - w.bbox.y0);
          const last = lines[lines.length - 1];
          if (last && Math.abs(last.cy - cy) < h * 0.65) {
            last.words.push(w);
          } else {
            lines.push({ cy, words: [w] });
          }
        });

        lines.forEach(line => {
          line.words.sort((a, b) => a.bbox.x0 - b.bbox.x0);
          const dishName = cleanDishName(line.words.map(w => w.text).join(" "));
          if (
            dishName.length >= 2 &&
            !/^(breakfast|lunch|evening|snacks?|dinner|verified|food|commity|dean|galgotias|sodexo)$/i.test(dishName)
          ) {
            parsed[rb.day][cb.key].push({
              id: `${rb.day}-${cb.key}-${Date.now()}-${parsed[rb.day][cb.key].length}`,
              name: dishName,
              day: rb.day,
              meal: cb.key,
            });
            extractedCount++;
          }
        });
      });
    });
  } else {
    // Fallback text-based parser
    let currentDay = null;
    let currentMeal = "lunch";
    rawText.split(/\r?\n/).forEach(line => {
      const lower = line.toLowerCase();
      const md = DAYS.find(d => lower.includes(d));
      if (md) currentDay = md;
      if (/breakfast/i.test(lower)) currentMeal = "breakfast";
      else if (/lunch/i.test(lower)) currentMeal = "lunch";
      else if (/snacks?/i.test(lower)) currentMeal = "snacks";
      else if (/dinner/i.test(lower)) currentMeal = "dinner";

      const cleaned = cleanDishName(
        line.replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|breakfast|lunch|evening\s*snacks?|snacks?|dinner)\b/gi, "")
      );
      if (currentDay && cleaned.length >= 3) {
        parsed[currentDay][currentMeal].push({
          id: `${currentDay}-${currentMeal}-${Date.now()}-${parsed[currentDay][currentMeal].length}`,
          name: cleaned,
          day: currentDay,
          meal: currentMeal,
        });
        extractedCount++;
      }
    });
  }

  // Keep fallback for any cell that wasn't detected
  DAYS.forEach(d => {
    ["breakfast", "lunch", "snacks", "dinner"].forEach(m => {
      if (parsed[d][m].length === 0 && fallbackMenu?.[d]?.[m]) {
        parsed[d][m] = fallbackMenu[d][m];
      }
    });
  });

  return { menu: parsed, extractedCount };
}
