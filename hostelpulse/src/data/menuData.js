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
    breakfast: makeDishes("monday", "breakfast", ["Idli", "Sambhar", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("monday", "lunch", ["Rajma Masala", "Aloo Gobhi", "Steamed Rice", "Butter Roti", "Green Salad", "Mint Raita"]),
    snacks: makeDishes("monday", "snacks", ["Stuffed Kulcha", "Green Chutney", "Tea"]),
    dinner: makeDishes("monday", "dinner", ["Red Masoor Dal", "Lauki Chana", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
  },
  tuesday: {
    breakfast: makeDishes("tuesday", "breakfast", ["Ajwaini Paratha", "Aloo Bhaji", "Tea", "Banana"]),
    lunch: makeDishes("tuesday", "lunch", ["Kadhi Pakora", "Methi Aloo", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
    snacks: makeDishes("tuesday", "snacks", ["Veg Poha", "Green Chutney", "Tea"]),
    dinner: makeDishes("tuesday", "dinner", ["Toor / Arhar Dal Tadka", "Mix Vegetables", "Steamed Rice", "Butter Roti", "Green Salad / Pickle", "Besan Barfi (02pcs)"]),
  },
  wednesday: {
    breakfast: makeDishes("wednesday", "breakfast", ["Veg Vermicilly", "Green Chutney", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("wednesday", "lunch", ["Dal Makhani", "Soya Chaap Masala", "Steamed Rice", "Butter Roti", "Laccha Onion / Pickle"]),
    snacks: makeDishes("wednesday", "snacks", ["Mint Chutney Sandwich", "Green Chutney", "Tea"]),
    dinner: makeDishes("wednesday", "dinner", ["Green Moong Dal", "Paneer Lababdar", "Steamed Rice", "Butter Roti", "Garden Green Salad / Pickle"]),
  },
  thursday: {
    breakfast: makeDishes("thursday", "breakfast", ["Kulcha", "Mattar", "Tea", "Watermelon (150gm)"]),
    lunch: makeDishes("thursday", "lunch", ["Pindi Chole", "Pumpkin Khatta Meetha", "Steamed Rice", "Bedami Poori", "Green Salad / Pickle"]),
    snacks: makeDishes("thursday", "snacks", ["Bhel Puri", "Green and Saunth Chutney", "Tea"]),
    dinner: makeDishes("thursday", "dinner", ["Dal Dhabha", "Aloo Bhuji", "Steamed Rice", "Butter Roti", "Green Salad / Pickle", "Sevai Kheer"]),
  },
  friday: {
    breakfast: makeDishes("friday", "breakfast", ["Vegetable Daliya", "Tomato Peanut Chutney", "Tea", "Milk (200ml)"]),
    lunch: makeDishes("friday", "lunch", ["Dal Arhar", "Loki Kofta", "Jeera Rice", "Butter Roti", "Green Salad / Pickle"]),
    snacks: makeDishes("friday", "snacks", ["Pao", "Bhaji", "Tea"]),
    dinner: makeDishes("friday", "dinner", ["Dal Makhni", "Baigan Bharta", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
  },
  saturday: {
    breakfast: makeDishes("saturday", "breakfast", ["Poori", "Aloo Sabji", "Tea", "Papaya (150gm)"]),
    lunch: makeDishes("saturday", "lunch", ["Veg Soy Dum Biryani", "Baigan Mirchi Ka Salan", "Boondi Raita", "Green Chutney", "Lacha Pyaaz / Pickle"]),
    snacks: makeDishes("saturday", "snacks", ["Aloo Bonda (02 Pcs)", "Green Chutney", "Tea"]),
    dinner: makeDishes("saturday", "dinner", ["Black Channa Masala", "Palak Corn", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
  },
  sunday: {
    breakfast: makeDishes("sunday", "breakfast", ["Aloo Pyaz Paratha", "Curd (100gm)", "Pickle", "Tea"]),
    lunch: makeDishes("sunday", "lunch", ["Dal Lobiya Masala", "Paneer Makhni", "Steamed Rice", "Butter Roti", "Green Salad / Pickle"]),
    snacks: makeDishes("sunday", "snacks", ["Corn Fried Rice", "Manchurian Sauce", "Tea"]),
    dinner: makeDishes("sunday", "dinner", ["Dal Arhar", "Aloo Mattar", "Steamed Rice", "Butter Roti", "Green Salad / Pickle", "Gulab Jamun"]),
  },
};

export const ALL_DISHES = Object.values(WEEKLY_MENU).flatMap(dayObj =>
  Object.values(dayObj).flat()
);
