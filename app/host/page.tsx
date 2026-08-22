"use client";
import { useCallback,useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ui,type Lang } from "@/lib/i18n";
type Lobby={player:{language:Lang;isHost:boolean};game:{status:string;join_code:string;connectedPlayers:number;scenarioMode:5|6|7}};
export default function HostLobby(){
 const router=useRouter(),[data,setData]=useState<Lobby|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{const response=await fetch("/api/player",{cache:"no-store"}),body=await response.json();if(!response.ok)return setError(body.error||"Unable to load room.");if(!body.player.isHost)return router.replace("/game");if(body.game.status!=="lobby")return router.replace("/game");setData(body)},[router]);
 useEffect(()=>{load();const timer=setInterval(load,3000);return()=>clearInterval(timer)},[load]);
 if(!data)return <main className="min-h-dvh grid place-items-center p-5"><p>{error||"Preparing room…"}</p></main>;
 const lang=data.player.language,t=ui[lang],required=data.game.scenarioMode,ready=data.game.connectedPlayers>=required;
 async function start(){if(!confirm(t.confirmStart))return;setBusy(true);const response=await fetch("/api/player/start",{method:"POST"}),body=await response.json();setBusy(false);if(!response.ok)return setError(body.error);router.replace("/game")}
 return <main className="min-h-dvh grid place-items-center p-5"><section className="paper w-full max-w-md p-8 text-center"><div className="flex justify-end"><LanguageToggle value={lang} onChange={async value=>{await fetch("/api/player/language",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({language:value})});load()}}/></div><p className="eyebrow mt-7">{t.roomCode}</p><h1 className="serif text-6xl tracking-[.18em] mt-3">{data.game.join_code}</h1><div className="border-y rule py-8 my-8"><p className="serif text-4xl">{data.game.connectedPlayers} / {required}</p><p className="text-sm text-[var(--muted)] mt-2">{t.playersJoined}</p></div><p className="text-sm mb-5">{lang==="me"?`Potrebno je ${required} igrača. Domaćin pokreće igru kada su svi prisutni.`:`${required} players required. The host can start when everyone is present.`}</p>{error&&<p className="text-red-800 text-sm mb-4">{error}</p>}<button className="btn w-full" disabled={!ready||busy} onClick={start}>{busy?"…":t.startGame}</button></section></main>
}
