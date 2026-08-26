import { cookies } from "next/headers";import { verify } from "./session";import { admin } from "./supabase/admin";
export async function operator(){return verify((await cookies()).get("blackwood_operator")?.value)==="operator"}
export async function player(){const raw=verify((await cookies()).get("blackwood_player")?.value);if(!raw)return null;const [id,token]=raw.split(":");const {data}=await admin().from("players").select("id,game_id,display_name,gender,portrait_index,language,connected,is_host").eq("id",id).eq("session_token",token).eq("connected",true).single();return data}
