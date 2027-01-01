import type {BrainConfig,ChatReply} from './types';
const KEY='sara.brain.v1';
export const defaultBrain:BrainConfig={provider:'ollama',model:'llama3.2',ollamaUrl:'http://127.0.0.1:11434',systemPrompt:'You are Sara, a warm, concise chibi companion. Speak naturally and directly. Never invent facts about people. Add one [mood:...] and [action:...] tag.',temperature:0.7};
export function loadBrain():BrainConfig{try{return {...defaultBrain,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return defaultBrain}}
export function saveBrain(v:BrainConfig){localStorage.setItem(KEY,JSON.stringify(v))}
export function parseCompanionTags(raw:string):ChatReply{let mood:ChatReply['mood']='calm',action:ChatReply['action']='talk';const m=raw.match(/\[mood:(happy|calm|thinking|concerned|sleepy)\]/i);const a=raw.match(/\[action:(idle|roam|sit|wave|talk|think|sleepy|concerned)\]/i);if(m)mood=m[1].toLowerCase() as ChatReply['mood'];if(a)action=a[1].toLowerCase() as ChatReply['action'];return{text:raw.replace(/\[(?:mood|action):[^\]]+\]/gi,'').trim(),mood,action};}
export async function askBrain(prompt:string,history:{role:'user'|'model';text:string}[],brain=loadBrain()):Promise<string>{
 const signal=AbortSignal.timeout(45000);
 if(brain.provider==='gemini'){
  const apiKey=localStorage.getItem('sara.geminiKey')||'';if(!apiKey)throw new Error('Gemini key missing. Set it in Sara Settings. For production, use a backend proxy.');
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(brain.model)}:generateContent?key=${encodeURIComponent(apiKey)}`,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:brain.systemPrompt}]},contents:[...history.slice(-12).map(x=>({role:x.role,parts:[{text:x.text}]})),{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:brain.temperature}})});if(!r.ok)throw new Error(`Gemini error ${r.status}`);const j=await r.json();return j.candidates?.[0]?.content?.parts?.map((x:any)=>x.text||'').join('')||'I could not reply.';
 }
 const base=brain.ollamaUrl.replace(/\/$/,'');
 const r=await fetch(base+'/api/chat',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({model:brain.model,stream:false,messages:[{role:'system',content:brain.systemPrompt},...history.slice(-12).map(x=>({role:x.role==='model'?'assistant':'user',content:x.text})),{role:'user',content:prompt}]})});
 if(!r.ok)throw new Error(`Private LLM error ${r.status}. Check server URL, model and CORS.`);const j=await r.json();return j.message?.content||'I could not reply.';
}
