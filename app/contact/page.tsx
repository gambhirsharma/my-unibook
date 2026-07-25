import { submitContactMessage } from "./actions";

export const metadata = { title: "Contact Us" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Contact Us</h1>
      <p className="mt-2 text-brand-600">
        Questions, feedback, or a problem with a listing? Send us a message.
      </p>

      {sent && (
        <p className="mt-6 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
          Thanks for reaching out - we&apos;ll get back to you soon.
        </p>
      )}
      {error && (
        <p className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <form action={submitContactMessage} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Name</span>
          <input
            type="text"
            name="name"
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Email</span>
          <input
            type="email"
            name="email"
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Message</span>
          <textarea
            name="message"
            rows={5}
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="mt-2 rounded-full bg-brand-700 px-4 py-2 font-medium text-brand-50 hover:bg-brand-800"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}
