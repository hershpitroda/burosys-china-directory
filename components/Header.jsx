'use client';
import Link from 'next/link'; import { usePathname } from 'next/navigation';
export default function Header(){
  const p=usePathname(); const L=(h,t)=><Link href={h} className={p===h?'on':''}>{t}</Link>;
  return <header className="hdr"><div className="logo">BUROSYS<span>China Product Directory · Internal</span></div>
    <nav className="nav">{L('/','Directory')}{L('/boq','BOQ match')}{L('/image-search','Image search')}</nav></header>;
}
