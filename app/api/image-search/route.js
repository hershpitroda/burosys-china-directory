import { search, brief } from '@/lib/match';
import { client, MODEL, parseJSON } from '@/lib/claude';
export const maxDuration = 120;
export async function POST(req){
  const ai=client();
  if(!ai) return Response.json({error:'Image search needs ANTHROPIC_API_KEY set in Vercel.'},{status:400});
  const form=await req.formData(); const files=form.getAll('images').slice(0,4);
  const results=await Promise.all(files.map(async f=>{
    const b=Buffer.from(await f.arrayBuffer()).toString('base64');
    const type=['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)?f.type:'image/jpeg';
    try{
      const r=await ai.messages.create({model:MODEL,max_tokens:600,messages:[{role:'user',content:[
        {type:'image',source:{type:'base64',media_type:type,data:b}},
        {type:'text',text:'Describe the main furniture item for a catalog search. Return only JSON: {"item":"e.g. high back mesh task chair","category":"Seating|Tables|Storage|Pods & booths|Workstations & screens|Power & cable management","keywords":["..."],"features":["fixed arms","headrest","aluminium base","sintered stone top", "..."],"style":"..."}'}]}]});
      const d=parseJSON(r.content.map(c=>c.text||'').join(''))||{};
      const q=[d.item,(d.keywords||[]).join(' '),(d.features||[]).join(' '),d.style].join(' ');
      const hits=search(q,{limit:8,filter:d.category?(p=>p.category===d.category):undefined});
      return {name:f.name,understood:d,matches:(hits.length?hits:search(q,{limit:8})).map(h=>brief(h.p))};
    }catch(e){ return {name:f.name,error:e.message,matches:[]}; }
  }));
  return Response.json({results});
}
