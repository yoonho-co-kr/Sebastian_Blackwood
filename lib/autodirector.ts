import { asMode, scenarioTimeline } from "@/content/blackwood/scenario";
import type { TimelineEvent } from "@/content/blackwood/timeline";
import { admin } from "@/lib/supabase/admin";

type AutoGame = {
  id: string;
  auto_mode: "manual" | "standard" | "demo";
  auto_started_at: string | null;
  auto_elapsed_seconds: number;
  player_count: number;
  scenario_mode?: number;
};

const dueAt = (event: TimelineEvent, mode: AutoGame["auto_mode"]) =>
  mode === "demo" ? event.demoSecond : event.minute * 60;

const canConsent = (event: TimelineEvent) => event.kind === "evidence" || event.kind === "message";

async function consentCounts(gameId: string, eventKey: string) {
  const db = admin();
  const [{ count: votes }, { count: total }] = await Promise.all([
    db.from("game_events").select("id", { count: "exact", head: true }).eq("game_id", gameId).like("event_type", `consent:${eventKey}:%`),
    db.from("players").select("id", { count: "exact", head: true }).eq("game_id", gameId).eq("connected", true),
  ]);
  return { votes: votes || 0, total: total || 0 };
}

async function execute(gameId: string, event: TimelineEvent, allowMissingTarget = false) {
  const db = admin();
  let error: { message: string } | null = null;
  if (event.kind === "evidence") {
    let targetPlayerId: string | null = null;
    if (event.targetSlug) {
      const { data: assignment, error: assignmentError } = await db.from("character_assignments").select("player_id").eq("game_id", gameId).eq("character_id", event.targetSlug).maybeSingle();
      if (assignmentError) throw new Error(assignmentError.message);
      if (!assignment) {
        if (allowMissingTarget) return;
        throw new Error(`No player is assigned to ${event.targetSlug}.`);
      }
      targetPlayerId = assignment.player_id;
    }
    ({ error } = await db.from("evidence_releases").insert({ game_id: gameId, evidence_id: event.evidenceId, audience_type: targetPlayerId ? "player" : "all", target_player_id: targetPlayerId }));
  } else if (event.kind === "message") {
    ({ error } = await db.from("messages").insert({ game_id: gameId, audience_type: "all", target_player_id: null, body_en: event.message.en, body_me: event.message.me }));
  } else {
    ({ error } = await db.from("games").update({ status: event.status }).eq("id", gameId));
  }
  if (error) throw new Error(error.message);
}

export async function advanceAuto(gameId: string, forceNext = false) {
  const db = admin();
  const { data: game } = await db.from("games").select("id,auto_mode,auto_started_at,auto_elapsed_seconds,player_count,scenario_mode").eq("id", gameId).single<AutoGame>();
  if (!game || game.auto_mode === "manual") return;
  const { data: markers } = await db.from("game_events").select("event_type").eq("game_id", gameId).like("event_type", "auto:%");
  const completed = new Set((markers || []).map((x) => x.event_type.slice(5)));
  const elapsed = game.auto_elapsed_seconds + (game.auto_started_at ? Math.max(0, (Date.now() - new Date(game.auto_started_at).getTime()) / 1000) : 0);
  const pending = scenarioTimeline(asMode(game.scenario_mode ?? game.player_count)).filter((event) => !completed.has(event.key));
  const due: TimelineEvent[] = [];
  if (forceNext) due.push(...pending.slice(0, 1));
  else for (const event of pending) {
    const scheduled = dueAt(event, game.auto_mode);
    if (scheduled > elapsed) continue;
    if (canConsent(event)) {
      const consent = await consentCounts(gameId, event.key);
      if (consent.total > 0 && consent.votes >= consent.total) due.push(event);
      else if (elapsed >= scheduled + 30) due.push(event);
    } else due.push(event);
  }
  for (const event of due) {
    const marker = `auto:${event.key}`;
    const { error: claimError } = await db.from("game_events").insert({ game_id: gameId, event_type: marker });
    if (claimError) continue;
    try {
      await execute(gameId, event, game.auto_mode === "demo");
    } catch (error) {
      await db.from("game_events").delete().eq("game_id", gameId).eq("event_type", marker);
      throw error;
    }
  }
}

export async function getAutoProgress(gameId: string) {
  const db = admin();
  const { data: game } = await db.from("games").select("id,auto_mode,auto_started_at,auto_elapsed_seconds,player_count,scenario_mode").eq("id", gameId).single<AutoGame>();
  if (!game || game.auto_mode === "manual") return null;
  const { data: markers } = await db.from("game_events").select("event_type").eq("game_id", gameId).like("event_type", "auto:%");
  const completed = new Set((markers || []).map((item) => item.event_type.slice(5)));
  const next = scenarioTimeline(asMode(game.scenario_mode ?? game.player_count)).find((event) => !completed.has(event.key));
  if (!next) return { complete: true, paused: !game.auto_started_at, remainingSeconds: 0, nextKind: null, nextKey: null };
  const elapsed = game.auto_elapsed_seconds + (game.auto_started_at ? Math.max(0, (Date.now() - new Date(game.auto_started_at).getTime()) / 1000) : 0);
  const consent = canConsent(next) ? await consentCounts(gameId, next.key) : { votes: 0, total: 0 };
  const scheduled = dueAt(next, game.auto_mode);
  const unanimous = consent.total > 0 && consent.votes >= consent.total;
  const waitingForConsensus = canConsent(next) && !unanimous && elapsed >= scheduled;
  return {
    complete: false,
    paused: !game.auto_started_at,
    remainingSeconds: unanimous ? 0 : Math.max(0, Math.ceil((waitingForConsensus ? scheduled + 30 : scheduled) - elapsed)),
    nextKind: next.kind,
    nextKey: next.key,
    votes: consent.votes,
    total: consent.total,
    waitingForConsensus,
  };
}

export async function consentToNext(gameId: string, playerId: string) {
  const progress = await getAutoProgress(gameId);
  if (!progress || progress.complete || !progress.nextKey || progress.nextKind === "status") throw new Error("There is no upcoming evidence or message to approve.");
  const db = admin();
  const marker = `consent:${progress.nextKey}:${playerId}`;
  const { error } = await db.from("game_events").insert({ game_id: gameId, event_type: marker });
  if (error && error.code !== "23505") throw new Error(error.message);
  const consent = await consentCounts(gameId, progress.nextKey);
  if (consent.total > 0 && consent.votes >= consent.total) await advanceAuto(gameId, true);
}

export async function playerAutoProgress(gameId: string, playerId: string) {
  const progress = await getAutoProgress(gameId);
  if (!progress || progress.complete || !progress.nextKey) return progress;
  const { count } = await admin().from("game_events").select("id", { count: "exact", head: true }).eq("game_id", gameId).eq("event_type", `consent:${progress.nextKey}:${playerId}`);
  return { ...progress, selfVoted: (count || 0) > 0, nextKey: undefined };
}

export async function finalizeAccusationsIfReady(gameId: string) {
  const db = admin();
  const { data: game } = await db.from("games").select("status,solution_revealed").eq("id", gameId).single();
  if (!game || game.status !== "final_accusation" || game.solution_revealed) return false;
  const [{ data: players }, { data: accusations }, { data: finalMarker }] = await Promise.all([
    db.from("players").select("id").eq("game_id", gameId).eq("connected", true),
    db.from("accusations").select("player_id").eq("game_id", gameId),
    db.from("game_events").select("created_at").eq("game_id", gameId).eq("event_type", "auto:final").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const submitted = new Set((accusations || []).map((entry) => entry.player_id));
  const connected = players || [];
  const everyoneSubmitted = connected.length > 0 && connected.every((entry) => submitted.has(entry.id));
  const timedOut = !!finalMarker?.created_at && Date.now() - new Date(finalMarker.created_at).getTime() >= 5 * 60 * 1000;
  if (!everyoneSubmitted && !timedOut) return false;
  const { error } = await db.from("games").update({ status: "completed", solution_revealed: true, auto_mode: "manual", auto_started_at: null }).eq("id", gameId).eq("status", "final_accusation");
  if (error) throw new Error(error.message);
  await db.from("game_events").insert({ game_id: gameId, event_type: "solution:auto" });
  return true;
}

export async function setAutoMode(gameId: string, mode: "standard" | "demo") {
  const db = admin();
  await db.from("game_events").delete().eq("game_id", gameId).like("event_type", "auto:%");
  await db.from("games").update({ auto_mode: mode, auto_started_at: new Date().toISOString(), auto_elapsed_seconds: 0, status: "active", characters_enabled: true }).eq("id", gameId);
  await advanceAuto(gameId);
}

export async function pauseAuto(gameId: string) {
  const db = admin();
  const { data: game } = await db.from("games").select("auto_started_at,auto_elapsed_seconds").eq("id", gameId).single();
  if (!game?.auto_started_at) return;
  const elapsed = game.auto_elapsed_seconds + Math.max(0, (Date.now() - new Date(game.auto_started_at).getTime()) / 1000);
  await db.from("games").update({ auto_started_at: null, auto_elapsed_seconds: Math.floor(elapsed) }).eq("id", gameId);
}

export async function resumeAuto(gameId: string) {
  await admin().from("games").update({ auto_started_at: new Date().toISOString() }).eq("id", gameId).neq("auto_mode", "manual");
}

export async function stopAuto(gameId: string) {
  await pauseAuto(gameId);
  await admin().from("games").update({ auto_mode: "manual", auto_started_at: null }).eq("id", gameId);
}
