import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { asGender,errorMessage,normalizePlayerName,randomPortraitIndex } from "@/lib/player-profile";
import { sign } from "@/lib/session";

export async function POST(req:Request){
 try{
  const {code,name,gender,language}=await req.json(),displayName=normalizePlayerName(name),selectedGender=asGender(gender);
  if(!/^[A-Z0-9]{6}$/.test(code)||!displayName)return NextResponse.json({error:"Check the code and name."},{status:400});
  if(!selectedGender)return NextResponse.json({error:"Select your gender."},{status:400});
  const db=admin(),{data:g}=await db.from("games").select("id,status,scenario_mode,player_count").eq("join_code",code).single();
  if(!g)return NextResponse.json({error:"That gathering could not be found."},{status:404});
  if(g.status!=="lobby")return NextResponse.json({error:"This game has already started."},{status:409});
  const limit=g.scenario_mode||g.player_count||6,{count}=await db.from("players").select("id",{count:"exact",head:true}).eq("game_id",g.id).eq("connected",true);
  if((count||0)>=limit)return NextResponse.json({error:"This room is full."},{status:409});
  const token=randomUUID(),{data:p,error}=await db.from("players").insert({game_id:g.id,display_name:displayName,gender:selectedGender,portrait_index:randomPortraitIndex(),session_token:token,language:language==="me"?"me":"en",connected:true}).select("id").single();
  if(error)throw error;
  const res=NextResponse.json({ok:true});
  res.cookies.set("blackwood_player",sign(`${p.id}:${token}`),{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:60*60*24});
  return res;
 }catch(e){const message=errorMessage(e,"Unable to join.");console.error("join-game failed",e);return NextResponse.json({error:message},{status:500})}
}
