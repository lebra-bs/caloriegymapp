const BASE = "/api/usda/fdc/v1";
const API_KEY = import.meta.env.VITE_USDA_API_KEY;

const NUTRIENT_IDS = {
  calories: 1008,
  protein: 1003,
  carbs: 1005,
  fat: 1004,
};

let lastSearchTime = 0;
const MIN_SEARCH_INTERVAL = 500;

export async function searchFoods(query) {
  if (!query.trim()) return [];

  const now = Date.now();
  const wait = MIN_SEARCH_INTERVAL - (now - lastSearchTime);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));

  const url = `${BASE}/foods/search?api_key=${API_KEY}&query=${encodeURIComponent(query)}&pageSize=15&dataType=Foundation,SR%20Legacy`;

  lastSearchTime = Date.now();

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);

  const data = await res.json();
  if (!data.foods) return [];

  return data.foods.map(normalizeProduct);
}

export async function getProductById(fdcId) {
  const url = `${BASE}/food/${fdcId}?api_key=${API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Lookup failed: ${res.status}`);

  const data = await res.json();
  return normalizeProduct(data);
}

function getNutrient(foodNutrients, id) {
  const match = foodNutrients?.find((n) => n.nutrientId === id || n.nutrientNumber === String(id));
  if (!match) return 0;
  return Math.round((match.value || match.amount || 0) * 10) / 10;
}

function normalizeProduct(food) {
  const per100g = {
    calories: Math.round(getNutrient(food.foodNutrients, NUTRIENT_IDS.calories)),
    protein: getNutrient(food.foodNutrients, NUTRIENT_IDS.protein),
    carbs: getNutrient(food.foodNutrients, NUTRIENT_IDS.carbs),
    fat: getNutrient(food.foodNutrients, NUTRIENT_IDS.fat),
  };

  return {
    fdcId: food.fdcId,
    name: food.description || food.foodName || "Unknown",
    brand: food.brandOwner || food.dataType || "",
    dataType: food.dataType || "",
    servingSize: food.servingSize ? `${food.servingSize}${food.servingSizeUnit || "g"}` : "100g",
    per100g,
    perServing: null,
  };
}

export async function lookupBarcode(barcode) {
  const url = `/api/off/api/v2/product/${barcode}?fields=code,product_name,brands,nutriments,serving_size,quantity`;

  const res = await fetch(url, {
    headers: { Authorization: "Basic " + btoa("off:off") },
  });

  if (!res.ok) throw new Error(`Lookup failed: ${res.status}`);

  const data = await res.json();
  if (data.status !== 1) return null;

  const product = data.product;
  const n = product.nutriments || {};

  return {
    fdcId: product.code,
    name: product.product_name || "Unknown",
    brand: product.brands || "",
    dataType: "Open Food Facts",
    servingSize: product.serving_size || product.quantity || "100g",
    per100g: {
      calories: Math.round(n["energy-kcal_100g"] || 0),
      protein: Math.round((n.proteins_100g || 0) * 10) / 10,
      carbs: Math.round((n.carbohydrates_100g || 0) * 10) / 10,
      fat: Math.round((n.fat_100g || 0) * 10) / 10,
    },
    perServing: n["energy-kcal_serving"]
      ? {
          calories: Math.round(n["energy-kcal_serving"] || 0),
          protein: Math.round((n.proteins_serving || 0) * 10) / 10,
          carbs: Math.round((n.carbohydrates_serving || 0) * 10) / 10,
          fat: Math.round((n.fat_serving || 0) * 10) / 10,
        }
      : null,
  };
}
