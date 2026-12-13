'use client';
import { useMemo, useState } from 'react';
import { Card, Modal } from './Product';
const count=(arr,f)=>{const m={};arr.forEach(p=>[].concat(f(p)).forEach(v=>{if(v)m[v]=(m[v]||0)+1}));return Object.entries(m).sort((a,b)=>b[1]-a[1]);};
export default function Directory({products}){
  const [q,setQ]=useState(''); const [sel,setSel]=useState({category:[],sub:[],factory:[],style:[],tags:[]}); const [sold,setSold]=useState(false); const [open,setOpen]=useState(null);
  const tog=(k,v)=>setSel(s=>({...s,[k]:s[k].includes(v)?s[k].filter(x=>x!==v):[...s[k],v]}));
  const match=(p,skip)=>{
    for(const k of Object.keys(sel)){ if(k===skip||!sel[k].length) continue;
      if(k==='tags'){ if(!sel.tags.every(t=>p.tags.includes(t))) return false; } else if(!sel[k].includes(p[k])) return false; }
    if(sold&&!p.sold_flag) return false;
    if(q){ const h=[p.name,p.model,p.factory,p.sub,p.description,p.tags.join(' '),p.style].join(' ').toLowerCase(); if(!q.toLowerCase().split(/\s+/).every(w=>h.includes(w))) return false; }
    return true; };
  const list=useMemo(()=>products.filter(p=>match(p)),[q,sel,sold,products]);
  const facet=(k,label,f=p=>p[k])=>{ const c=count(products.filter(p=>match(p,k)),f); if(!c.length) return null;
    return <div><h4>{label}</h4>{c.slice(0,k==='tags'?40:25).map(([v,n])=><label key={v}><input type="checkbox" checked={sel[k].includes(v)} onChange={()=>tog(k,v)}/>{v}<span className="n">{n}</span></label>)}</div>; };
  return <div className="wrap"><aside className="side">
      <label><input type="checkbox" checked={sold} onChange={e=>setSold(e.target.checked)}/>Bought by Burosys before</label>
      {facet('category','Category')}{facet('sub','Product type')}{facet('tags','Features',p=>p.tags)}{facet('style','Style')}{facet('factory','Factory')}
    </aside><main>
      <div className="top"><input type="search" placeholder="Search e.g. mesh chair headrest, marble dining table, phone booth…" value={q} onChange={e=>setQ(e.target.value)}/><span className="count">{list.length} products</span></div>
      <div className="grid">{list.map(p=><Card key={p.id} p={p} onOpen={setOpen}/>)}</div></main>
    <Modal p={open} onClose={()=>setOpen(null)}/></div>;
}
