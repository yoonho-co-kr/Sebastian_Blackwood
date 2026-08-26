import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { sign } from "@/lib/session";
import { asGender,errorMessage,normalizePlayerName,randomPortraitIndex } from "@/lib/player-profile";

const makeCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

export async function POST(request: Request) {
  try {
    const { name, gender, language, playerCount } = await request.json();
    const displayName = normalizePlayerName(name),selectedGender=asGender(gender);
    if (!displayName) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
    if (!selectedGender) return NextResponse.json({ error: "Select your gender." }, { status: 400 });
    const db = admin();
    let joinCode = makeCode();
    for (let attempt = 0; attempt < 4; attempt++) {
      const { data } = await db.from("games").select("id").eq("join_code", joinCode).maybeSingle();
      if (!data) break;
      joinCode = makeCode();
    }
    const scenarioMode = playerCount === 5 || playerCount === 7 ? playerCount : 6;
    const { data: game, error: gameError } = await db.from("games").insert({ join_code: joinCode, status: "lobby", player_count: scenarioMode, scenario_mode: scenarioMode }).select("id,join_code").single();
    if (gameError) throw gameError;
    const token = randomUUID();
    const { data: player, error: playerError } = await db.from("players").insert({ game_id: game.id, display_name: displayName, gender:selectedGender, portrait_index:randomPortraitIndex(), session_token: token, language: language === "me" ? "me" : "en", connected: true, is_host: true }).select("id").single();
    if (playerError) {
      await db.from("games").delete().eq("id", game.id);
      throw playerError;
    }
    const response = NextResponse.json({ ok: true, code: game.join_code });
    response.cookies.set("blackwood_player", sign(`${player.id}:${token}`), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 });
    return response;
  } catch (error) {
    const message=errorMessage(error,"Unable to create game.");
    console.error("create-game failed",error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
