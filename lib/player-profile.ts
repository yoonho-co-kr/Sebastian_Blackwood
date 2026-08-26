import type { Character,Evidence,Localized } from "../content/blackwood/types";

export type Gender="male"|"female";

export function normalizePlayerName(value:unknown){
 return String(value??"").trim().replace(/\s+/g," ").split(" ").map(word=>word.split(/([-'])/).map(part=>/^[-']$/.test(part)?part:part?part.charAt(0).toLocaleUpperCase()+part.slice(1).toLocaleLowerCase():part).join("")).join(" ").slice(0,40);
}

export function asGender(value:unknown):Gender|null{return value==="male"||value==="female"?value:null}
export function randomPortraitIndex(){return Math.floor(Math.random()*7)}
export function errorMessage(error:unknown,fallback:string){
 if(error instanceof Error&&error.message)return error.message;
 if(error&&typeof error==="object"&&"message" in error&&typeof error.message==="string"&&error.message)return error.message;
 return fallback;
}

const canonicalNames:Record<string,string[]>={
 charlotte:["Charlotte Blackwood","Charlotteinog","Charlotteini","Charlottein","Charlotte"],
 adrian:["Adrian Voss","Adrianovih","Adrianovog","Adrianova","Adrianove","Adrianovi","Adrianov","Adrianu","Adriana","Adrian"],
 evelyn:["Evelyn Vale","Evelyninog","Evelynina","Evelynin","Evelyn"],
 julian:["Julian Cross","Julianova","Julianove","Julianov","Julianu","Juliana","Julian"],
 helena:["Dr. Helena Moreau","Dr Helena Moreau","Helenini","Helenina","Helenino","Helenu","Helena"],
 lucien:["Lucien Hart","Lucienovim","Lucienova","Lucienove","Lucienov","Lucienu","Luciena","Lucien"],
 mara:["Mara Bell","Marina","Marinu","Mari","Mare","Mara"],
};

function replaceText(text:string,names:Record<string,string>){
 const pairs=Object.entries(names).flatMap(([characterId,playerName])=>(canonicalNames[characterId]??[]).map(name=>[name,playerName] as const)).sort((a,b)=>b[0].length-a[0].length);
 if(!pairs.length)return text;
 const replacements=new Map(pairs),pattern=pairs.map(([canonical])=>canonical.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|");
 return text.replace(new RegExp(`\\b(?:${pattern})\\b`,"g"),match=>replacements.get(match)??match);
}

export function personalize<T>(value:T,names:Record<string,string>):T{
 if(typeof value==="string")return replaceText(value,names) as T;
 if(Array.isArray(value))return value.map(item=>personalize(item,names)) as T;
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,personalize(item,names)])) as T;
 return value;
}

export function personalizeCharacter(character:Character,displayName:string,names:Record<string,string>):Character{
 const result=personalize(character,names);
 return {...result,name:{en:displayName,me:displayName}};
}

export function personalizeEvidence(item:Evidence,names:Record<string,string>){return personalize(item,names)}
export function playerLocalizedName(displayName:string):Localized{return {en:displayName,me:displayName}}
