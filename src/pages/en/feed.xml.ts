import { feedXml } from '../../lib/derivatives';

export async function GET() {
  return new Response(await feedXml('en'), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
