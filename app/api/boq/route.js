import { search, brief, products } from '@/lib/match';
import { client, MODEL, parseJSON } from '@/lib/claude';
export const maxDuration = 300;
export async function POST(req){
  const { lines } = await req.json();
  const cands = lines.map(l=>search(l.text,{limit:12}).map(r=>r.p));
  const out = lines.map((l,i)=>({ row:l.row, picks: cands[i].slice(0,3).map(p=>({...brief(p),reason:''})) }));
  const ai = client();
  if(ai){
    for(let s=0;s<lines.length;s+=15){
      const chunk=lines.slice(s,s+15).map((l,k)=>({line:s+k,text:l.text,candidates:cands[s+k].map(p=>({id:p.id,name:p.name,sub:p.sub,model:p.model,factory:p.factory,dims:p.dims,tags:p.tags.join(', '),desc:(p.description||'').slice(0,200),price:p.price,currency:p.currency}))}));
      try{
        const r=await ai.messages.create({model:MODEL,max_tokens:4000,messages:[{role:'user',content:
`You match lines from an office-furniture client BOQ to products from our Chinese supplier directory.
For each line pick up to 3 candidate ids that best fit (type, size, features), best first, and give a short reason (max 15 words). If no candidate fits, return an empty list.
Return only JSON: [{"line":n,"picks":[{"id":id,"reason":"..."}]}]
${JSON.stringify(chunk)}`}]});
        const js=parseJSON(r.content.map(c=>c.text||'').join(''))||[];
        for(const j of js){ const o=out[j.line]; if(!o) continue; o.picks=j.picks.map(x=>({...brief(products[x.id]),reason:x.reason})).filter(x=>x.id!=null).slice(0,3); o.ai=true; }
      }catch(e){ console.error('rerank failed',e.message); }
    }
  }
  return Response.json({ results: out, ai: !!ai });
}
