import BrandText from "../../components/BrandText";
import PageHeader from "../../components/PageHeader";
import {
  aiCapabilities,
  aiFrameworks,
  aiToolGroups,
  aiWork,
} from "../../config/ai";
import { pageContent } from "../../config/siteContent";
import { certifications } from "../../config/certifications";
import CertificationItem from "../../components/certifications/CertificationItem";

export default function AiPage() {
  return (
    <div className="max-w-4xl py-8 sm:py-16">
      <PageHeader
        title={pageContent.ai.title}
        introduction={pageContent.ai.introduction}
      />

      <section className="mt-12">
        <h2 className="text-2xl font-bold">{pageContent.ai.workTitle}</h2>
        <div className="mt-6 space-y-4">
          {aiWork.map((project) => (
            <article
              key={project.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <h3 className="text-xl font-bold">{project.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {project.description}
              </p>
              <p className="mt-3 text-sm font-semibold text-[var(--accent)]">
                {project.scale}
              </p>
            </article>
          ))}
        </div>
      </section>

      {aiToolGroups.map((group) => (
        <section key={group.title} className="mt-14">
          <h2 className="text-2xl font-bold">{group.title}</h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {group.items.map((tool) => (
              <div
                key={tool.name}
                className="border-b border-slate-200 p-5 last:border-b-0 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-6 dark:border-slate-700"
              >
                <h3 className="font-bold">
                  <BrandText text={tool.name} />
                </h3>
                <p className="mt-1 text-slate-600 sm:mt-0 dark:text-slate-300">
                  {tool.use}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-14">
        <h2 className="text-2xl font-bold">
          {pageContent.ai.frameworksTitle}
        </h2>
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {aiFrameworks.map((tool) => (
            <div
              key={tool.name}
              className="border-b border-slate-200 p-5 last:border-b-0 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-6 dark:border-slate-700"
            >
              <h3 className="font-bold">
                <BrandText text={tool.name} />
              </h3>
              <p className="mt-1 text-slate-600 sm:mt-0 dark:text-slate-300">
                {tool.use}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">
          {pageContent.ai.capabilitiesTitle}
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {aiCapabilities.map((capability) => (
            <li
              key={capability}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {capability}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-label={pageContent.ai.learningTitle}>
        <h2 className="mb-4 text-2xl font-bold">
          {pageContent.ai.learningTitle}
        </h2>
        <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-700 dark:border-slate-700">
          {pageContent.certifications.sections
            .filter(
              (section) =>
                section.category === "course" ||
                section.category === "certification",
            )
            .flatMap((section) =>
              certifications
                .filter(
                  (item) =>
                    item.category === section.category &&
                    item.tags?.includes("AI"),
                )
                .map((item) => (
                  <li key={item.name}>
                    <CertificationItem
                      certification={item}
                      dateLabel={section.dateLabel}
                    />
                  </li>
                )),
            )}
        </ul>
      </section>
    </div>
  );
}
