import { castIds,scenarioCharacters,scenarioEvidence,scenarioSolution,scenarioTimeline } from "../content/blackwood/scenario";
import type { PlayerCountMode } from "../content/blackwood/types";
import { validateRoster } from "../lib/roster";

function check(value:unknown,message:string):asserts value{
 if(!value)throw new Error(message);
}

type Release={evidenceId:string;targetPlayerId:string|null};

function simulate(mode:PlayerCountMode){
 const players=castIds[mode].map((characterId,index)=>({id:`${mode}p${index+1}`,characterId}));
 const assignments=players.map(player=>({player_id:player.id,character_id:player.characterId}));
 validateRoster(mode,players.map(player=>player.id),assignments);

 const characters=scenarioCharacters(mode),catalog=scenarioEvidence(mode),timeline=scenarioTimeline(mode);
 check(timeline[0]?.kind==="status"&&timeline[0].status==="active",`${mode}-player playthrough does not start in the active phase`);
 check(timeline.every((event,index)=>index===0||event.minute>=timeline[index-1].minute),`${mode}-player standard timeline moves backwards`);
 check(timeline.every((event,index)=>index===0||event.demoSecond>=timeline[index-1].demoSecond),`${mode}-player demo timeline moves backwards`);
 const catalogById=new Map(catalog.map(item=>[item.id,item]));
 const releases:Release[]=[];
 let status="lobby";
 for(const event of timeline){
  if(event.kind==="status")status=event.status;
  if(event.kind!=="evidence")continue;
  const item=catalogById.get(event.evidenceId);
  check(item,`${mode}-player timeline references missing evidence ${event.evidenceId}`);
  const target=event.targetSlug?players.find(player=>player.characterId===event.targetSlug):undefined;
  check(!event.targetSlug||target,`${mode}-player private evidence has no assigned target: ${event.targetSlug}`);
  check(item.targetSlug===event.targetSlug,`${mode}-player catalog/timeline audience mismatch for ${item.id}`);
  releases.push({evidenceId:item.id,targetPlayerId:target?.id??null});
 }

 check(status==="final_accusation",`${mode}-player playthrough never reaches final accusation`);
 check(releases.length===catalog.length,`${mode}-player playthrough does not release the full evidence catalog`);
 const publicCatalog=catalog.filter(item=>!item.targetSlug);
 check(new Set(publicCatalog.map(item=>item.code)).size===publicCatalog.length,`${mode}-player public evidence codes are not unique`);

 const playerViews=players.map(player=>{
  const dossier=characters.find(character=>character.id===player.characterId);
  check(dossier,`${mode}-player assignment has no dossier for ${player.characterId}`);
  const evidence=releases.filter(release=>release.targetPlayerId===null||release.targetPlayerId===player.id).map(release=>catalogById.get(release.evidenceId)!);
  const leaked=evidence.filter(item=>item.targetSlug&&item.targetSlug!==player.characterId);
  check(leaked.length===0,`${mode}-player ${player.characterId} received another role's private evidence`);
  return {characterId:player.characterId,evidenceCount:evidence.length,privateCount:evidence.filter(item=>item.type==="PRIVATE").length};
 });

 const publicCount=publicCatalog.length;
 for(const view of playerViews)check(view.evidenceCount===publicCount+view.privateCount,`${mode}-player ${view.characterId} evidence count is inconsistent`);
 const solution=JSON.stringify(scenarioSolution(mode));
 for(const absent of (["julian","mara"] as const).filter(id=>!castIds[mode].includes(id)))check(!new RegExp(absent,"i").test(solution),`${mode}-player solution mentions absent ${absent}`);
 check(castIds[mode].includes("adrian"),`${mode}-player accusation list omits the culprit`);

 return {mode,events:timeline.length,releases:releases.length,publicEvidence:publicCount,playerViews};
}

for(const mode of [5,6,7] as const){
 const result=simulate(mode);
 console.log(JSON.stringify(result));
}
console.log("Complete 5/6/7-player playthrough simulations passed.");
