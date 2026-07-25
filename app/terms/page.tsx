export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Terms &amp; Conditions</h1>
      <p className="mt-4 rounded-md bg-brand-100 px-4 py-3 text-sm text-brand-700">
        This is a generic starter draft, not legal advice - review and customize it (ideally with a
        lawyer) before relying on it.
      </p>

      <div className="mt-6 flex flex-col gap-4 text-brand-700">
        <p>
          By using MyUniBook, you agree to use the platform only to buy, sell, or donate genuine
          textbooks and study materials between students.
        </p>
        <p>
          MyUniBook is a listing platform - we do not process payments, verify listings, or take
          part in the exchange between buyer and seller. All transactions are made directly
          between users, at their own risk.
        </p>
        <p>
          You are responsible for the accuracy of the listings you post, and for conducting
          exchanges safely and legally.
        </p>
        <p>
          We may remove listings or accounts that violate these terms, including spam, fraud, or
          content unrelated to buying, selling, or donating study materials.
        </p>
      </div>
    </div>
  );
}
