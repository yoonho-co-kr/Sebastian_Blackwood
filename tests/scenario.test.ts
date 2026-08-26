import assert from "node:assert/strict";
import { castIds,scenarioCharacters,scenarioEvidence,scenarioSolution,scenarioTimeline } from "../content/blackwood/scenario";
import { validateRoster } from "../lib/roster";
for(const mode of [5,6,7] as const){
 const cast=scenarioCharacters(mode),evidence=scenarioEvidence(mode),timeline=scenarioTimeline(mode);
 assert.equal(cast.length,mode,`${mode}-player cast size`);
 assert.equal(new Set(cast.map(character=>character.id)).size,mode,`${mode}-player roles are unique`);
 assert.deepEqual(cast.map(character=>character.id),castIds[mode],`${mode}-player active cast`);
 assert.ok(evidence.length>=8,`${mode}-player evidence exists`);
 assert.ok(timeline.some(event=>event.kind==="status"&&event.status==="final_accusation"),`${mode}-player final phase exists`);
 assert.match(scenarioSolution(mode).en.body,/Adrian Voss/,`${mode}-player culprit remains Adrian`);
}
const fivePayload=JSON.stringify({characters:scenarioCharacters(5),evidence:scenarioEvidence(5),timeline:scenarioTimeline(5),solution:scenarioSolution(5)});
assert.doesNotMatch(fivePayload,/julian|Julian/i,"Julian must never leak into five-player scenario data");
assert.equal(scenarioEvidence(5).filter(item=>/^e0[0-8]$/.test(item.id)).length,9,"five-player public evidence E00-E08");
assert.equal(scenarioEvidence(5).filter(item=>item.type==="PRIVATE").length,5,"five private late revelations");
assert.equal(castIds[6].includes("mara"),false,"Mara excluded from six-player mode");
assert.equal(castIds[7].includes("mara"),true,"Mara included only in seven-player mode");
assert.doesNotMatch(JSON.stringify(scenarioSolution(6)),/mara/i,"six-player solution must not depend on absent Mara");
assert.match(scenarioSolution(7).en.body,/Mara's photograph/,"seven-player solution may use Mara's private photograph");
for(const mode of [5,6,7] as const){
 const adrian=scenarioCharacters(mode).find(character=>character.id==="adrian")!;
 assert.doesNotMatch(adrian.sections.objective.en,/uncover who altered/i,`${mode}-player Adrian objective acknowledges his own action`);
}
const fiveAdrian=scenarioCharacters(5).find(character=>character.id==="adrian")!;
assert.match(fiveAdrian.sections.guilty.en,/cream laid legal tabs/i,"five-player Adrian dossier matches the cream laid-paper evidence");
assert.doesNotMatch(fiveAdrian.sections.guilty.en,/blue cotton fibers/i,"five-player Adrian dossier does not leak the six/seven-player fiber clue");
const fivePlayers=Array.from({length:5},(_,index)=>`p${index+1}`),fiveAssignments=castIds[5].map((character_id,index)=>({player_id:fivePlayers[index],character_id}));
assert.doesNotThrow(()=>validateRoster(5,fivePlayers,fiveAssignments),"five players with unique required roles can start");
assert.throws(()=>validateRoster(5,fivePlayers.slice(0,4),fiveAssignments.slice(0,4)),/5 connected players/,"four players cannot start");
assert.throws(()=>validateRoster(5,fivePlayers,[...fiveAssignments.slice(0,4),{player_id:"p5",character_id:"julian"}]),/required 5-player character/,"Julian cannot replace a five-player role");
console.log("Scenario checks passed for 5, 6, and 7 players.");
