import { castIds } from "../content/blackwood/scenario";
export function validateRoster(mode:5|6|7,playerIds:string[],assignments:{player_id:string;character_id:string}[]){
 if(playerIds.length<mode)throw new Error(`${mode} connected players are required.`);
 const connected=new Set(playerIds),active=assignments.filter(assignment=>connected.has(assignment.player_id)),assignedRoles=new Set(active.map(assignment=>assignment.character_id));
 if(active.length!==mode||castIds[mode].some(role=>!assignedRoles.has(role)))throw new Error(`Assign every required ${mode}-player character before starting.`);
}
