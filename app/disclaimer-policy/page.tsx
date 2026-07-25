export const metadata = { title: "Disclaimer Policy" };

export default function DisclaimerPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Disclaimer Policy</h1>
      <p className="mt-4 rounded-md bg-brand-100 px-4 py-3 text-sm text-brand-700">
        This is a generic starter draft, not legal advice - review and customize it (ideally with a
        lawyer) before relying on it.
      </p>

      <div className="mt-6 flex flex-col gap-4 text-brand-700">
        <p>
          MyUniBook only hosts listings created by users. We do not own, inspect, or guarantee the
          condition, authenticity, or availability of any book, note, or item listed.
        </p>
        <p>
          Any transaction, meeting, or communication between a buyer and a seller happens directly
          between them. MyUniBook is not a party to these transactions and is not liable for any
          loss, damage, or dispute arising from them.
        </p>
        <p>
          Use MyUniBook&apos;s safety tips when meeting other users, and report any listing or account
          you believe is fraudulent or unsafe.
        </p>
      </div>
    </div>
  );
}
