import { notFound } from "next/navigation";
import { Metadata } from "next";
import { googleSpecializations } from "@/components/sections/about/data";
import Link from "next/link";
import CertificateViewer from "@/components/sections/about/CertificateViewer";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return googleSpecializations.map((cert) => ({
    slug: cert.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cert = googleSpecializations.find((c) => c.slug === slug);

  if (!cert) {
    return { title: "Certificate Not Found" };
  }

  const url = `https://www.webjothishanalyst.site/certificates/${cert.slug}`;

  return {
    title: `${cert.title} | Jothish Gandham`,
    description: cert.shortDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: cert.title,
      description: cert.shortDescription,
      type: "article",
      url,
      images: cert.professionalCertificate.image ? [{ url: cert.professionalCertificate.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: cert.title,
      description: cert.shortDescription,
      images: cert.professionalCertificate.image ? [cert.professionalCertificate.image] : undefined,
    },
  };
}

export default async function CertificatePage({ params }: Props) {
  const { slug } = await params;
  const cert = googleSpecializations.find((c) => c.slug === slug);

  if (!cert) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalCredential",
    name: cert.title,
    description: cert.shortDescription,
    credentialCategory: "Professional Certificate",
    recognizedBy: {
      "@type": "Organization",
      name: cert.provider,
    },
    url: cert.professionalCertificate.credentialUrl || `https://www.webjothishanalyst.site/certificates/${cert.slug}`,
    image: cert.professionalCertificate.image ? `https://www.webjothishanalyst.site${cert.professionalCertificate.image}` : undefined,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.webjothishanalyst.site/"
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Certificates",
        item: "https://www.webjothishanalyst.site/#credentials"
      },
      {
        "@type": "ListItem",
        position: 3,
        name: cert.title,
        item: `https://www.webjothishanalyst.site/certificates/${cert.slug}`
      }
    ]
  };

  return (
    <main className="max-w-7xl mx-auto pt-28 pb-20 px-3 sm:px-8 flex-1 w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      
      <Link href="/#credentials" className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground my-5">
        &larr; All certificates
      </Link>
      <CertificateViewer cert={cert} />
    </main>
  );
}
