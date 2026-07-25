"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const updates: ProfileUpdate = {
    full_name: String(formData.get("full_name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    seller_type: (String(formData.get("seller_type") ?? "individual") as "individual" | "store"),
  };

  const avatar = formData.get("avatar");
  if (avatar instanceof File && avatar.size > 0) {
    const ext = avatar.name.split(".").pop() || "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, avatar, { upsert: true });
    if (!uploadError) updates.avatar_url = path;
  }

  await supabase.from("profiles").update(updates).eq("id", user.id);
  revalidatePath("/profile");
}

export async function markListingSold(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("listings").update({ status: "sold" }).eq("id", id);
  revalidatePath("/profile");
}

export async function markListingActive(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("listings").update({ status: "active" }).eq("id", id);
  revalidatePath("/profile");
}

export async function deleteListing(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("listings").delete().eq("id", id);
  revalidatePath("/profile");
}
