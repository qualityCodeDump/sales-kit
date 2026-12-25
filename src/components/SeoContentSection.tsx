import { Link } from 'react-router-dom';
import type { FaqItem } from '../seo/types';
import { getToolBySlug, type ToolEntry } from '../tools/registry';

interface SeoContentSectionProps {
  aboutHeading: string;
  about?: string;
  howToUse?: string[];
  faqs?: FaqItem[];
  relatedSlugs?: string[];
}

export function SeoContentSection({
  aboutHeading,
  about,
  howToUse,
  faqs,
  relatedSlugs = [],
}: SeoContentSectionProps) {
  const relatedTools = relatedSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((item): item is ToolEntry => item !== undefined);

  if (!about && (!howToUse || howToUse.length === 0) && (!faqs || faqs.length === 0) && relatedTools.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 pt-2">
      {about && (
        <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">{aboutHeading}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{about}</p>
        </section>
      )}

      {howToUse && howToUse.length > 0 && (
        <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">How to use</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
            {howToUse.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {faqs && faqs.length > 0 && (
        <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">Frequently asked questions</h2>
          <div className="mt-3 divide-y divide-slate-200">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-semibold text-slate-900">{faq.question}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {relatedTools.length > 0 && (
        <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">Related tools</h2>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {relatedTools.map((tool) => (
              <li key={tool.slug}>
                <Link
                  to={`/tool/${tool.slug}`}
                  className="inline-flex min-h-10 items-center rounded-full border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm font-medium text-slate-900 transition-transform duration-150 hover:bg-slate-50 active:scale-95"
                >
                  {tool.name}
                  {!tool.isBuilt && (
                    <span className="ml-1.5 text-xs font-normal text-slate-500">(soon)</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
