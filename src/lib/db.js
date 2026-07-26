import { supabase } from "./supabaseClient";

const VALID_KEYS = ["food-log", "workout-log", "bodyweight-log", "goals", "routines"];

export async function fetchUserData(userId) {
  const { data, error } = await supabase
    .from("user_data")
    .select("data_key, data")
    .eq("user_id", userId);

  if (error) throw error;

  const result = {};
  for (const row of data || []) {
    result[row.data_key] = row.data;
  }
  return result;
}

export async function saveUserData(userId, key, value) {
  if (!VALID_KEYS.includes(key)) throw new Error(`Invalid data key: ${key}`);

  const { error } = await supabase
    .from("user_data")
    .upsert(
      { user_id: userId, data_key: key, data: value, updated_at: new Date().toISOString() },
      { onConflict: "user_id,data_key" }
    );

  if (error) throw error;
}
