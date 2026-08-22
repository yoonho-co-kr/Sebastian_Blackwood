import { NextResponse } from "next/server";
import { asMode,scenarioCharacters,scenarioEvidence,scenarioSolution } from "@/content/blackwood/scenario";
import { player } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { advanceAuto,playerAutoProgress } from "@/lib/autodirector";
export async function GET(){try{
 const p=await player();if(!p)return NextResponse.json({error:"Unauthorized"},{status:401});
 await advanceAuto(p.game_id);const autoProgress=await playerAutoProgress(p.game_id,p.id);const db=admin();
 const [{data:g},{data:a},{data:rels},{data:msgs},{data:vote},{count:playerCount}]=await Promise.all([
  db.from("games").select("status,characters_enabled,solution_revealed,player_count,scenario_mode,join_code").eq("id",p.game_id).single(),
  db.from("character_assignments").select("character_id").eq("game_id",p.game_id).eq("player_id",p.id).maybeSingle(),
  db.from("evidence_releases").select("evidence_id,audience_type,target_player_id,released_at").eq("game_id",p.game_id).order("released_at"),
  db.from("messages").select("id,body_en,body_me,sent_at,audience_type,target_player_id").eq("game_id",p.game_id).order("sent_at",{ascending:false}),
  db.from("accusations").select("id").eq("player_id",p.id).maybeSingle(),
  db.from("players").select("id",{count:"exact",head:true}).eq("game_id",p.game_id).eq("connected",true),
 ]);
 const mode=asMode(g?.scenario_mode??g?.player_count),activeCharacters=scenarioCharacters(mode),catalog=scenarioEvidence(mode);
 const allowedR=(rels||[]).filter(release=>release.audience_type==="all"||release.target_player_id===p.id),allowedM=(msgs||[]).filter(message=>message.audience_type==="all"||message.target_player_id===p.id),character=activeCharacters.find(entry=>entry.id===a?.character_id);
 return NextResponse.json({autoProgress,player:{id:p.id,name:p.display_name,language:p.language,isHost:p.is_host},game:{...g,scenarioMode:mode,connectedPlayers:playerCount||0},activeSuspects:activeCharacters.map(entry=>({id:entry.id,name:entry.name})),character:g?.characters_enabled&&character?{id:character.id,name:character.name,role:character.role,sections:character.sections}:null,evidence:allowedR.map(release=>{const item=catalog.find(entry=>entry.id===release.evidence_id);return item?{...item,releasedAt:release.released_at}:null}).filter(item=>item!==null),messages:allowedM,submitted:!!vote,solution:g?.solution_revealed?scenarioSolution(mode):null});
}catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Unable to load."},{status:500})}}
