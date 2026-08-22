import { NextResponse } from "next/server";
import { player } from "@/lib/auth";
import { consentToNext } from "@/lib/autodirector";

export async function POST() {
  const current = await player();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await consentToNext(current.game_id, current.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to record agreement." }, { status: 409 });
  }
}
