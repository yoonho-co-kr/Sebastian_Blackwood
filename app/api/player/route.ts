import { NextResponse } from "next/server";
import { asMode,scenarioCharacters,scenarioEvidence,scenarioSolution } from "@/content/blackwood/scenario";
import { dossierLabels } from "@/content/blackwood/characters";
import { player } from "@/lib/auth";
import { advanceAuto,finalizeAccusationsIfReady,playerAutoProgress } from "@/lib/autodirector";
import { personalize,personalizeCharacter,personalizeEvidence,playerLocalizedName } from "@/lib/player-profile";
import { admin } from "@/lib/supabase/admin";

export async function GET(){try{
 const p=await player();if(!p)return NextResponse.json({error:"Unauthorized"},{status:401});
 await advanceAuto(p.game_id);await finalizeAccusationsIfReady(p.game_id);const autoProgress=await playerAutoProgress(p.game_id,p.id),db=admin();
 const [{data:g},{data:assignments},{data:rels},{data:msgs},{data:vote},{data:players},{data:allAccusations}]=await Promise.all([
  db.from("games").select("status,characters_enabled,solution_revealed,player_count,scenario_mode,join_code").eq("id",p.game_id).single(),
  db.from("character_assignments").select("player_id,character_id").eq("game_id",p.game_id),
  db.from("evidence_releases").select("evidence_id,audience_type,target_player_id,released_at").eq("game_id",p.game_id).order("released_at"),
  db.from("messages").select("id,body_en,body_me,sent_at,audience_type,target_player_id").eq("game_id",p.game_id).order("sent_at",{ascending:false}),
  db.from("accusations").select("id,suspect_character_id,motive,method,timing,evidence_reasoning,unrelated_actions,submitted_at").eq("player_id",p.id).maybeSingle(),
  db.from("players").select("id,display_name,connected").eq("game_id",p.game_id),
  db.from("accusations").select("player_id,suspect_character_id").eq("game_id",p.game_id),
 ]);
 const mode=asMode(g?.scenario_mode??g?.player_count),activeCharacters=scenarioCharacters(mode),playerById=new Map((players||[]).map(entry=>[entry.id,entry]));
 const names=Object.fromEntries((assignments||[]).map(assignment=>[assignment.character_id,playerById.get(assignment.player_id)?.display_name]).filter((entry):entry is [string,string]=>typeof entry[1]==="string"));
 const ownAssignment=(assignments||[]).find(assignment=>assignment.player_id===p.id),baseCharacter=activeCharacters.find(entry=>entry.id===ownAssignment?.character_id);
 const personalizedLabels=personalize(dossierLabels,names);
 const character=baseCharacter?{...personalizeCharacter(baseCharacter,p.display_name,names),dossierLabels:personalizedLabels}:null,catalog=scenarioEvidence(mode).map(item=>personalizeEvidence(item,names));
 const allowedR=(rels||[]).filter(release=>release.audience_type==="all"||release.target_player_id===p.id),allowedM=(msgs||[]).filter(message=>message.audience_type==="all"||message.target_player_id===p.id).map(message=>({...message,body_en:personalize(message.body_en,names),body_me:personalize(message.body_me,names)}));
 const activeSuspects=activeCharacters.map(entry=>({id:entry.id,name:playerLocalizedName(names[entry.id]??entry.name.en)}));
 const connectedIds=new Set((players||[]).filter(entry=>entry.connected).map(entry=>entry.id)),connectedTotal=connectedIds.size;
 const connectedSubmitted=(allAccusations||[]).filter(entry=>connectedIds.has(entry.player_id)).length;
 const voteCounts=activeSuspects.map(suspect=>({id:suspect.id,name:suspect.name,count:(allAccusations||[]).filter(entry=>entry.suspect_character_id===suspect.id).length}));
 return NextResponse.json({autoProgress,player:{id:p.id,name:p.display_name,gender:p.gender==="female"?"female":"male",portraitIndex:Number.isInteger(p.portrait_index)?p.portrait_index:0,language:p.language,isHost:p.is_host},game:{...g,scenarioMode:mode,connectedPlayers:connectedTotal},activeSuspects,character:g?.characters_enabled&&character?character:null,dossierLabels:personalizedLabels,evidence:allowedR.map(release=>{const item=catalog.find(entry=>entry.id===release.evidence_id);return item?{...item,releasedAt:release.released_at}:null}).filter(item=>item!==null),messages:allowedM,submitted:!!vote,submissionProgress:{submitted:connectedSubmitted,total:connectedTotal},result:g?.solution_revealed?{own:vote,voteCounts,correctSuspectId:"adrian"}:null,solution:g?.solution_revealed?personalize(scenarioSolution(mode),names):null});
}catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Unable to load."},{status:500})}}
