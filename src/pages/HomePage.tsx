import { ToolCatalogView } from '../components/ToolCatalogView';

interface HomePageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  favorites: string[];
  recentSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export function HomePage(props: HomePageProps) {
  return <ToolCatalogView mode="home" {...props} />;
}
