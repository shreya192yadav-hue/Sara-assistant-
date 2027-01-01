export type Mood='happy'|'calm'|'thinking'|'concerned'|'sleepy';
export type Action='idle'|'roam'|'sit'|'wave'|'talk'|'think'|'sleepy'|'concerned';
export interface BrainConfig{provider:'gemini'|'ollama';model:string;ollamaUrl:string;systemPrompt:string;temperature:number}
export interface ChatReply{text:string;mood:Mood;action:Action}
