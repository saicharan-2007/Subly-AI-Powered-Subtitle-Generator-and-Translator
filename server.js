import express from "express";
import multer from "multer";
import dotenv from "dotenv";
dotenv.config();
const app=express(),PORT=process.env.PORT||3000;
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:500*1024*1024}});
app.use(express.json({limit:"2mb"}));
app.use(express.static("."));
const supaUrl=(process.env.SUPABASE_URL||"").replace(/\/$/,"");
const supaKey=process.env.SUPABASE_PUBLISHABLE_KEY||"";
app.get("/api/config",(_req,res)=>res.json({supabaseUrl:supaUrl,supabaseKey:supaKey}));
app.get("/api/health",(_req,res)=>res.json({ok:true,transcriptionConfigured:!!process.env.ASSEMBLYAI_API_KEY,translationConfigured:!!process.env.GEMINI_API_KEY,supabaseConfigured:!!(supaUrl&&supaKey)}));
async function requireUser(req,res,next){
 try{
  const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
  if(!token)return res.status(401).json({error:"Please sign in to continue."});
  if(!supaUrl||!supaKey)return res.status(500).json({error:"Supabase is not configured on the server."});
  const r=await fetch(`${supaUrl}/auth/v1/user`,{headers:{apikey:supaKey,authorization:`Bearer ${token}`}});
  const user=await r.json().catch(()=>({}));
  if(!r.ok||!user.id)return res.status(401).json({error:"Your session has expired. Please sign in again."});
  req.user=user;req.accessToken=token;next();
 }catch(e){res.status(502).json({error:"Could not verify your Supabase session."});}
}
async function supabaseRest(path,token,options={}){
 const r=await fetch(`${supaUrl}/rest/v1/${path}`,{...options,headers:{apikey:supaKey,authorization:`Bearer ${token}`,"content-type":"application/json",...(options.headers||{})}});
 const raw=await r.text();let data;try{data=raw?JSON.parse(raw):null}catch{data=raw}
 if(!r.ok)throw new Error(data?.message||data?.hint||`Supabase database request failed (${r.status})`);
 return data;
}
app.get("/api/history",requireUser,async(req,res)=>{
 try{const rows=await supabaseRest(`subtitle_history?select=id,file_name,language,caption_count,created_at&order=created_at.desc&limit=30`,req.accessToken);res.json({history:rows||[]});}
 catch(e){res.status(500).json({error:e.message});}
});
async function assemblyUpload(buffer){
 const r=await fetch("https://api.assemblyai.com/v2/upload",{method:"POST",headers:{authorization:process.env.ASSEMBLYAI_API_KEY,"content-type":"application/octet-stream"},body:buffer});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||`AssemblyAI upload failed (${r.status})`);return d.upload_url;
}
async function createTranscript(audioUrl,language){
 const body={audio_url:audioUrl,punctuate:true,format_text:true};
 if(language&&language!=="auto"){body.language_code=language;body.speech_models=["universal-2"];}else{body.language_detection=true;body.speech_models=["universal-2"];}
 const r=await fetch("https://api.assemblyai.com/v2/transcript",{method:"POST",headers:{authorization:process.env.ASSEMBLYAI_API_KEY,"content-type":"application/json"},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||`AssemblyAI request failed (${r.status})`);return d.id;
}
async function pollTranscript(id){
 const start=Date.now();while(Date.now()-start<8*60*1000){await new Promise(r=>setTimeout(r,2500));const response=await fetch(`https://api.assemblyai.com/v2/transcript/${id}`,{headers:{authorization:process.env.ASSEMBLYAI_API_KEY}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||`Transcription status failed (${response.status})`);if(data.status==="completed")return data;if(data.status==="error")throw new Error(data.error||"Transcription failed.");}throw new Error("Transcription timed out. Try a shorter media file.");
}
function wordsToSegments(words,maxWords=8){
 const out=[];let current=[];const flush=()=>{if(!current.length)return;out.push({start:current[0].start/1000,end:current.at(-1).end/1000,text:current.map(w=>w.text).join(" ")});current=[];};
 for(const word of words||[]){current.push(word);if(current.length>=maxWords||/[.!?]$/.test(word.text||""))flush();}flush();return out;
}
async function translateSegments(segments,target){
 if(!process.env.GEMINI_API_KEY)throw new Error("Translation requires GEMINI_API_KEY. Add it to .env or select Same as spoken language.");
 const out=[];for(let i=0;i<segments.length;i+=35){const batch=segments.slice(i,i+35),prompt=`Translate each subtitle string into ${target}. Keep lines concise and natural. Preserve meaning. Return only a JSON array with exactly ${batch.length} strings in order. No markdown.\n\n${JSON.stringify(batch.map(s=>s.text))}`;
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error?.message||`Gemini translation failed (${r.status})`);
  const raw=d.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";let lines;try{lines=JSON.parse(raw);}catch{throw new Error("Gemini returned invalid translation. Try again.");}
  if(!Array.isArray(lines)||lines.length!==batch.length)throw new Error("Translation response was incomplete. Try again.");batch.forEach((s,j)=>out.push({...s,text:String(lines[j])}));
 }return out;
}
app.post("/api/subtitles",requireUser,upload.single("media"),async(req,res)=>{
 try{
  if(!process.env.ASSEMBLYAI_API_KEY)return res.status(500).json({error:"Missing ASSEMBLYAI_API_KEY. Add it to .env and restart the server."});
  if(!req.file)return res.status(400).json({error:"Choose an audio or video file."});
  const source=req.body.sourceLanguage||"auto",target=req.body.targetLanguage||"same";
  const url=await assemblyUpload(req.file.buffer),id=await createTranscript(url,source),transcript=await pollTranscript(id);
  let segments=wordsToSegments(transcript.words);if(!segments.length&&transcript.text)segments=[{start:0,end:0,text:transcript.text}];
  if(!segments.length)return res.status(422).json({error:"No speech was detected in this file."});
  const detected=transcript.language_code||source;if(target!=="same"&&target.toLowerCase()!==detected.toLowerCase())segments=await translateSegments(segments,target);
  const language=target==="same"?detected:target;
  let historySaved=true,historyError=null;
  try{await supabaseRest("subtitle_history",req.accessToken,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({user_id:req.user.id,file_name:req.file.originalname,language,caption_count:segments.length,segments})});}
  catch(saveError){historySaved=false;historyError=saveError.message;console.error("History save failed:",historyError);}
  res.json({segments,language,transcriptId:id,historySaved,historyError});
 }catch(e){console.error("Subtitle generation error:",e);res.status(500).json({error:e.message||"Unexpected server error."});}
});
app.listen(PORT,()=>console.log(`Subly backend running at http://localhost:${PORT}`));
