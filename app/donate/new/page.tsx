import { createClient } from "@/lib/supabase/server";
import { ListingForm } from "@/components/ListingForm";

export const metadata = { title: "Donate a Book" };

export default async function NewDonationPage() {
  const supabase = await createClient();
  const { data: universities } = await supabase
    .from("universities")
    .select("id, name")
    .order("name");

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Donate a Book</h1>
      <p className="mt-2 text-brand-600">
        Give a textbook away for free to another student who needs it.
      </p>
      <div className="mt-8">
        <ListingForm universities={universities ?? []} mode="donation" />
      </div>
    </div>
  );
}
