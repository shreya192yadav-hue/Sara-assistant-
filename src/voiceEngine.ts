export type VoiceCallbacks={onText:(text:string)=>void;onState?:(s:'listening'|'speaking'|'idle'|'unsupported')=>void;onError?:(e:Error)=>void};
type SRResult={transcript:string;isFinal:boolean};
type SRLike={continuous:boolean;interimResults:boolean;lang:string;onresult:((e:any)=>void)|null;onerror:((e:any)=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void};
/** Web Speech recognition support differs by browser. Constraints below apply to getUserMedia capture; browser SR may use its own capture pipeline. */
export class VoiceEngine {
 private recognition:SRLike|null=null; private stream:MediaStream|null=null; private audioCtx:AudioContext|null=null; private raf=0; private active=false; private speaking=false; private lastFinal='';
 constructor(private cb:VoiceCallbacks){}
 async start(){const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;if(!SR){this.cb.onState?.('unsupported');throw new Error('Speech recognition is not supported in this WebView/browser. Use a supported browser or connect a speech-to-text service.');}
 try{this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false}); this.audioCtx=new AudioContext(); const source=this.audioCtx.createMediaStreamSource(this.stream); const analyser=this.audioCtx.createAnalyser();analyser.fftSize=512;source.connect(analyser);this.active=true;this.runVad(analyser);
 const rec:SRLike=new SR();rec.continuous=true;rec.interimResults=true;rec.lang=navigator.language||'en-US';rec.onresult=(e:any)=>{let final='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0]?.transcript?.trim();if(e.results[i].isFinal&&t)final+=t+' ';}final=final.trim();if(final&&final!==this.lastFinal){this.lastFinal=final;this.cb.onText(final);}};rec.onerror=(e:any)=>this.cb.onError?.(new Error(e.error||'Speech recognition error'));rec.onend=()=>{if(this.active&&!this.speaking){try{rec.start()}catch{}}};this.recognition=rec;rec.start();this.cb.onState?.('listening');
 }catch(e){this.stop();this.cb.onError?.(e instanceof Error?e:new Error(String(e)));throw e;}}
 private runVad(analyser:AnalyserNode){const data=new Uint8Array(analyser.fftSize);const tick=()=>{if(!this.active)return;analyser.getByteTimeDomainData(data);let sum=0;for(const x of data){const v=(x-128)/128;sum+=v*v;}const rms=Math.sqrt(sum/data.length);if(rms>0.025)this.cb.onState?.('listening');this.raf=requestAnimationFrame(tick);};tick();}
 /** Call when TTS starts so recognizer pauses; call endSpeaking after playback. */
 beginSpeaking(){this.speaking=true;try{this.recognition?.stop()}catch{}this.cb.onState?.('speaking');}
 endSpeaking(){this.speaking=false;if(this.active){try{this.recognition?.start()}catch{}this.cb.onState?.('listening');}}
 stop(){this.active=false;cancelAnimationFrame(this.raf);try{this.recognition?.abort()}catch{}this.recognition=null;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;void this.audioCtx?.close();this.audioCtx=null;this.cb.onState?.('idle');}
}
/** Speaker-lock hook: wire an opt-in, on-device speaker verification model here. Browser VAD/noise suppression do NOT identify the speaker. */
export async function verifySpeaker(_audio:Float32Array,_enrolledVoiceprint?:Float32Array):Promise<boolean>{return true;}
