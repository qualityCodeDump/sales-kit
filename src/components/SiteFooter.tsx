import { Link } from 'react-router-dom';
import { TOOLS } from '../tools/registry';

export function SiteFooter() {
  const builtTools = TOOLS.filter((tool) => tool.isBuilt);

  return (
    <footer className="mt-8 border-t-[1.5px] border-slate-900/15 pt-5 pb-4 text-xs text-slate-600">
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-2">
        <Link to="/" className="font-semibold text-slate-900 hover:text-indigo-600 hover:underline">
          Home
        </Link>
        <Link to="/favorites" className="hover:text-indigo-600 hover:underline">
          Favorites
        </Link>
        <Link to="/settings" className="hover:text-indigo-600 hover:underline">
          Settings
        </Link>
        {builtTools.map((tool) => (
          <Link
            key={tool.slug}
            to={`/tool/${tool.slug}`}
            className="hover:text-indigo-600 hover:underline"
          >
            {tool.name}
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-slate-500">
        SalesKit — All tools run locally in your browser. Your data stays on this device.
      </p>
    </footer>
  );
}
