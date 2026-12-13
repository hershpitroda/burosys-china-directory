'use client';
export const fmt=p=>p.price==null?'Price on request':`${p.currency==='RMB'?'¥':'$'}${Number(p.price).toLocaleString()} ${p.basis||''}`;
export function Card({p,onOpen}){
  return <div className="card" onClick={()=>onOpen(p)}>
    <div className="ph">{p.image?<img src={p.image} alt={p.name} loading="lazy"/>:<span className="muted">No photo</span>}</div>
    <div className="b"><div className="nm">{p.name}</div><div className="f">{p.model} · {p.factory}</div>
      <div className="pr">from {fmt(p)}</div>
      <div className="chips">{p.sold_flag&&<span className={'badge sold'}>{p.sold_this?'Bought before':'Past supplier'}</span>}{p.tags.slice(0,3).map(t=><span key={t} className="badge">{t}</span>)}</div></div></div>;
}
export function Modal({p,onClose}){
  if(!p) return null;
  const msg=encodeURIComponent(`Hi ${p.contact||''}, this is Burosys (India). We are interested in ${p.model} (${p.name}). Could you share your latest price and lead time?`);
  return <div className="modal" onClick={onClose}><div className="mbox" onClick={e=>e.stopPropagation()}>
    <div className="ph">{p.image?<img src={p.image} alt=""/>:'No photo'}</div>
    <div className="info"><h2>{p.name}</h2><div className="muted">{p.model} · {p.factory}, {p.city}</div>
      <div className="chips">{p.tags.map(t=><span key={t} className="badge">{t}</span>)}</div>
      <div className="kv"><b>Category</b><span>{p.category} › {p.sub}</span><b>Style</b><span>{p.style||'-'}</span><b>Price</b><span>{fmt(p)} · {p.date}</span>
        <b>Dimensions</b><span>{p.dims||'-'}</span><b>Specs</b><span>{p.description}</span>{p.variants&&<><b>Variants</b><span>{p.variants}</span></>}
        <b>Contact</b><span>{[p.contact,p.mobile,p.email].filter(Boolean).join(' · ')||'-'}{p.contact_note&&<div className="muted">{p.contact_note}</div>}</span>
        {p.sold_flag&&<><b>Past orders</b><span>{p.sold_this&&<div><b style={{color:'var(--ok)'}}>This product: </b>{p.sold_this}</div>}{p.sold_factory&&<div className="muted">{p.sold_factory}</div>}</span></>}
        <b>Source</b><span className="muted">{p.source} ({p.ref})</span></div>
      <div style={{display:'flex',gap:8,marginTop:8}}>{p.wa&&<a className="btn wa" target="_blank" href={`${p.wa}?text=${msg}`}>WhatsApp {p.contact||'factory'}</a>}
        {p.email&&<a className="btn" href={`mailto:${p.email}?subject=${encodeURIComponent('Enquiry: '+p.model)}`}>Email</a>}<button className="btn" onClick={onClose}>Close</button></div></div></div></div>;
}
