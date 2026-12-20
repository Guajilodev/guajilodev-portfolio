import { sitemapXml } from '../lib/derivatives';

export async function GET() {
  return new Response(await sitemapXml(), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
