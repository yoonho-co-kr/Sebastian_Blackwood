import { autoTimeline, type TimelineEvent } from "@/content/blackwood/timeline";
import { admin } from "@/lib/supabase/admin";

type AutoGame = {
  id: string;
  auto_mode: "manual" | "standard" | "demo";
  auto_started_at: string | null;
  auto_elapsed_seconds: number;
  player_count: number;
};

const dueAt = (event: TimelineEvent, mode: AutoGame["auto_mode"]) =>
  mode === "demo" ? event.demoSecond : event.minute * 60;

async function execute(gameId: string, event: TimelineEvent) {
  const db = admin();
  let error: { message: string } | null = null;
  if (event.kind === "evidence") {
    let targetPlayerId: string | null = null;
    if (event.targetSlug) {
      const { data: assignment, error: assignmentError } = await db.from("character_assignments").select("player_id").eq("game_id", gameId).eq("character_id", event.targetSlug).maybeSingle();
      if (assignmentError) throw new Error(assignmentError.message);
      if (!assignment) {
        const { data: game } = await db.from("games").select("player_count").eq("id", gameId).single();
        if (game?.player_count === 7) throw new Error(`No player is assigned to ${event.targetSlug}.`);
        return;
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
  const { data: game } = await db.from("games").select("id,auto_mode,auto_started_at,auto_elapsed_seconds,player_count").eq("id", gameId).single<AutoGame>();
  if (!game || game.auto_mode === "manual") return;
  const { data: markers } = await db.from("game_events").select("event_type").eq("game_id", gameId).like("event_type", "auto:%");
  const completed = new Set((markers || []).map((x) => x.event_type.slice(5)));
  const elapsed = game.auto_elapsed_seconds + (game.auto_started_at ? Math.max(0, (Date.now() - new Date(game.auto_started_at).getTime()) / 1000) : 0);
  const pending = autoTimeline.filter((event) => !completed.has(event.key) && !(game.player_count === 6 && event.kind === "evidence" && event.targetSlug));
  const due = forceNext ? pending.slice(0, 1) : pending.filter((event) => dueAt(event, game.auto_mode) <= elapsed);
  for (const event of due) {
    const marker = `auto:${event.key}`;
    const { error: claimError } = await db.from("game_events").insert({ game_id: gameId, event_type: marker });
    if (claimError) continue;
    try {
      await execute(gameId, event);
    } catch (error) {
      await db.from("game_events").delete().eq("game_id", gameId).eq("event_type", marker);
      throw error;
    }
  }
}

export async function getAutoProgress(gameId: string) {
  const db = admin();
  const { data: game } = await db.from("games").select("id,auto_mode,auto_started_at,auto_elapsed_seconds,player_count").eq("id", gameId).single<AutoGame>();
  if (!game || game.auto_mode === "manual") return null;
  const { data: markers } = await db.from("game_events").select("event_type").eq("game_id", gameId).like("event_type", "auto:%");
  const completed = new Set((markers || []).map((item) => item.event_type.slice(5)));
  const next = autoTimeline.find((event) => !completed.has(event.key) && !(game.player_count === 6 && event.kind === "evidence" && event.targetSlug));
  if (!next) return { complete: true, paused: !game.auto_started_at, remainingSeconds: 0, nextKind: null, nextKey: null };
  const elapsed = game.auto_elapsed_seconds + (game.auto_started_at ? Math.max(0, (Date.now() - new Date(game.auto_started_at).getTime()) / 1000) : 0);
  return {
    complete: false,
    paused: !game.auto_started_at,
    remainingSeconds: Math.max(0, Math.ceil(dueAt(next, game.auto_mode) - elapsed)),
    nextKind: next.kind,
    nextKey: next.key,
  };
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
