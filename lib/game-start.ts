import { asMode } from "@/content/blackwood/scenario";
import { admin } from "@/lib/supabase/admin";
import { validateRoster } from "@/lib/roster";

export async function validateGameStart(gameId:string){
 const db=admin();
 const {data:game,error:gameError}=await db.from("games").select("status,scenario_mode,player_count").eq("id",gameId).single();
 if(gameError)throw gameError;
 if(game.status!=="lobby")throw new Error("This game's scenario mode is locked because play has already started.");
 const mode=asMode(game.scenario_mode??game.player_count);
 const [{data:players,error:playersError},{data:assignments,error:assignmentsError}]=await Promise.all([
  db.from("players").select("id").eq("game_id",gameId).eq("connected",true),
  db.from("character_assignments").select("player_id,character_id").eq("game_id",gameId),
 ]);
 if(playersError)throw playersError;if(assignmentsError)throw assignmentsError;
 validateRoster(mode,(players||[]).map(player=>player.id),assignments||[]);
 return {mode,players:players||[]};
}
