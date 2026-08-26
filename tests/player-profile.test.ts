import { scenarioCharacters,scenarioEvidence,scenarioSolution } from "../content/blackwood/scenario";
import { asGender,errorMessage,normalizePlayerName,personalize,personalizeCharacter,personalizeEvidence,randomPortraitIndex } from "../lib/player-profile";

function check(value:unknown,message:string):asserts value{if(!value)throw new Error(message)}

check(normalizePlayerName("  jOhN   sMiTh  ")==="John Smith","first and last names are title-cased");
check(normalizePlayerName("ana-mARIA o'NEIL")==="Ana-Maria O'Neil","hyphenated and apostrophe names are title-cased");
check(asGender("male")==="male"&&asGender("female")==="female"&&asGender("other")===null,"gender validation is strict");
check(errorMessage({message:"database detail"},"fallback")==="database detail","Supabase-style error messages are preserved");
for(let index=0;index<100;index++)check(randomPortraitIndex()>=0&&randomPortraitIndex()<=6,"portrait index stays in the seven-image set");

const names={charlotte:"Alice Stone",adrian:"Boris Novak",evelyn:"Clara Reed",julian:"Dmitri Cole",helena:"Elena Frost",lucien:"Felix Ward",mara:"Greta Lane"};
for(const mode of [5,6,7] as const){
 const characters=scenarioCharacters(mode).map(character=>personalizeCharacter(character,names[character.id as keyof typeof names],names));
 const evidence=scenarioEvidence(mode).map(item=>personalizeEvidence(item,names));
 const solution=personalize(scenarioSolution(mode),names);
 const payload=JSON.stringify({characters,evidence,solution});
 for(const character of characters)check(character.name.en===names[character.id as keyof typeof names],`${mode}-player character uses the entrant's name`);
 for(const canonical of ["Charlotte Blackwood","Adrian Voss","Evelyn Vale","Julian Cross","Dr. Helena Moreau","Lucien Hart","Mara Bell"])check(!payload.includes(canonical),`${mode}-player personalized payload leaks ${canonical}`);
}
console.log("Player profile and personalized-story checks passed.");
