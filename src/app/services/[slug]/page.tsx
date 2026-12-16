import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ServiceContent, ServiceHeader } from "@/components/ServicePage";
import { Contact } from "@/components/sections/Contact";
import { services, site } from "@/content/site";
import { en } from "@/i18n/dictionaries/en";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

// Metadata stays in the default language: the server never knows the visitor's.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  const copy = en.services.items[s.slug];
  return {
    title: `${copy.title} — ${site.name}`,
    description: copy.summary,
    alternates: { canonical: `/services/${s.slug}` },
  };
}

// The header and footer are the same on every service, so they form the shared
// shell; only the body reads the slug, inside Suspense (instant navigations).
export default function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <ServiceHeader />
      <Suspense fallback={<main id="main" className="min-h-svh bg-paper" />}>
        <ServiceBody params={params} />
      </Suspense>
      <Contact />
    </>
  );
}

async function ServiceBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  return <ServiceContent slug={s.slug} />;
}
