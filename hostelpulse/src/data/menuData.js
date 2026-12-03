export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export const DAY_LABELS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export function getTodayKey() {
  const dayIndex = new Date().getDay(); // 0 = Sunday, 1 = Monday...
  const map = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  return map[dayIndex];
}

export function getCurrentMealKey() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return "breakfast";
  if (hour >= 11 && hour < 16) return "lunch";
  if (hour >= 16 && hour < 19) return "snacks";
  return "dinner";
}

const makeDishes = (day, meal, items) =>
  items.map((name, idx) => ({
    id: `${day}-${meal}-${idx}`,
    name,
    day,
    meal,
  }));

export const WEEKLY_MENU = {
  monday: {
    breakfast: makeDishes("monday", "breakfast", ["Kandha Poha", "Green Chutney", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("monday", "lunch", ["Rajma Masala", "Aloo Gobhi Mattar", "Butter Roti", "Steamed Rice", "Green Salad / Pickle", "Mint Raita"]),
    snacks: makeDishes("monday", "snacks", ["Peri Peri Sandwich", "Tomato Ketchup", "Tea"]),
    dinner: makeDishes("monday", "dinner", ["Dal Tadka", "Veg Kofta Curry", "Butter Roti", "Steamed Rice", "Green Salad / Pickle"]),
  },
  tuesday: {
    breakfast: makeDishes("tuesday", "breakfast", ["Vada", "Sambhar", "Tea", "Banana"]),
    lunch: makeDishes("tuesday", "lunch", ["Dal Dhaba", "Sarson Ka Saag", "Butter Roti", "Steamed Rice", "Lacha Pyazz", "Pickle"]),
    snacks: makeDishes("tuesday", "snacks", ["Dabeli", "Sauth Chutney", "Tea"]),
    dinner: makeDishes("tuesday", "dinner", ["Dal Makhani", "Kadhai Soya", "Butter Roti", "Steamed Rice", "Green Salad / Pickle", "Rice Kheer (150gm)"]),
  },
  wednesday: {
    breakfast: makeDishes("wednesday", "breakfast", ["Aloo Sandwich", "Tomato Ketchup", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("wednesday", "lunch", ["Amritsari Channa Masala", "Aloo Tomato Rasa", "Steamed Rice", "Bedami Poori", "Laccha Onion / Pickle"]),
    snacks: makeDishes("wednesday", "snacks", ["Bhelpoori", "Green and Tamarind Chutney", "Tea"]),
    dinner: makeDishes("wednesday", "dinner", ["Dal Lasooni", "Paneer", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
  },
  thursday: {
    breakfast: makeDishes("thursday", "breakfast", ["Methi Paratha", "Bhaji", "Tea", "Watermelon (150gm)"]),
    lunch: makeDishes("thursday", "lunch", ["Kadhi Pakoda", "Jeera Aloo", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
    snacks: makeDishes("thursday", "snacks", ["Pao", "Bhaji", "Tea"]),
    dinner: makeDishes("thursday", "dinner", ["Rajma", "Arbi Masala", "Steamed Rice", "Butter Roti", "Green Salad / Pickle", "Besan Barfi (02pcs)"]),
  },
  friday: {
    breakfast: makeDishes("friday", "breakfast", ["Veg Vermicilly", "Green Chutney", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("friday", "lunch", ["Dal Makhani", "Palak Kofta Curry", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
    snacks: makeDishes("friday", "snacks", ["Masala Idly", "Tomato Peanut Chutney", "Tea"]),
    dinner: makeDishes("friday", "dinner", ["Arhar Dal Tadka", "Aloo Bhujji", "Steamed Rice", "Butter Roti", "Fresh Green Salad / Pickle"]),
  },
  saturday: {
    breakfast: makeDishes("saturday", "breakfast", ["Poori", "Bhaji", "Tea", "Papaya (150gm)"]),
    lunch: makeDishes("saturday", "lunch", ["Soy Dum Biryani", "Mirch Mutter Ka Salan", "Boondi Raita", "Lacha Pyaaz", "Pickle", "Green Chutney"]),
    snacks: makeDishes("saturday", "snacks", ["Kachori", "Bhaji", "Tea"]),
    dinner: makeDishes("saturday", "dinner", ["Chana Masala", "Lauki Chana", "Butter Roti", "Steamed Rice", "Green Salad / Pickle"]),
  },
  sunday: {
    breakfast: makeDishes("sunday", "breakfast", ["Aloo Pyaz Parantha", "Curd (100gm)", "Pickle", "Tea"]),
    lunch: makeDishes("sunday", "lunch", ["Green Dal", "Matar Paneer", "Butter Roti", "Steamed Rice", "Garden Green Salad", "Pickle"]),
    snacks: makeDishes("sunday", "snacks", ["Penne Mix Sauce", "Tomato Ketchup", "Tea"]),
    dinner: makeDishes("sunday", "dinner", ["Mix Dal Tadka", "Aloo Mattar", "Steamed Rice", "Butter Roti", "Green Salad / Pickle", "Gulab Jamun"]),
  },
};

export const ALL_DISHES = Object.values(WEEKLY_MENU).flatMap(dayObj =>
  Object.values(dayObj).flat()
);
