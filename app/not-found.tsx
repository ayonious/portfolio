import InlineLink from "../components/InlineLink";
import PageHeader from "../components/PageHeader";
import { pageContent } from "../config/siteContent";

export default function NotFoundPage() {
  const { title, introduction, homeLabel } = pageContent.notFound;

  return (
    <div className="max-w-4xl py-8 sm:py-16">
      <PageHeader title={title} introduction={introduction}>
        <InlineLink href="/" className="mt-6 underline underline-offset-4">{homeLabel}</InlineLink>
      </PageHeader>
    </div>
  );
}
