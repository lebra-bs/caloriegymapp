import { supabase } from "./supabaseClient";

export async function fetchCustomFoods(userId) {
  const { data, error } = await supabase
    .from("custom_foods")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function addCustomFood(userId, food) {
  const { data, error } = await supabase
    .from("custom_foods")
    .insert({
      user_id: userId,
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

export async function removeCustomFood(userId, id) {
  const { error } = await supabase
    .from("custom_foods")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
}
