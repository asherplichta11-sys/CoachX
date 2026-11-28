import { siteOrigin } from '../lib/site';

export const dynamic = 'force-static';

export default function sitemap() {
  if (!siteOrigin) return [];
  return ['', '/work', '/packages', '/demo.html', '/scouting-demo.html']
    .map((path) => ({ url: siteOrigin + (path || '/') }));
}
