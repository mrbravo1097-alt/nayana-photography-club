const API="/api";
const demoPhotos=[];
let photos=[...demoPhotos], selected=null, category="All", shown=6;
const $=s=>document.querySelector(s);
function toast(t){const x=$("#toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2600)}
async function api(path,options={}){const r=await fetch(API+path,options);if(!r.ok)throw Error("Request failed");return r.json()}
async function load(){try{const d=await api("/?action=bootstrap");if(d.photos?.length)photos=d.photos}catch(e){} render()}
function render(){
 const cats=["All",...new Set(photos.map(p=>p.category).filter(Boolean))];
 $("#categories").innerHTML=cats.map(c=>`<button class="${c===category?"active":""}" onclick="setCategory('${esc(c)}')">${esc(c)}</button>`).join("");
 const filtered=photos.filter(p=>category==="All"||p.category===category).filter(p=>!$("#search").value||JSON.stringify(p).toLowerCase().includes($("#search").value.toLowerCase()));
 $("#gallery").innerHTML=filtered.slice(0,shown).map(card).join("")||'<div class="empty-gallery"><div class="empty-icon">◉</div><h3>No photographs yet</h3><p>Be the first photographer to share a photograph with Nayana Photography Club.</p><button class="primary" onclick="document.querySelector("#uploadHero").click()">Upload the first photo</button></div>';
 $("#loadMore").style.display=filtered.length>shown?"block":"none";
 const counts={};photos.forEach(p=>counts[p.creator]=(counts[p.creator]||0)+1);
 $("#topCreators").innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,c],i)=>`<div class="creator"><b class="rank">${i+1}</b><div class="avatar"></div><div><strong>${esc(n)}</strong><span>${c} Photo${c===1?"":"s"}</span></div></div>`).join("") || '<p class="muted">Photographers will appear here after the first uploads.</p>';
 const tags=[...new Set(photos.map(p=>p.category).filter(Boolean))].slice(0,9);$("#tags").innerHTML=tags.map(t=>`<span>#${esc(t)}</span>`).join("") || '<p class="muted">Popular tags will appear after photographs are uploaded.</p>';
}
function card(p){return `<article class="card"><div class="card-image" onclick="openPhoto('${esc(p.id)}')"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy"></div><div class="card-meta"><div class="card-title">${esc(p.title)}</div><div class="card-sub"><span>${esc(p.creator)}</span><span>♡ ${p.likes||0} · ↓ ${p.downloads||0}</span></div></div></article>`}
function esc(s=""){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
window.setCategory=c=>{category=c;shown=6;render()}
window.openPhoto=async id=>{selected=photos.find(p=>p.id===id);if(!selected)return;$("#detailImage").src=selected.image;$("#detailImage").alt=selected.title;$("#detailCategory").textContent=selected.category||"PHOTOGRAPH";$("#detailTitle").textContent=selected.title;$("#detailCaption").textContent=selected.caption||"";$("#detailCreator").textContent="By "+selected.creator;$("#likeCount").textContent=selected.likes||0;$("#downloadBtn").href=selected.image;$("#photoModal").classList.add("open");loadComments()}
async function loadComments(){let cs=[];try{const d=await api(`/?action=comments&photoId=${encodeURIComponent(selected.id)}`);cs=d.comments||[]}catch(e){}$("#commentList").innerHTML=cs.length?cs.map(c=>`<div class="comment"><small>${esc(c.name||"Guest")}</small>${esc(c.comment)}</div>`).join(""):'<p class="muted">Be the first to comment.</p>'}
document.addEventListener("click",e=>{if(e.target.matches("[data-close]"))e.target.closest(".modal").classList.remove("open")});
$("#uploadHero").onclick=()=>$("#uploadModal").classList.add("open");
$("#refreshBtn").onclick=()=>load();
$("#loadMore").onclick=()=>{shown+=6;render()};
$("#search").oninput=()=>{shown=6;render()};
$("#themeBtn").onclick=()=>document.body.classList.toggle("dark");
$("#likeBtn").onclick=async()=>{if(!selected)return;selected.likes=(selected.likes||0)+1;$("#likeCount").textContent=selected.likes;try{await api("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"like",photoId:selected.id})})}catch(e){}};
$("#shareBtn").onclick=async()=>{const u=location.href.split("#")[0]+"#photo="+selected.id;try{await navigator.clipboard.writeText(u);toast("Photo link copied")}catch(e){toast(u)}};
$("#commentForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),comment=f.get("comment");try{await api("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"comment",photoId:selected.id,name:"Guest",comment})});e.target.reset();loadComments();toast("Comment posted")}catch(err){toast("Comment could not be posted")}};
$("#uploadForm").onsubmit=async e=>{e.preventDefault();const f=e.target,file=$("#photoFile").files[0];if(!file)return;if(file.size>25*1024*1024){toast("Maximum upload size is 25 MB");return}const note=$("#uploadNote");note.textContent="Preparing upload…";const reader=new FileReader();reader.onload=async()=>{try{note.textContent="Uploading to club storage…";await api("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"upload",creator:f.creator.value,title:f.title.value,category:f.category.value,caption:f.caption.value,fileName:file.name,mimeType:file.type,data:reader.result.split(",")[1]})});toast("Photo submitted successfully");$("#uploadModal").classList.remove("open");e.target.reset();note.textContent="Your photo and details are sent to the club storage.";load()}catch(err){note.textContent="Upload failed. Please try again.";toast("Upload failed")}};reader.readAsDataURL(file)};
$("#year").textContent=new Date().getFullYear();load();
