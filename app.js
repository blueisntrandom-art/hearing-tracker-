const STORAGE_KEY = "hearing-tracker-v1";
const $ = (id) => document.getElementById(id);
let state = loadState();
let activePathId = null;
let activeLectureId = null;
let deferredInstall = null;

function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{paths:[]}}catch{return{paths:[]}}}
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function id(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function currentPath(){return state.paths.find(p=>p.id===activePathId)}
function currentLecture(){const p=currentPath();return p?.lectures.find(l=>l.id===activeLectureId)}
function show(view){["homeView","detailView","playerView"].forEach(v=>$(v).hidden=v!==view)}
function renderHome(){
  $("pathCount").textContent=state.paths.length;
  $("pathList").innerHTML=state.paths.length?state.paths.map(p=>{const done=p.lectures.filter(l=>l.completed).length;return `<button class="path-card" data-path="${p.id}"><span><strong>${escapeHtml(p.name)}</strong><small>${p.lectures.length?done+" of "+p.lectures.length+" lectures completed":"No lectures added yet"}</small></span><span class="path-arrow">›</span></button>`}).join(""):'<div class="empty-state">Your hearing library is empty.<br>Add your first path to begin.</div>';
  document.querySelectorAll("[data-path]").forEach(b=>b.addEventListener("click",()=>openPath(b.dataset.path)));
}
function openPath(pathId){activePathId=pathId;renderPath();show("detailView")}
function renderPath(){
  const p=currentPath();if(!p)return;
  $("detailTitle").textContent=p.name;
  const done=p.lectures.filter(l=>l.completed).length;
  $("progressText").textContent=p.lectures.length?done+" of "+p.lectures.length+" lectures completed":"No lectures added yet";
  $("progressFill").style.width=p.lectures.length?(done/p.lectures.length*100)+"%":"0%";
  const current=p.lectures.find(l=>!l.completed);
  $("lectureList").innerHTML=p.lectures.length?p.lectures.map(l=>{
    const cls=l.completed?"done":l.id===current?.id?"current":"";
    const symbol=l.completed?"✓":l.id===current?.id?"▶":"·";
    const detail=l.completed?"Completed":l.id===current?.id?"CURRENT LECTURE":l.position>0?"Saved at "+formatTime(l.position):"Not started";
    return `<button class="lecture-row ${cls}" data-lecture="${l.id}"><span class="lecture-symbol">${symbol}</span><span class="lecture-copy"><strong>${escapeHtml(l.name)}</strong><small>${detail}</small></span><span class="lecture-chevron">›</span></button>`
  }).join(""):'<div class="empty-state">No lectures in this path yet.<br>Add a direct audio link to get started.</div>';
  document.querySelectorAll("[data-lecture]").forEach(b=>b.addEventListener("click",()=>openLecture(b.dataset.lecture)));
}
function formatTime(seconds){if(!Number.isFinite(seconds))return"0:00";const s=Math.floor(seconds);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function openLecture(lectureId){
  const l=currentPath()?.lectures.find(x=>x.id===lectureId);if(!l)return;
  activeLectureId=lectureId;$("playerTitle").textContent=l.name;$("playerPath").textContent=currentPath().name;
  const audio=$("audioPlayer");audio.src=l.url;
  audio.onloadedmetadata=()=>{if(l.position>0&&l.position<audio.duration-2)audio.currentTime=l.position};
  $("playerStatus").textContent=l.completed?"Already marked completed. You can replay it.":"Progress saves automatically while this player is open.";
  $("completeButton").textContent=l.completed?"✓ Completed — mark again":"✓ Mark as completed";
  show("playerView");
}
function savePosition(){
  const l=currentLecture(),a=$("audioPlayer");if(!l||!Number.isFinite(a.currentTime))return;
  l.position=a.currentTime;persist();
}
function markComplete(){
  const l=currentLecture();if(!l)return;l.completed=true;l.position=0;persist();
  $("playerStatus").textContent="Wonderful! One more lecture completed.";
  $("completeButton").textContent="✓ Completed";
  renderPath();
}
$("addPathButton").onclick=()=>{$("pathName").value="";$("pathSource").value="";$("pathDialog").showModal();$("pathName").focus()};
$("savePathButton").onclick=e=>{
  e.preventDefault();const name=$("pathName").value.trim();if(!name)return;
  state.paths.push({id:id(),name,source:$("pathSource").value.trim(),lectures:[]});persist();$("pathDialog").close();renderHome();
};
$("addLectureButton").onclick=()=>{$("lectureName").value="";$("lectureUrl").value="";$("lectureDialog").showModal();$("lectureName").focus()};
$("saveLectureButton").onclick=e=>{
  e.preventDefault();const name=$("lectureName").value.trim(),url=$("lectureUrl").value.trim();if(!name||!url)return;
  try{new URL(url)}catch{return}
  currentPath().lectures.push({id:id(),name,url,position:0,completed:false});persist();$("lectureDialog").close();renderPath();
};
$("backButton").onclick=()=>{renderHome();show("homeView")};
$("playerBackButton").onclick=()=>{savePosition();$("audioPlayer").pause();renderPath();show("detailView")};
$("completeButton").onclick=markComplete;
$("audioPlayer").addEventListener("timeupdate",()=>{const a=$("audioPlayer");if(a.currentTime>0&&Math.floor(a.currentTime)%5===0)savePosition()});
$("audioPlayer").addEventListener("pause",savePosition);
$("audioPlayer").addEventListener("ended",()=>{markComplete();const p=currentPath(),i=p.lectures.findIndex(l=>l.id===activeLectureId),next=p.lectures.slice(i+1).find(l=>!l.completed);if(next){$("playerStatus").textContent="Wonderful! Lecture completed. The next lecture is ready in your path."}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)savePosition()});
window.addEventListener("pagehide",savePosition);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installButton").hidden=false});
$("installButton").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installButton").hidden=true};
if("serviceWorker"in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error))}
renderHome();show("homeView");