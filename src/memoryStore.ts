export interface MemoryItem{id:string;text:string;createdAt:number;updatedAt:number}
const KEY='sara.memories.v1';
export function getMemories():MemoryItem[]{try{return JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('chibi.memories.v1')||'[]')}catch{return []}}
export function saveMemory(text:string):MemoryItem{const now=Date.now(),item={id:crypto.randomUUID(),text:text.trim(),createdAt:now,updatedAt:now};localStorage.setItem(KEY,JSON.stringify([item,...getMemories()]));return item}
export function updateMemory(id:string,text:string){localStorage.setItem(KEY,JSON.stringify(getMemories().map(x=>x.id===id?{...x,text,updatedAt:Date.now()}:x)))}
export function deleteMemory(id:string){localStorage.setItem(KEY,JSON.stringify(getMemories().filter(x=>x.id!==id)))}
export function wipeMemories(){localStorage.removeItem(KEY);localStorage.removeItem('chibi.memories.v1')}
export function looksLikeMemoryCommand(s:string){return /(ise save kar lo|memory me daal do|yaad rakhna|remember this|save this)/i.test(s)}
