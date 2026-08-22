import { NextResponse } from "next/server";
import { characters } from "@/content/blackwood/characters";
import { player } from "@/lib/auth";
import { setAutoMode } from "@/lib/autodirector";
import { admin } from "@/lib/supabase/admin";

export async function POST() {
  try {
    const current = await player();
    if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = admin();
    const { data: host } = await db.from("players").select("is_host").eq("id", current.id).single();
    if (!host?.is_host) return NextResponse.json({ error: "Only the room host can start the game." }, { status: 403 });
    const { data: game } = await db.from("games").select("status").eq("id", current.game_id).single();
    if (game?.status !== "lobby") return NextResponse.json({ error: "This game has already started." }, { status: 409 });
    const { data: players, error: playersError } = await db.from("players").select("id").eq("game_id", current.game_id).eq("connected", true).order("created_at");
    if (playersError) throw playersError;
    const count = players?.length || 0;
    if (count < 6) return NextResponse.json({ error: "At least 6 players are required." }, { status: 409 });
    if (count > 7) return NextResponse.json({ error: "A maximum of 7 players is allowed." }, { status: 409 });
    const pool = characters.filter((character) => !character.optional || count === 7).map((character) => character.id).sort(() => Math.random() - .5);
    await db.from("character_assignments").delete().eq("game_id", current.game_id);
    const { error: assignmentError } = await db.from("character_assignments").insert(players!.map((entry, index) => ({ game_id: current.game_id, player_id: entry.id, character_id: pool[index] })));
    if (assignmentError) throw assignmentError;
    const { error: gameError } = await db.from("games").update({ player_count: count, characters_enabled: true }).eq("id", current.game_id);
    if (gameError) throw gameError;
    await setAutoMode(current.game_id, "standard");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to start game." }, { status: 500 });
  }
}
