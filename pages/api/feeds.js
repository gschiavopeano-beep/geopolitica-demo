import Parser from 'rss-parser'
import fetch from 'node-fetch'
import cheerio from 'cheerio'

const parser = new Parser({timeout: 10000})

// Configurable feeds (can override with env var FEEDS as JSON array)
const DEFAULT_FEEDS = [
  { name: 'UN News', type: 'rss', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml' },
  { name: 'UN Geneva', type: 'rss', url: 'https://www.ungeneva.org/en/news-media/rss' },
  // Reuters: fallback to website scraping if RSS not available in free endpoints
  { name: 'Farnesina - Comunicati', type: 'scrape', url: 'https://www.esteri.it/it/sala_stampa/archivionotizie/comunicati/' },
  { name: 'Ministero Difesa - Comunicati', type: 'scrape', url: 'https://www.difesa.it/il-ministro/comunicati/elenco/index.html' }
]

export default async function handler(req, res){
  try{
    const feeds = process.env.FEEDS ? JSON.parse(process.env.FEEDS) : DEFAULT_FEEDS
    let articles = []
    for(const f of feeds){
      if(f.type === 'rss'){
        try{
          const feed = await parser.parseURL(f.url)
          const items = feed.items.slice(0,20).map(it=>({
            id: (it.guid||it.link||it.title).toString(),
            title: it.title || '',
            source: f.name,
            excerpt: (it.contentSnippet || it.content || '').slice(0,300),
            link: it.link || '#',
            time: it.isoDate || it.pubDate || new Date().toISOString(),
            tags: []
          }))
          articles = articles.concat(items)
        }catch(e){
          console.warn('RSS fetch failed for', f.url, e.message)
        }
      }else if(f.type === 'scrape'){
        try{
          const html = await fetch(f.url).then(r=>r.text())
          const $ = cheerio.load(html)
          // Generic selector heuristics for title/time/link on Italian gov pages
          const nodes = $('a:contains("Leggi di più"), a:contains("Leggi tutto"), a:contains("Leggi")')
          let collected = []
          if(nodes.length === 0){
            // fallback: select article headings
            $('h3, h4, .article, .post').each((i,el)=>{
              const a = $(el).find('a').first()
              if(a && a.attr('href')) collected.push(a)
            })
          }else{
            nodes.each((i,el)=> collected.push($(el)))
          }
          collected.slice(0,12).forEach((a,idx)=>{
            const href = a.attr('href') || ''
            const title = (a.text()||'').trim()
            const link = href.startsWith('http') ? href : new URL(href, f.url).toString()
            articles.push({ id: f.name + '|' + idx, title: title || 'Comunicazione', source: f.name, excerpt: '', link, time: new Date().toISOString(), tags: [] })
          })
        }catch(e){
          console.warn('Scrape failed for', f.url, e.message)
        }
      }
    }

    // Sort by time (newest first)
    articles.sort((a,b)=> new Date(b.time) - new Date(a.time))
    // deduplicate by link/title
    const seen = new Set()
    const dedup = []
    for(const a of articles){
      const key = (a.link||'') + '||' + (a.title||'')
      if(!seen.has(key)){
        seen.add(key)
        dedup.push(a)
      }
    }

    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120')
    res.status(200).json({ articles: dedup.slice(0,80) })
  }catch(err){
    console.error(err)
    res.status(500).json({ error: 'failed to fetch feeds' })
  }
}
