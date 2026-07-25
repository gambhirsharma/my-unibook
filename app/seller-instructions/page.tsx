export const metadata = { title: "Seller Instructions" };

const steps = [
  {
    title: "Create your account",
    body: "Register with your email and set up your profile so buyers know who they're dealing with.",
  },
  {
    title: "Post your listing",
    body: "Click \"Sell Book\" (or \"Donate Book\" to give it away for free). Add clear photos, an accurate title, condition, and price.",
  },
  {
    title: "Respond to interested buyers",
    body: "Log in regularly to check messages and answer questions about your listing.",
  },
  {
    title: "Arrange the exchange",
    body: "Agree on a public meeting place near campus and a payment method with the buyer.",
  },
  {
    title: "Mark it sold",
    body: "Once the book changes hands, mark the listing as sold from your profile so it stops showing up in search.",
  },
];

export default function SellerInstructionsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Seller Instructions</h1>
      <ol className="mt-8 flex flex-col gap-6">
        {steps.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 font-display text-sm font-semibold text-brand-50">
              {i + 1}
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-brand-900">{step.title}</h2>
              <p className="mt-1 text-brand-700">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
