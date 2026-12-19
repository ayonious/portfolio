import InlineLink from "../../components/InlineLink";
import PageHeader from "../../components/PageHeader";
import { privacyContent } from "../../config/siteContent";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl py-8 sm:py-16">
      <PageHeader title={privacyContent.title} introduction={privacyContent.introduction} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{privacyContent.lastUpdated}</p>

      <ul className="mt-10 border-t border-slate-200 dark:border-slate-700">
        {privacyContent.sections.map((section) => (
          <li
            key={section.title}
            className="[overflow-wrap:anywhere] grid gap-2 border-b border-slate-200 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 dark:border-slate-700"
          >
            <h2 className="font-bold">
              {section.title}
            </h2>
            {section.details ? (
              <dl className="grid gap-x-4 gap-y-2 text-slate-600 sm:grid-cols-[7rem_minmax(0,1fr)] dark:text-slate-300">
                {section.details.map((detail) => (
                  <div key={detail.label} className="contents">
                    <dt className="font-semibold text-slate-800 dark:text-slate-100">{detail.label}</dt>
                    <dd className="mb-2 sm:mb-0">{detail.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="whitespace-pre-line text-slate-600 dark:text-slate-300">
                {section.description}
                {section.link && (
                  <>
                    {" "}
                    <InlineLink href={section.link.href} className="underline underline-offset-4">
                      {section.link.label}
                    </InlineLink>
                    {section.link.suffix}
                  </>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
