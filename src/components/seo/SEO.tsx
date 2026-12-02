import Head from "next/head";
import { useRouter } from "next/router";
import { absoluteImage, canonicalUrl, DEFAULT_OG_IMAGE, safeJsonLd } from "../../lib/site";

interface SEOProps {
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  url?: string;
  type?: string;
  noindex?: boolean;
  structuredData?: unknown;
}

export default function SEO({
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  url,
  type = "website",
  noindex = false,
  structuredData,
}: SEOProps) {
  const router = useRouter();
  const canonical = canonicalUrl(url || router.asPath || "/");
  const ogImage = absoluteImage(image);
  const brandedImage = image === DEFAULT_OG_IMAGE;
  const alt = imageAlt || (brandedImage ? "ByteProwler V3 wordmark and blue Three-Plate Register artwork" : `${title} preview`);
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" ? "noindex, nofollow" : noindex ? "noindex, follow" : "index, follow"} />
      {!noindex && <link rel="canonical" href={canonical} />}

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={alt} />
      {brandedImage && <meta property="og:image:width" content="1200" />}
      {brandedImage && <meta property="og:image:height" content="630" />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={alt} />
      <link rel="icon" href="/favicon.ico" />
      {structuredData ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} /> : null}

    </Head>
  );
}
