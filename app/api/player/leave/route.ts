import { NextResponse } from "next/server";
import { player } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";

export async function POST(){
 const current=await player();
 if(!current)return NextResponse.json({error:"Unauthorized"},{status:401});
 const db=admin();
 const {data:game}=await db.from("games").select("status").eq("id",current.game_id).single();
 if(!game)return NextResponse.json({error:"Game not found."},{status:404});
 if(game.status!=="lobby")return NextResponse.json({error:"The game has already started."},{status:409});
 const {error}=current.is_host
  ?await db.from("games").delete().eq("id",current.game_id)
  :await db.from("players").update({connected:false}).eq("id",current.id);
 if(error)return NextResponse.json({error:error.message},{status:400});
 const response=NextResponse.json({ok:true,roomClosed:current.is_host});
 response.cookies.set("blackwood_player","",{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:0});
 return response;
}
