"use client";

import { useCallback, useEffect, useState } from "react";
import { ArchivePhoto } from "@/components/ArchivePhoto";
import { messageTemplates } from "@/content/blackwood/messages";
import { operatorUi, type OperatorLang } from "@/lib/operator-i18n";

type State = {
  game: { id: string; join_code: string; status: string; player_count: number; scenario_mode: 5 | 6 | 7; characters_enabled: boolean; auto_mode: "manual" | "standard" | "demo"; auto_started_at: string | null; auto_elapsed_seconds: number };
  players: { id: string; display_name: string; language: string; connected: boolean }[];
  assignments: { player_id: string; character_id: string }[];
  releases: { evidence_id: string }[];
  catalog: { id: string; code: string; type: string; order: number; targetSlug?: string; title: { en: string; me: string } }[];
  characters: { id: string; name: { en: string; me: string }; role: { en: string; me: string }; optional?: boolean }[];
  accusations: unknown[];
  autoProgress: { complete: boolean; paused: boolean; remainingSeconds: number; nextKind: "evidence" | "message" | "status" | null; nextKey: string | null; votes?: number; total?: number; waitingForConsensus?: boolean } | null;
};

const portraitIndex: Record<string, number> = { charlotte: 0, adrian: 1, evelyn: 2, julian: 3, helena: 4, lucien: 5, mara: 6 };

export function OperatorApp() {
  const [lang, setLang] = useState<OperatorLang>("ko");
  const [auth, setAuth] = useState(false);
  const [pin, setPin] = useState("");
  const [gameId, setGameId] = useState("");
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState("");
  const [newMode, setNewMode] = useState<5 | 6 | 7>(5);
  const t = operatorUi[lang];

  useEffect(() => {
    const saved = localStorage.getItem("blackwood_operator_lang") as OperatorLang | null;
    if (saved && saved in operatorUi) setLang(saved);
  }, []);

  const chooseLang = (value: OperatorLang) => {
    setLang(value);
    localStorage.setItem("blackwood_operator_lang", value);
  };

  const load = useCallback(async (id = gameId) => {
    const response = await fetch(`/api/operator${id ? `?game=${id}` : ""}`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      setAuth(true);
      if (data.game) setState(data);
    }
  }, [gameId]);

  useEffect(() => {
    load();
    if (!gameId) return;
    const timer = setInterval(() => load(gameId), 4000);
    return () => clearInterval(timer);
  }, [gameId, load]);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/operator/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pin }) });
    if (response.ok) setAuth(true);
    else setError("Invalid operator PIN.");
  }

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setError("");
    const response = await fetch("/api/operator", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, gameId, ...extra }) });
    const data = await response.json();
    if (!response.ok) return setError(data.error);
    if (data.ended) {
      setGameId("");
      setState(null);
      return;
    }
    if (data.game) {
      setGameId(data.game.id);
      setState({ ...data, players: [], assignments: [], releases: [], catalog: [], characters: [], accusations: [] } as State);
      setTimeout(() => load(data.game.id), 100);
    } else load();
  }

  const languagePicker = <OperatorLanguage value={lang} onChange={chooseLang} />;

  if (!auth) return (
    <main className="min-h-dvh grid place-items-center p-5">
      <form onSubmit={login} className="paper w-full max-w-sm p-8">
        <div className="flex justify-end mb-6">{languagePicker}</div>
        <p className="eyebrow">{t.desk}</p><h1 className="serif text-4xl mt-2 mb-7">{t.operatorAccess}</h1>
        <label>{t.pin}</label><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} className="mt-2" />
        <button className="btn w-full mt-5">{t.unlock}</button>{error && <p className="text-red-800 mt-4">{error}</p>}
      </form>
    </main>
  );

  if (!state?.game) return (
    <main className="max-w-4xl mx-auto p-6">
      <header className="border-b rule py-8 flex justify-between gap-4"><div><p className="eyebrow">{t.desk}</p><h1 className="serif text-5xl">{t.newGame}</h1></div>{languagePicker}</header>
      <div className="paper p-6 mt-8"><p className="eyebrow">{t.playerCount}</p><div className="grid grid-cols-3 gap-3 mt-3">{([5, 6, 7] as const).map((mode) => <button key={mode} className={`btn ${newMode === mode ? "" : "btn-ghost"}`} onClick={() => setNewMode(mode)}>{mode}</button>)}</div><div className="border-y rule py-5 my-5"><p className="text-sm font-bold mb-2">{t.activeCast}</p><p className="leading-7">{({ 5: ["Charlotte", "Adrian", "Evelyn", "Helena", "Lucien"], 6: ["Charlotte", "Adrian", "Evelyn", "Julian", "Helena", "Lucien"], 7: ["Charlotte", "Adrian", "Evelyn", "Julian", "Helena", "Lucien", "Mara"] } as const)[newMode].join(" · ")}</p></div><p className="text-sm text-[var(--muted)] mb-5">{t.storyAdapts}</p><button className="btn w-full" onClick={() => act("create", { playerCount: newMode })}>{t.createGame}</button></div>
    </main>
  );

  const s = state;
  const connectedCount = s.players.filter((player) => player.connected).length;
  const assigned = (playerId: string) => s.assignments.find((item) => item.player_id === playerId)?.character_id || "";
  return (
    <main className="max-w-6xl mx-auto p-5 pb-16">
      <header className="flex flex-wrap justify-between gap-4 border-b rule py-6"><div><p className="eyebrow">{t.desk} · {s.game.status.replaceAll("_", " ")}</p><h1 className="serif text-4xl">The Blackwood Affair</h1></div><div className="flex gap-3 items-center">{languagePicker}<div className="text-center bg-[#171714] text-white px-6 py-3"><p className="text-[10px] tracking-widest">{t.joinCode}</p><p className="text-2xl tracking-[.25em] font-bold">{s.game.join_code}</p></div></div></header>
      {error && <p className="bg-red-100 text-red-900 p-3 mt-5">{error}</p>}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <Panel title={t.status}>
          <div className="border border-[#c7bda8] p-4 mb-5"><p className="eyebrow">{t.auto}</p><p className="serif text-2xl mt-1">{s.game.auto_mode === "manual" ? t.manual : s.game.auto_mode === "demo" ? t.demo : t.standard}</p><p className="text-sm text-[var(--muted)] mt-1">{s.game.auto_mode !== "manual" ? (s.game.auto_started_at ? t.running : t.paused) : t.choose}</p>{s.autoProgress && <AutoCountdown progress={s.autoProgress} running={!!s.game.auto_started_at} t={t} />}<div className="flex flex-wrap gap-2 mt-4">{s.game.auto_mode === "manual" ? <><button className="btn" onClick={() => confirm("Start the guided sequence?") && act("auto_start", { mode: "standard" })}>{t.startAuto}</button><button className="btn btn-ghost" onClick={() => confirm("Start the rapid demo?") && act("auto_start", { mode: "demo" })}>{t.quickDemo}</button></> : <><button className="btn" onClick={() => act(s.game.auto_started_at ? "auto_pause" : "auto_resume")}>{s.game.auto_started_at ? t.pause : t.resume}</button><button className="btn btn-ghost" onClick={() => act("auto_next")}>{t.next}</button><button className="btn btn-ghost" onClick={() => act("auto_stop")}>{t.manualReturn}</button></>}</div></div>
          <div className="flex flex-wrap gap-2"><button className="btn" onClick={() => act("status", { status: "active" })}>{t.begin}</button><button className="btn btn-ghost" onClick={() => act("characters", { enabled: !s.game.characters_enabled })}>{s.game.characters_enabled ? t.lock : t.enable}</button><button className="btn btn-ghost" onClick={() => act("status", { status: "final_accusation" })}>{t.accusations}</button><button className="btn" onClick={() => confirm("Reveal the complete solution to every player?") && act("solution")}>{t.truth}</button><button className="btn btn-ghost" onClick={() => confirm("모든 플레이어의 연결을 끊고 이 게임을 종료할까요? 기록은 보존됩니다.") && confirm("최종 확인: 종료 후에는 새 게임 화면으로 이동합니다.") && act("end_game")}>{t.endGame}</button></div><p className="text-sm mt-4 text-[var(--muted)]">{s.accusations.length} {t.sealed}</p>
        </Panel>
        <Panel title={`${t.players} · ${connectedCount}/${s.game.player_count}`}>
          <button className="btn btn-ghost mb-4" onClick={() => act("randomize", { playerCount: s.game.player_count })}>{t.random}</button>
          <div className="space-y-3">{s.players.map((player) => { const characterId = assigned(player.id); return <div key={player.id} className="border-t rule pt-3 grid grid-cols-[52px_1fr] sm:grid-cols-[52px_1fr_1.5fr] gap-3 items-center"><ArchivePhoto kind="character" index={portraitIndex[characterId] ?? 7} label={characterId || t.unassigned} className="w-[52px] aspect-[3/4]" /><div><b>{player.display_name}</b><p className="text-xs text-[var(--muted)]">{player.connected ? t.connected : t.offline} · {player.language.toUpperCase()}</p></div><div className="col-span-2 sm:col-span-1 flex gap-2"><select value={characterId} onChange={(e) => act("assign", { playerId: player.id, characterId: e.target.value })}><option value="">{t.unassigned}</option>{s.characters.filter((character) => !character.optional || s.game.player_count === 7).map((character) => <option key={character.id} value={character.id}>{character.name[lang === "me" ? "me" : "en"]}</option>)}</select>{player.connected && <button className="btn btn-ghost shrink-0" onClick={() => confirm(`${player.display_name}: ${t.disconnect}?`) && act("disconnect_player", { playerId: player.id })}>{t.disconnect}</button>}</div></div> })}</div>
        </Panel>
        <Panel title={t.evidence}><div className="space-y-3">{s.catalog.map((item) => { const live = s.releases.some((release) => release.evidence_id === item.id); return <div key={item.id} className="border-t rule pt-3 grid grid-cols-[72px_1fr_auto] gap-3 items-center"><ArchivePhoto kind="evidence" index={item.order} label={item.title[lang === "me" ? "me" : "en"]} className="w-[72px] aspect-square" /><div><p className="eyebrow">{item.code} · {item.type}</p><b>{item.title[lang === "me" ? "me" : "en"]}</b></div><button className={`btn ${live ? "btn-ghost" : ""}`} onClick={() => act(live ? "retract" : "reveal", { evidenceId: item.id, targetCharacterSlug: item.targetSlug })}>{live ? t.retract : item.targetSlug ? t.sendPrivate : t.reveal}</button></div> })}</div></Panel>
        <Panel title={t.messages}><MessageComposer players={s.players} send={(payload) => act("message", payload)} t={t} /></Panel>
      </div>
    </main>
  );
}

function OperatorLanguage({ value, onChange }: { value: OperatorLang; onChange: (lang: OperatorLang) => void }) {
  return <div className="flex border border-[#aaa18f] text-xs font-bold h-fit">{(["ko", "en", "me"] as const).map((lang) => <button key={lang} type="button" className={`px-3 py-2 ${value === lang ? "bg-[#171714] text-white" : ""}`} onClick={() => onChange(lang)}>{lang === "ko" ? "한" : lang === "en" ? "EN" : "CG"}</button>)}</div>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <section className="paper p-6"><h2 className="serif text-3xl mb-5">{title}</h2>{children}</section>; }

function AutoCountdown({ progress, running, t }: { progress: NonNullable<State["autoProgress"]>; running: boolean; t: typeof operatorUi[OperatorLang] }) {
  const [remaining, setRemaining] = useState(progress.remainingSeconds);
  useEffect(() => { setRemaining(progress.remainingSeconds); }, [progress.remainingSeconds, progress.nextKey]);
  useEffect(() => { if (!running || progress.complete) return; const timer = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000); return () => clearInterval(timer); }, [running, progress.complete, progress.nextKey]);
  if (progress.complete) return <p className="mt-4 border-y rule py-3 text-sm font-bold">{t.complete}</p>;
  const label = progress.nextKind === "evidence" ? t.eventEvidence : progress.nextKind === "message" ? t.eventMessage : t.eventStatus;
  const minutes = Math.floor(remaining / 60), seconds = remaining % 60;
  return <div className="mt-4 border-y rule py-3"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow">{t.nextEvent}</p><p className="font-bold mt-1">{label}</p></div><time className="font-mono text-2xl tabular-nums">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</time></div>{(progress.total || 0) > 0 && <p className="text-xs mt-2">{progress.votes}/{progress.total} {t.agreement}</p>}{progress.waitingForConsensus && <p className="text-xs text-amber-800 mt-1">{t.grace}</p>}</div>;
}

function MessageComposer({ players, send, t }: { players: State["players"]; send: (payload: Record<string, unknown>) => void; t: typeof operatorUi[OperatorLang] }) {
  const [en, setEn] = useState(messageTemplates[0].en); const [me, setMe] = useState(messageTemplates[0].me); const [target, setTarget] = useState("");
  return <div className="space-y-4"><div><label>{t.template}</label><select className="mt-2" onChange={(event) => { const message = messageTemplates[Number(event.target.value)]; setEn(message.en); setMe(message.me); }}>{messageTemplates.map((message, index) => <option key={index} value={index}>{message.en}</option>)}</select></div><div><label>{t.english}</label><textarea value={en} onChange={(event) => setEn(event.target.value)} className="mt-2" /></div><div><label>{t.montenegrin}</label><textarea value={me} onChange={(event) => setMe(event.target.value)} className="mt-2" /></div><div><label>{t.audience}</label><select value={target} onChange={(event) => setTarget(event.target.value)} className="mt-2"><option value="">{t.everyone}</option>{players.map((player) => <option value={player.id} key={player.id}>{player.display_name}</option>)}</select></div><button className="btn w-full" onClick={() => send({ bodyEn: en, bodyMe: me, targetPlayerId: target || null })}>{t.send}</button></div>;
}
