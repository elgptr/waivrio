import fs from 'node:fs';
import path from 'node:path';

const FEEDS = [
  {
    lang: 'en',
    tag: 'Tuition-Free',
    url: 'https://news.google.com/rss/search?q=%22tuition-free%22+OR+%22free+tuition%22+(university+OR+college+OR+master+OR+graduate)+-%22high+school%22+-%22elementary%22+when:30d&hl=en-US&gl=US&ceid=US:en'
  },
  {
    lang: 'en',
    tag: 'Free Application',
    url: 'https://news.google.com/rss/search?q=%22free+application%22+OR+%22application+fee+waiver%22+(university+OR+master+OR+graduate+OR+college)+when:30d&hl=en-US&gl=US&ceid=US:en'
  },
  {
    lang: 'id',
    tag: 'Kuliah Gratis',
    url: 'https://news.google.com/rss/search?q=(%22kuliah+gratis%22+OR+%22bebas+ukt%22+OR+%22bebas+biaya+pendaftaran%22)+(universitas+OR+kampus+OR+mahasiswa+OR+S1+OR+S2+OR+S3+OR+magister)+-SD+-SMP+-SMA+-SMK+when:30d&hl=id&gl=ID&ceid=ID:id'
  }
];

const EXCLUDE_RE = /\b(paud|tk|sd|smp|sma|smk|madrasah|pesantren|k-12|elementary|middle school|high school|preschool|kindergarten)\b/i;

function decodeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function stripHtml(str) {
  return decodeXml(str).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseItems(xml, feed) {
  const items = [];
  const matches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const m of matches) {
    const block = m[1];
    const rawTitle = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const link = decodeXml((block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '');
    const pubDate = decodeXml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '');
    const source = decodeXml((block.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || 'Google News');
    const rawDesc = (block.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || '';
    if (!rawTitle || !link) continue;
    const title = rawTitle.replace(/\s*-\s*[^-]+$/, '').trim() || rawTitle;
    const summary = stripHtml(rawDesc) || title;
    if (EXCLUDE_RE.test(`${title} ${summary}`)) continue;
    const ts = Date.parse(pubDate) || Date.now();
    items.push({
      id: Buffer.from(link).toString('base64url').slice(0, 16),
      title,
      summary,
      link,
      source,
      tag: feed.tag,
      lang: feed.lang,
      publishedAt: new Date(ts).toISOString()
    });
  }
  return items;
}

async function main() {
  const all = [];
  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, { headers: { 'User-Agent': 'WaivrioBot/1.0' } });
      if (!res.ok) continue;
      const xml = await res.text();
      all.push(...parseItems(xml, feed));
    } catch (err) {
      console.warn(`Feed failed (${feed.tag}):`, err.message);
    }
  }

  const seen = new Set();
  const deduped = all
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .filter((item) => {
      const key = item.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 40);

  const outPath = path.resolve('public/data/news.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify({ updatedAt: new Date().toISOString(), count: deduped.length, items: deduped }, null, 2)
  );
  console.log(`Saved ${deduped.length} university news items to public/data/news.json`);
}

main();
