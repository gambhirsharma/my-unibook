import { createClient } from "@/lib/supabase/server";
import { ListingForm } from "@/components/ListingForm";

export const metadata = { title: "Sell a Book" };

export default async function NewListingPage() {
  const supabase = await createClient();
  const { data: universities } = await supabase
    .from("universities")
    .select("id, name")
    .order("name");

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Sell a Book</h1>
      <p className="mt-2 text-brand-600">List a textbook for other students to buy.</p>
      <div className="mt-8">
        <ListingForm universities={universities ?? []} mode="sale" />
      </div>
    </div>
  );
}
