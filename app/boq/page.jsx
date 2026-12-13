'use client';
import { useState } from 'react';
import * as XLSX from 'xlsx';
import { fmt } from '@/components/Product';
function guessCol(rows){
  const hdrRow=rows.findIndex(r=>r.some(c=>/desc|item|specification|particular|product/i.test(String(c))));
  const hr=hdrRow<0?0:hdrRow; const hdr=rows[hr]||[];
  let col=hdr.findIndex(c=>/desc|specification|particular/i.test(String(c)));
  if(col<0){ let best=0; (rows[hr+1]||[]).forEach((_,i)=>{const len=rows.slice(hr+1,hr+30).reduce((s,r)=>s+String(r[i]??'').length,0); if(len>best){best=len;col=i;}}); }
  return {hr,col};
}
export default function Boq(){
  const [wb,setWb]=useState(null); const [meta,setMeta]=useState(null); const [res,setRes]=useState(null); const [busy,setBusy]=useState(false); const [info,setInfo]=useState('');
  async function load(f){ setRes(null); const book=XLSX.read(await f.arrayBuffer()); const ws=book.Sheets[book.SheetNames[0]]; const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    const {hr,col}=guessCol(rows); setWb({book,rows,name:f.name}); setMeta({hr,col}); }
  async function run(){ setBusy(true);
    const lines=wb.rows.map((r,i)=>({row:i,text:String(r[meta.col]||'').trim()})).filter(l=>l.row>meta.hr&&l.text.length>3);
    const r=await fetch('/api/boq',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lines})}).then(r=>r.json());
    setRes(r.results); setInfo(r.ai?'Matched with Claude':'Keyword matching only (add ANTHROPIC_API_KEY for AI matching)'); setBusy(false); }
  function download(){
    const rows=wb.rows.map(r=>[...r]); const w=rows.reduce((m,r)=>Math.max(m,r.length),0);
    const head=[]; for(let k=1;k<=3;k++) head.push(`Option ${k} product`,`Option ${k} factory`,`Option ${k} price`,`Option ${k} specs`,`Option ${k} contact / WhatsApp`,`Option ${k} bought before`);
    rows[meta.hr]=[...rows[meta.hr],...Array(w-rows[meta.hr].length).fill(''),...head];
    for(const x of res){ const r=rows[x.row]; const extra=[]; x.picks.forEach(p=>extra.push(`${p.model} – ${p.name}`,p.factory,fmt(p),[p.dims,p.description].filter(Boolean).join(' | ').slice(0,400),[p.contact,p.wa].filter(Boolean).join(' '),p.sold_flag||''));
      rows[x.row]=[...r,...Array(w-r.length).fill(''),...extra]; }
    const out=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(out,XLSX.utils.aoa_to_sheet(rows),'BOQ with suggestions'); XLSX.writeFile(out,wb.name.replace(/\.\w+$/,'')+' - BUROSYS suggestions.xlsx'); }
  return <div className="page">
    <div className="panel"><h2 style={{marginTop:0}}>Match a client BOQ</h2><p className="muted">Upload the client's Excel BOQ. Each line is matched to products in the directory, and you can download the original sheet with up to 3 options added beside each line.</p>
      <input type="file" accept=".xlsx,.xls,.csv" onChange={e=>e.target.files[0]&&load(e.target.files[0])}/>
      {wb&&<div style={{marginTop:14,display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
        <span>Description column:</span><select style={{width:280}} value={meta.col} onChange={e=>setMeta({...meta,col:+e.target.value})}>{(wb.rows[meta.hr]||[]).map((c,i)=><option key={i} value={i}>{String(c||`Column ${i+1}`).slice(0,40)}</option>)}</select>
        <button className="btn pri" disabled={busy} onClick={run}>{busy?'Matching…':'Find matches'}</button>{res&&<button className="btn" onClick={download}>Download Excel with suggestions</button>}<span className="muted">{info}</span></div>}</div>
    {res&&<table><thead><tr><th style={{width:'30%'}}>Client line</th><th>Option 1</th><th>Option 2</th><th>Option 3</th></tr></thead><tbody>
      {res.map(x=><tr key={x.row}><td>{String(wb.rows[x.row][meta.col])}</td>{[0,1,2].map(k=>{const p=x.picks[k]; return <td key={k}>{p?<div className="pick">{p.image&&<img src={p.image} alt=""/>}<div><b>{p.name}</b><br/><small>{p.model} · {p.factory}</small><br/>{fmt(p)}{p.sold_flag&&<div><span className="badge sold">{p.sold_flag}</span></div>}{p.reason&&<div><small>{p.reason}</small></div>}{p.wa&&<div><a href={p.wa} target="_blank">WhatsApp {p.contact}</a></div>}</div></div>:<span className="muted">-</span>}</td>})}</tr>)}</tbody></table>}
  </div>;
}
