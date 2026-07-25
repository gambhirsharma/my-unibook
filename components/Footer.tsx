import Link from "next/link";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/profile", label: "Profile" },
  { href: "/safety-tips", label: "Safety Tips and Tricks" },
];

const productLinks = [
  { href: "/listings", label: "Browse Books" },
  { href: "/listings/new", label: "Sell a Book" },
  { href: "/donate/new", label: "Donate a Book" },
  { href: "/seller-instructions", label: "Seller Instructions" },
];

const policyLinks = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/disclaimer-policy", label: "Disclaimer Policy" },
  { href: "/faqs", label: "FAQ's" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-200 bg-brand-50">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="font-display text-xl font-semibold text-brand-800">
            MyUniBook
          </Link>
          <p className="mt-3 text-sm text-brand-700">
            Embark on a literary journey with our curated collection of books, where
            every page holds a world of adventure, knowledge, and imagination.
          </p>
        </div>

        <FooterColumn title="Quick Links" links={quickLinks} />
        <FooterColumn title="Products" links={productLinks} />
        <FooterColumn title="Policy" links={policyLinks} />
      </div>

      <div className="border-t border-brand-200 px-6 py-4 text-center text-sm text-brand-600">
        © {new Date().getFullYear()} MyUniBook. All Rights Reserved.
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-brand-800">
        {title}
      </h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-brand-700 hover:text-brand-900">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
