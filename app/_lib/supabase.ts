import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface OrderItem {
  name: string;
  price: number | null;
  quantity: number;
  category: string;
}

export interface Order {
  id: string;
  table_number: number;
  items: OrderItem[];
  note: string | null;
  status: "pending" | "done";
  created_at: string;
  customer_name?: string | null;
  customer_phone?: string | null;
}

// Fetch unavailable item IDs from menu_status table
export async function getUnavailableItems(): Promise<Set<string>> {
  const { data } = await supabase.from("menu_status").select("id").eq("available", false);
  return new Set((data || []).map((r: { id: string }) => r.id));
}
