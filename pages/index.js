import Head from 'next/head'
import useSWR from 'swr'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
const Map = dynamic(() => import('../src/components/Map'), { ssr: false })
import { MotionConfig, motion } from 'framer-motion'
import { Search, Globe, Zap } from 'lucide-react'

const fetcher = url => fetch(url).then(r=>r.json())

export default function Home(){
  const { data, mutate } = useSWR('/api/feeds', fetcher, { refreshInterval: 180000 }) // refresh ogni 3 minuti
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const articles = data?.articles || []
  const filtered = articles.filter(a => (a.title + ' ' + a.excerpt + ' ' + a.source + ' ' + (a.tags||[]).join(' ')).toLowerCase().includes(query.toLowerCase()))

  return (
    <MotionConfig transition={{duration:0.22}}>
      <div>
        <Head>
          <title>Geopolitica — Demo</title>
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        </Head>
        <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 20px',borderBottom:'1px solid #eee'}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:44,height:44,background:'linear-gradient(90deg,#6366f1,#06b6d4)',borderRadius:22,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>G</div>
            <div>
              <h1 style={{margin:0}}>Geopolitica — Hub (Demo)</h1>
              <div style={{fontSize:12,color:'#666'}}>Focus: diplomazia & relazioni internazionali</div>
            </div>
          </div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <div style={{display:'flex',alignItems:'center',gap:8,border:'1px solid #ddd',padding:'6px 10px',borderRadius:8,background:'#fff'}}>
              <Search size={14} />
              <input placeholder="Cerca per tema, paese o fonte" value={query} onChange={e=>setQuery(e.target.value)} style={{border:'none',outline:'none'}} />
            </div>
            <button style={{padding:'8px 12px',borderRadius:8,border:'1px solid #ddd',background:'#fff',display:'flex',alignItems:'center',gap:8}} onClick={()=>mutate()}><Zap size={14}/> Aggiorna</button>
          </div>
        </header>

        <main style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:16,padding:20}}>
          <section>
            <h2>Feed in tempo reale</h2>
            <div style={{display:'grid',gap:10}}>
              {filtered.map(a=> (
                <article key={a.id} style={{background:'#fff',padding:12,borderRadius:8,border:'1px solid #eee'}} onClick={()=>setSelected(a)}>
                  <div style={{display:'flex',justifyContent:'space-between'}}>
                    <div>
                      <h3 style={{margin:'0 0 6px 0'}}>{a.title}</h3>
                      <div style={{fontSize:12,color:'#666'}}>{a.source} • {new Date(a.time).toLocaleString()}</div>
                    </div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{(a.tags||[]).map(t=> <span key={t} style={{background:'#f3f4f6',padding:'4px 8px',borderRadius:6,fontSize:12}}>{t}</span>)}</div>
                  </div>
                  <p style={{marginTop:8,color:'#333'}}>{a.excerpt}</p>
                </article>
              ))}
            </div>
          </section>

          <aside>
            <div style={{background:'#fff',padding:12,borderRadius:8,border:'1px solid #eee',marginBottom:12}}>
              <h4>Map — Notizie geolocalizzate</h4>
              <div style={{height:260}}>
                <Map items={filtered} onSelect={setSelected} />
              </div>
            </div>

            <div style={{background:'#fff',padding:12,borderRadius:8,border:'1px solid #eee'}}>
              <h4>Anteprima</h4>
              {selected ? (
                <div>
                  <h5>{selected.title}</h5>
                  <div style={{fontSize:12,color:'#666'}}>{selected.source} • {new Date(selected.time).toLocaleString()}</div>
                  <p style={{marginTop:8}}>{selected.excerpt}</p>
                  <div style={{marginTop:8,fontSize:13}}><a href={selected.link} target="_blank" rel="noreferrer">Apri fonte originale</a></div>
                </div>
              ) : (
                <div style={{fontSize:13,color:'#666'}}>Seleziona un articolo per vedere il dettaglio e il sommario.</div>
              )}
            </div>
          </aside>
        </main>

        <footer style={{textAlign:'center',padding:20,fontSize:12,color:'#666'}}>Demo — mostra titoli, estratti e link alle fonti originali. Non ripubblicare testi integrali senza autorizzazione.</footer>
      </div>
    </MotionConfig>
  )
}
