"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ui,type Lang } from "@/lib/i18n";
export default function Landing(){
 const router=useRouter();
 const [lang,setLang]=useState<Lang>(()=>typeof window!=="undefined"?(localStorage.getItem("blackwood_lang") as Lang)||"en":"en");
 const [code,setCode]=useState(""),[name,setName]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const t=ui[lang];
 async function submit(path:"/api/join"|"/api/create-game"){
  if(!name.trim())return setError(lang==="me"?"Unesite svoje ime prije kreiranja sobe.":"Enter your name before creating a room.");
  setBusy(true);setError("");
  try{
   const response=await fetch(path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code:code.toUpperCase(),name,language:lang})});
   const data=await response.json();
   if(!response.ok)return setError(data.error||"Unable to create room.");
   localStorage.setItem("blackwood_lang",lang);
   router.push(path==="/api/create-game"?"/host":"/game");
  }catch{return setError("Unable to reach the server. Please try again.")}
  finally{setBusy(false)}
 }
 return <main className="min-h-dvh grid place-items-center p-5"><section className="paper w-full max-w-md p-7 sm:p-10 fade"><div className="flex justify-end"><LanguageToggle value={lang} onChange={value=>{setLang(value);localStorage.setItem("blackwood_lang",value)}}/></div><div className="text-center py-12 border-y rule mt-5"><p className="eyebrow">Blackwood Estate · 1926</p><h1 className="serif text-5xl leading-[.9] font-semibold mt-5">The Blackwood<br/>Affair</h1><p className="mt-5 text-sm tracking-[.2em] uppercase">{t.privateGathering}</p></div><form onSubmit={event=>{event.preventDefault();submit("/api/join")}} className="space-y-5 mt-8"><div><label>{t.name}</label><input value={name} onChange={event=>setName(event.target.value)} required maxLength={40} className="mt-2"/></div><div><label>{t.code}</label><input value={code} onChange={event=>setCode(event.target.value.replace(/[^a-z0-9]/gi,"").slice(0,6).toUpperCase())} required minLength={6} className="mt-2 text-center tracking-[.35em] uppercase"/></div>{error&&<p className="text-sm text-red-800" role="alert">{error}</p>}<button disabled={busy} className="btn w-full">{busy?"…":t.enter}</button><div className="flex items-center gap-3 text-[var(--muted)]"><span className="h-px bg-[#c7bda8] flex-1"/><span className="text-xs uppercase tracking-widest">{t.or}</span><span className="h-px bg-[#c7bda8] flex-1"/></div><button type="button" disabled={busy} className="btn btn-ghost w-full" onClick={()=>submit("/api/create-game")}>{t.createRoom}</button></form></section></main>
}
