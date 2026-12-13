'use client';
import { useState } from 'react';
import { Card, Modal } from '@/components/Product';
async function toJpeg(file){
  const url=URL.createObjectURL(file); const img=new Image(); img.src=url; await img.decode();
  const s=Math.min(1,1400/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=img.width*s; c.height=img.height*s;
  c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
  return await new Promise(r=>c.toBlob(b=>r(new File([b],file.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'})),'image/jpeg',0.88));
}
export default function ImageSearch(){
  const [files,setFiles]=useState([null,null,null,null]); const [res,setRes]=useState(null); const [busy,setBusy]=useState(false); const [err,setErr]=useState(''); const [open,setOpen]=useState(null);
  async function pick(i,f){ try{ const j=await toJpeg(f); setFiles(a=>a.map((x,k)=>k===i?{file:j,url:URL.createObjectURL(j)}:x)); setErr(''); }catch{ setErr(`Couldn't read ${f.name}. Try a JPG, PNG or a screenshot.`);} }
  async function run(){ setBusy(true); setErr(''); const fd=new FormData(); files.filter(Boolean).forEach(f=>fd.append('images',f.file));
    const r=await fetch('/api/image-search',{method:'POST',body:fd}).then(r=>r.json()); if(r.error) setErr(r.error); else setRes(r.results); setBusy(false); }
  return <div className="page"><div className="panel"><h2 style={{marginTop:0}}>Search by picture</h2><p className="muted">Add up to 4 photos or screenshots. Each one gets its own set of matches. You can also paste a screenshot into a box.</p>
    <div className="slots">{files.map((f,i)=><label key={i} className="slot" onPaste={e=>{const it=[...e.clipboardData.items].find(x=>x.type.startsWith('image'));if(it)pick(i,it.getAsFile());}} tabIndex={0}>
      {f?<img src={f.url} alt=""/>:<span className="muted">+ Picture {i+1}</span>}<input type="file" accept="image/*" hidden onChange={e=>e.target.files[0]&&pick(i,e.target.files[0])}/></label>)}</div>
    <div style={{marginTop:14,display:'flex',gap:10}}><button className="btn pri" disabled={busy||!files.some(Boolean)} onClick={run}>{busy?'Searching…':'Find matches'}</button><button className="btn" onClick={()=>{setFiles([null,null,null,null]);setRes(null)}}>Clear</button>{err&&<span className="err">{err}</span>}</div></div>
    {res&&res.map((r,i)=><div key={i} className="panel"><h3 style={{marginTop:0}}>Picture {i+1}: {r.understood?.item||r.name}</h3>{r.error&&<p className="err">{r.error}</p>}
      <div className="grid">{r.matches.map(p=><Card key={p.id} p={p} onOpen={()=>setOpen(p)}/>)}</div></div>)}
    <Modal p={open} onClose={()=>setOpen(null)}/></div>;
}
