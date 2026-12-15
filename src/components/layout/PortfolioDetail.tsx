import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { origin } from "@/lib/portfolioSeo";

const pages = {
  about: { type: "ProfilePage", label: "About" },
  skills: { type: "WebPage", label: "Skills" },
  contact: { type: "ContactPage", label: "Contact" },
};

export default function PortfolioDetail({ page, title, children }: {
  page: keyof typeof pages;
  title: string;
  children: React.ReactNode;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": pages[page].type,
    url: origin + "/" + page,
    name: title,
    isPartOf: { "@id": origin + "/#website" },
    mainEntity: { "@id": origin + "/#person" },
  };
  return (
    <main className="mx-auto w-full max-w-5xl px-6 pb-20 pt-32 md:px-12 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
        <Link className="hover:text-foreground" href="/">Portfolio</Link>
        <span aria-hidden="true">/</span>
        <span className="text-indigo-700 dark:text-indigo-300">{pages[page].label}</span>
      </div>
      <h1 className="mb-10 mt-5 text-4xl font-semibold tracking-tighter sm:text-6xl">{title}</h1>
      {children}
      <nav aria-label="Explore portfolio" className="mt-12 flex flex-wrap gap-3 border-t border-[var(--border)] pt-7">
        {Object.entries({ ...pages, resume: { label: "Resume" } }).map(([id, { label }]) =>
          id !== page && (
            <Link key={id} href={"/" + id}
              className="flex items-center gap-3 rounded-lg bg-surface px-5 py-3 text-sm font-medium transition-colors hover:bg-indigo-600 hover:text-white">
              {label} <ArrowUpRight size={16} />
            </Link>
          )
        )}
      </nav>
    </main>
  );
}
