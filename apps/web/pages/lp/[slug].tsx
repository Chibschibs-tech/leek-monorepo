import Head from "next/head";
import { GetServerSideProps } from "next";
import { HeroSection, CategorySliderSection, ProductGridSection, ImageSection, RichTextSection } from "../../components/sections";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

type Block = { id: string; type: string; props: any };

type PageProps = {
  page: {
    slug: string;
    title: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    blocks: Block[];
  } | null;
};

export default function LandingPage({ page }: PageProps) {
  if (!page) {
    return <div style={{ padding: 40 }}>Page not found</div>;
  }

  const renderBlock = (b: Block) => {
    switch (b.type) {
      case "hero":
        return <HeroSection key={b.id} {...b.props} />;
      case "category-slider":
        return <CategorySliderSection key={b.id} {...b.props} />;
      case "product-grid":
        return <ProductGridSection key={b.id} {...b.props} />;
      case "image":
        return <ImageSection key={b.id} {...b.props} />;
      case "rich-text":
        return <RichTextSection key={b.id} {...b.props} />;
      default:
        return null;
    }
  };

  return (
    <>
      <Head>
        <title>{page.seoTitle || page.title}</title>
        {page.seoDescription && <meta name="description" content={page.seoDescription} />}
      </Head>
      <main>
        {page.blocks?.map((b) => renderBlock(b))}
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<PageProps> = async (ctx) => {
  const slug = ctx.params?.slug as string;
  try {
    const res = await fetch(`${API_URL}/pages/${slug}`);
    if (!res.ok) {
      return { props: { page: null } };
    }
    const page = await res.json();
    return { props: { page } };
  } catch (e) {
    return { props: { page: null } };
  }
};
