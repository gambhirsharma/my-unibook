export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">About MyUniBook</h1>
      <div className="mt-6 flex flex-col gap-4 text-brand-700">
        <p>
          MyUniBook is a marketplace built for university students to buy, sell, and donate
          textbooks and lecture notes with others at their own university.
        </p>
        <p>
          Textbooks are expensive and often only used for a single semester. MyUniBook helps
          students save money and reduce paper waste by giving used books a second life, instead
          of letting them sit on a shelf or end up in the trash.
        </p>
        <p>
          Sellers post a listing with photos, price, and condition. Buyers browse by university,
          message the seller, and arrange the exchange directly - no shipping, no middleman.
        </p>
      </div>
    </div>
  );
}
