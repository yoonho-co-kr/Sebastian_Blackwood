import { NextResponse } from "next/server";
import { player } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";

export async function GET(){
 const current=await player();
 if(!current)return NextResponse.json({resumable:false});
 const {data:game}=await admin().from("games").select("status").eq("id",current.game_id).single();
 if(!game||game.status==="completed")return NextResponse.json({resumable:false});
 return NextResponse.json({resumable:true,path:current.is_host&&game.status==="lobby"?"/host":"/game",name:current.display_name,status:game.status});
}
