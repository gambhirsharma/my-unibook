export const metadata = { title: "FAQs" };

const faqs = [
  {
    q: "How do I sell a book?",
    a: "Create an account, then click \"Sell Book\". Add a title, description, price, condition, and photos, and your listing goes live immediately.",
  },
  {
    q: "How do I buy a book?",
    a: "Browse or search listings, open one you like, and log in to view the seller's phone number or contact them to arrange payment and pickup.",
  },
  {
    q: "Is there a fee to sell?",
    a: "No. MyUniBook is free to use for both buyers and sellers.",
  },
  {
    q: "How do I donate a book instead of selling it?",
    a: "Use the \"Donate Book\" option instead of \"Sell Book\" - it posts the same kind of listing but marks it as free.",
  },
  {
    q: "How do I mark a listing as sold?",
    a: "Go to your Profile page, find the listing under \"My Listings\", and click \"Mark Sold\".",
  },
];

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Frequently Asked Questions</h1>
      <div className="mt-8 flex flex-col gap-6">
        {faqs.map((faq) => (
          <div key={faq.q}>
            <h2 className="font-display text-lg font-semibold text-brand-900">{faq.q}</h2>
            <p className="mt-1 text-brand-700">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
