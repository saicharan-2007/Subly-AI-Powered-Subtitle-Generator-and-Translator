const $ = id => document.getElementById(id);
let selectedFile = null, subtitleSegments = [], currentTranscript = "", toastTimer;
let supabaseClient=null, currentSession=null, authMode="login";
function authMessage(message,error=true){const el=$("authMessage");el.textContent=message||"";el.style.color=error?"#ffb4b4":"#8de3d4";}
function showAuth(){ $("authScreen").classList.remove("hidden"); }
function hideAuth(){ $("authScreen").classList.add("hidden"); }
function setAuthMode(mode){authMode=mode;const registering=mode==="register";$("authTitle").textContent=registering?"Create your account":"Welcome back";$("authDescription").textContent=registering?"Create an account to save your subtitles and preferences.":"Sign in to continue to your Subly workspace.";$("nameField").hidden=!registering;$("authName").required=registering;$("authPassword").autocomplete=registering?"new-password":"current-password";$("authSubmit").textContent=registering?"Create account":"Sign in";$("authSwitchText").textContent=registering?"Already have an account?":"New to Subly?";$("authSwitch").textContent=registering?"Sign in":"Create an account";authMessage("");}
async function apiFetch(url,options={}){if(!currentSession?.access_token)throw new Error("Please sign in again.");const headers={...(options.headers||{}),Authorization:`Bearer ${currentSession.access_token}`};return fetch(url,{...options,headers});}
async function loadHistory(){try{const r=await apiFetch("/api/history");const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load history");$("historyList").innerHTML="";const rows=d.history||[];$("historyEmpty").classList.toggle("hidden",rows.length>0);rows.forEach(item=>{const el=document.createElement("div");el.className="history-item";const date=new Date(item.created_at).toLocaleString();el.textContent=`${item.file_name} · ${item.caption_count} captions · ${item.language} · ${date}`;$("historyList").append(el);});return {ok:true,count:rows.length};}catch(e){return {ok:false,error:e.message};}}
async function enterWorkspace(session){currentSession=session;hideAuth();const user=session.user;const label=user.user_metadata?.full_name||user.email?.split("@")[0]||"My workspace";$("profileName").textContent=label;$("profileEmail").textContent=user.email||"Signed in";$("profileAvatar").textContent=label.charAt(0).toUpperCase();const result=await loadHistory();if(!result.ok)toast(`Could not load saved projects: ${result.error}`);}
async function initAuth(){try{const r=await fetch("/api/config");const config=await r.json();if(!config.supabaseUrl||!config.supabaseKey)throw new Error("Supabase URL or publishable key is missing in .env.");if(!window.supabase?.createClient)throw new Error("Could not load Supabase client. Check your internet connection.");supabaseClient=window.supabase.createClient(config.supabaseUrl,config.supabaseKey);const {data:{session}}=await supabaseClient.auth.getSession();if(session)await enterWorkspace(session);else showAuth();supabaseClient.auth.onAuthStateChange((_event,session)=>{if(session)enterWorkspace(session);else{currentSession=null;showAuth();}});}catch(e){showAuth();authMessage(e.message);}}
$("authSwitch").addEventListener("click",()=>setAuthMode(authMode==="login"?"register":"login"));
$("authForm").addEventListener("submit",async e=>{e.preventDefault();if(!supabaseClient)return authMessage("Supabase is not connected. Check your .env settings.");const email=$("authEmail").value.trim(),password=$("authPassword").value,name=$("authName").value.trim();$("authSubmit").disabled=true;authMessage("Please wait…",false);try{if(authMode==="register"){const {data,error}=await supabaseClient.auth.signUp({email,password,options:{data:{full_name:name}}});if(error)throw error;if(data.session)await enterWorkspace(data.session);else authMessage("Account created. Check your email to confirm your address, then sign in.",false);}else{const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});if(error)throw error;await enterWorkspace(data.session);}}catch(err){authMessage(err.message||"Authentication failed.");}finally{$("authSubmit").disabled=false;}});
$("logoutBtn").addEventListener("click",async()=>{if(supabaseClient)await supabaseClient.auth.signOut();currentSession=null;showAuth();setAuthMode("login");});
function toast(message) { const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),3000); }
function openSettings(){ $("settingsModal").classList.remove("hidden"); }
function closeSettings(){ $("settingsModal").classList.add("hidden"); }
$("openSettings").addEventListener("click",openSettings); $("topSettings").addEventListener("click",openSettings);
$("closeSettings").addEventListener("click",closeSettings); $("closeSettingsBottom").addEventListener("click",closeSettings);
$("settingsModal").addEventListener("click",e=>{if(e.target===$("settingsModal"))closeSettings();});
$("browseBtn").addEventListener("click",e=>{e.stopPropagation();$("fileInput").click();});
$("dropzone").addEventListener("click",e=>{if(e.target.id!=="browseBtn")$("fileInput").click();});
$("fileInput").addEventListener("change",e=>setFile(e.target.files[0]));
["dragenter","dragover"].forEach(t=>$("dropzone").addEventListener(t,e=>{e.preventDefault();$("dropzone").classList.add("dragover");}));
["dragleave","drop"].forEach(t=>$("dropzone").addEventListener(t,e=>{e.preventDefault();$("dropzone").classList.remove("dragover");}));
$("dropzone").addEventListener("drop",e=>setFile(e.dataTransfer.files[0]));
function setFile(file){
 if(!file)return; const ok=/\.(mp3|wav|m4a|ogg|flac|mp4|webm|mov|mkv|mpeg|mpga)$/i.test(file.name)||file.type.startsWith("audio/")||file.type.startsWith("video/");
 if(!ok)return toast("Choose a supported audio or video file."); if(file.size>500*1024*1024)return toast("Choose a file smaller than 500 MB.");
 selectedFile=file;$("fileName").textContent=file.name;$("fileMeta").textContent=`${(file.size/1048576).toFixed(2)} MB · ${file.type.startsWith("video/")?"Video file":"Audio file"}`;
 $("fileIcon").textContent=file.type.startsWith("video/")?"▶":"♫";$("fileCard").classList.remove("hidden");$("dropzone").classList.add("hidden");$("results").classList.add("hidden");
}
$("removeFile").addEventListener("click",()=>{selectedFile=null;$("fileInput").value="";$("fileCard").classList.add("hidden");$("dropzone").classList.remove("hidden");});
function tc(ms,comma=true){ms=Math.max(0,Math.round(ms));const h=String(Math.floor(ms/3600000)).padStart(2,"0"),m=String(Math.floor(ms/60000)%60).padStart(2,"0"),s=String(Math.floor(ms/1000)%60).padStart(2,"0");return `${h}:${m}:${s}${comma?",":"."}${String(ms%1000).padStart(3,"0")}`;}
function buildSrt(a){return a.map((s,i)=>`${i+1}\n${tc(s.start)} --> ${tc(s.end)}\n${s.text}`).join("\n\n");}
function buildVtt(a){return "WEBVTT\n\n"+a.map(s=>`${tc(s.start,false)} --> ${tc(s.end,false)}\n${s.text}`).join("\n\n");}
function status(msg,show=true){$("statusText").textContent=msg;$("status").classList.toggle("hidden",!show);}
function render(segments,language){
 subtitleSegments=segments;currentTranscript=segments.map(x=>x.text).join("\n");$("transcript").innerHTML="";
 segments.forEach(s=>{const row=document.createElement("div");row.className="caption-row";const tm=document.createElement("div");tm.className="caption-time";tm.textContent=`${tc(s.start*1000,false).slice(3,8)} – ${tc(s.end*1000,false).slice(3,8)}`;const tx=document.createElement("div");tx.className="caption-text";tx.textContent=s.text;row.append(tm,tx);$("transcript").append(row);});
 $("resultLanguage").textContent=language;$("segmentCount").textContent=`${segments.length} captions`;$("downloadFormat").textContent=$("format").value.toUpperCase();$("results").classList.remove("hidden");$("results").scrollIntoView({behavior:"smooth",block:"start"});
}
function addHistory(name,count,language){$("historyEmpty").classList.add("hidden");const d=document.createElement("div");d.className="history-item";d.textContent=`${name} · ${count} captions · ${language}`;$("historyList").prepend(d);}
$("generateBtn").addEventListener("click",async()=>{
 if(!selectedFile)return toast("Upload an audio or video file first.");$("generateBtn").disabled=true;$("generateBtn").textContent="Generating…";$("results").classList.add("hidden");
 try{
  status("Uploading media to the transcription service…");const form=new FormData();form.append("media",selectedFile);form.append("sourceLanguage",$("sourceLanguage").value);form.append("targetLanguage",$("targetLanguage").value);
  const response=await apiFetch("/api/subtitles",{method:"POST",body:form});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||`Server error (${response.status})`);
  render(data.segments,data.language||"Detected language");const historyResult=await loadHistory();status("",false);if(data.historySaved&&historyResult.ok)toast("Your subtitles are ready and saved to your account.");else if(!data.historySaved)toast(`Subtitles ready, but saving failed: ${data.historyError||"Unknown database error"}`);else toast(`Subtitles ready, but saved history could not be refreshed: ${historyResult.error}`);
 }catch(e){status(e.message||"Could not generate subtitles.");toast(e.message||"Generation failed.");}
 finally{$("generateBtn").disabled=false;$("generateBtn").innerHTML='<span>✦</span> Generate subtitles <span class="arrow">→</span>';}
});
$("downloadBtn").addEventListener("click",()=>{if(!subtitleSegments.length)return;const f=$("format").value,content=f==="srt"?buildSrt(subtitleSegments):f==="vtt"?buildVtt(subtitleSegments):currentTranscript;const blob=new Blob([content],{type:f==="vtt"?"text/vtt":"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${(selectedFile?.name||"subtitles").replace(/\.[^.]+$/,"")}.${f}`;a.click();URL.revokeObjectURL(url);});
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(currentTranscript);toast("Transcript copied.");}catch{toast("Clipboard access was blocked.");}});
fetch("/api/health").then(r=>r.json()).then(d=>{if(!d.transcriptionConfigured)toast("Add ASSEMBLYAI_API_KEY to .env, then restart the server.");if(!d.supabaseConfigured)toast("Add Supabase URL and publishable key to .env.");}).catch(()=>toast("Backend not connected. Run npm start."));
initAuth();
