import { useEffect } from 'react';
import { ToolCatalogView } from '../components/ToolCatalogView';
import { applyRouteMeta } from '../seo/meta';

interface FavoritesPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  favorites: string[];
  recentSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export function FavoritesPage(props: FavoritesPageProps) {
  useEffect(() => {
    applyRouteMeta({
      title: 'Favorites — SalesKit',
      description: 'Your pinned favorite SalesKit tools saved locally on this device.',
      pathname: '/favorites',
      indexable: false,
    });
  }, []);

  return <ToolCatalogView mode="favorites" {...props} />;
}
