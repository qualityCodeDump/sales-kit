import { useEffect } from 'react';
import { SeoContentSection } from '../components/SeoContentSection';
import { ToolCatalogView } from '../components/ToolCatalogView';
import { HOME_ABOUT, HOME_DESCRIPTION, HOME_FAQS, HOME_TITLE } from '../seo/homeSeo';
import { applyRouteMeta } from '../seo/meta';
import { buildFaqSchema, buildSoftwareAppSchema } from '../seo/schema';

interface HomePageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  favorites: string[];
  recentSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export function HomePage(props: HomePageProps) {
  useEffect(() => {
    applyRouteMeta({
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      pathname: '/',
      indexable: true,
      jsonLd: [
        buildSoftwareAppSchema({
          name: 'SalesKit — Sales Tools for Small Business India',
          description: HOME_DESCRIPTION,
          pathname: '/',
        }),
        buildFaqSchema(HOME_FAQS),
      ],
    });
  }, []);

  return (
    <div className="space-y-4">
      <ToolCatalogView mode="home" {...props} />
      <SeoContentSection
        aboutHeading="About these tools"
        about={HOME_ABOUT}
        faqs={HOME_FAQS}
      />
    </div>
  );
}
