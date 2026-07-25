export const metadata = { title: "Safety Tips and Tricks" };

const tips = [
  "Meet in a public place on or near campus, such as a library or student center.",
  "Inspect the book before paying, and check that the edition and condition match the listing.",
  "Avoid sharing personal financial information with a buyer or seller.",
  "Prefer cash or in-person payment apps over wiring money to someone you've never met.",
  "Trust your instincts - if something feels off about a listing or a person, walk away.",
  "Report suspicious listings or users so we can look into them.",
];

export default function SafetyTipsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Safety Tips and Tricks</h1>
      <p className="mt-2 text-brand-600">
        MyUniBook connects students directly - here&apos;s how to keep your exchanges safe.
      </p>
      <ul className="mt-8 flex flex-col gap-3">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-3 text-brand-700">
            <span className="text-brand-500">•</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
