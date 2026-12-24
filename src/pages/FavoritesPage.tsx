import { ToolCatalogView } from '../components/ToolCatalogView';

interface FavoritesPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  favorites: string[];
  recentSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export function FavoritesPage(props: FavoritesPageProps) {
  return <ToolCatalogView mode="favorites" {...props} />;
}
