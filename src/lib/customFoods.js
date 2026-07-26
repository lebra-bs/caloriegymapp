import { supabase } from "./supabaseClient";

export async function fetchCustomFoods() {
  const { data, error } = await supabase
    .from("custom_foods")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function addCustomFood(food) {
  const { data, error } = await supabase
    .from("custom_foods")
    .insert({
      name: food.name,
      calories: food.per100g.calories,
      protein: food.per100g.protein,
      carbs: food.per100g.carbs,
      fat: food.per100g.fat,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeCustomFood(id) {
  const { error } = await supabase
    .from("custom_foods")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
