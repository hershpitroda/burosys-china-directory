import products from '@/data/products.json';
export { products };
const SYN = {
  chair:['chair','seating','seat'], chairs:['chair'], seating:['chair'], task:['task','office','ergonomic','staff'], ergonomic:['ergonomic','task','mesh'],
  executive:['executive','boss','director','md','ceo'], boss:['executive'], md:['executive'], director:['executive'], cabin:['executive','desk'],
  desk:['desk','table'], table:['table','desk'], workstation:['workstation','bench','desking','cluster','desk'], linear:['bench','workstation'], bench:['bench','desking','workstation'],
  conference:['meeting','conference'], meeting:['meeting','conference'], boardroom:['meeting','conference'], discussion:['meeting','round'],
  sofa:['sofa','lounge','seater'], lounge:['lounge','sofa'], seater:['sofa','seater'], visitor:['meeting','visitor','conference'],
  cafeteria:['dining','cafe'], dining:['dining'], cafe:['dining','stool','bar'], pantry:['dining'], bar:['bar','stool','high'],
  coffee:['coffee','side'], side:['side','coffee'], storage:['storage','cabinet','sideboard'], credenza:['sideboard','cabinet'], cabinet:['cabinet','sideboard','storage'],
  pod:['pod','booth'], booth:['pod','booth'], phone:['phone','booth','pod'], training:['training','folding'], height:['height','adjustable'], adjustable:['adjustable'],
  sit:['height','adjustable'], stand:['height','adjustable'], power:['power','socket'], socket:['socket','power'], cable:['cable'], mesh:['mesh'], headrest:['headrest'],
  armrest:['arms'], arms:['arms'], armless:['armless'], fixed:['fixed'], kids:['kids','children'], stool:['stool'], marble:['marble','stone'], stone:['stone','marble','sintered'],
};
const STOP=new Set('the and with for of to in on a an as per by mm cm nos no qty pcs pc each set sets all type make or be is are from size approx details including include supply installation provide providing similar equivalent'.split(' '));
export function tokens(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9一-鿿]+/g,' ').split(' ').filter(t=>t.length>1&&!STOP.has(t)); }
function expand(ts){ const o=new Set(); for(const t of ts){ o.add(t); (SYN[t]||[]).forEach(x=>o.add(x)); if(t.endsWith('s')) o.add(t.slice(0,-1)); } return [...o]; }
const IDX = products.map(p=>({p,
  head:new Set(tokens([p.name,p.sub,p.category].join(' '))),
  tags:new Set(tokens(p.tags.join(' '))),
  body:new Set(tokens([p.description,p.style,p.model,p.factory,p.dims].join(' '))),
}));
export function search(query,{limit=8,filter}={}){
  const q=expand(tokens(query)); if(!q.length) return [];
  const res=[];
  for(const it of IDX){
    if(filter&&!filter(it.p)) continue;
    let s=0; for(const t of q){ if(it.head.has(t)) s+=3; if(it.tags.has(t)) s+=2; if(it.body.has(t)) s+=1; }
    if(s>0) res.push({score:s,p:it.p});
  }
  res.sort((a,b)=>b.score-a.score||(b.p.sold_this?1:0)-(a.p.sold_this?1:0));
  return res.slice(0,limit);
}
export function brief(p){ return {...p}; }
