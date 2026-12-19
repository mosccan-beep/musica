const tracks = [
  {id:1,title:"Golden Hour",artist:"JVKE",genre:"Pop",cover:"cover-1",symbol:"☼",duration:212},
  {id:2,title:"Ocean Eyes",artist:"Billie Eilish",genre:"Indie pop",cover:"cover-2",symbol:"≈",duration:200},
  {id:3,title:"Sunflower",artist:"Post Malone",genre:"Pop",cover:"cover-3",symbol:"✿",duration:158},
  {id:4,title:"Midnight City",artist:"M83",genre:"Electronic",cover:"cover-4",symbol:"✧",duration:244}
];
let playlists = JSON.parse(localStorage.getItem("musica-playlists") || "null") || [
  {id:1,name:"Favoritas",tracks:[1,3]},
  {id:2,name:"Para relaxar",tracks:[2,4]}
];
let currentTrack = null;
let playing = false;
let progressTimer = null;
let elapsed = 0;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const save = () => localStorage.setItem("musica-playlists", JSON.stringify(playlists));
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function renderTracks(filter=""){
  const filtered=tracks.filter(t=>(t.title+" "+t.artist+" "+t.genre).toLowerCase().includes(filter.toLowerCase()));
  $("#track-grid").innerHTML=filtered.map(t=>`<article class="track-card"><div class="cover ${t.cover}">${t.symbol}</div><div class="track-meta"><strong>${t.title}</strong><div class="card-actions"><button class="small-action favorite" data-id="${t.id}" aria-label="Adicionar à playlist">＋</button><button class="play-card" data-play="${t.id}" aria-label="Tocar ${t.title}">▶</button></div></div><span class="track-artist">${t.artist}</span></article>`).join("") || '<p class="muted">Nenhuma música encontrada.</p>';
  $("#library-tracks").innerHTML=filtered.map(t=>`<div class="library-row"><div class="row-cover ${t.cover}">${t.symbol}</div><strong>${t.title}</strong><span class="row-artist">${t.artist}</span><button class="small-action" data-play="${t.id}" aria-label="Tocar">▶</button></div>`).join("") || '<p class="muted">Nenhuma música encontrada.</p>';
  $("#track-count").textContent=`${filtered.length} faixas`;
}
function renderPlaylists(){
  $("#playlist-list").innerHTML=playlists.map(p=>`<button class="playlist-link" data-playlist="${p.id}">♫ &nbsp; ${p.name}</button>`).join("");
  $("#playlist-cards").innerHTML=playlists.map(p=>`<button class="playlist-card" data-playlist="${p.id}"><span class="playlist-symbol">♫</span><span><strong>${p.name}</strong><small>${p.tracks.length} músicas</small></span></button>`).join("") || '<p class="muted">Crie sua primeira playlist.</p>';
}
function playTrack(id){
  const track=tracks.find(t=>t.id===Number(id));if(!track)return;
  currentTrack=track;elapsed=0;playing=true;
  $("#current-title").textContent=track.title;$("#current-artist").textContent=track.artist;
  $("#current-cover").className="mini-cover "+track.cover;$("#current-cover").textContent=track.symbol;
  $("#duration").textContent=formatTime(track.duration);$("#current-time").textContent="0:00";$("#progress").value=0;
  $("#play-toggle").textContent="Ⅱ";$("#player-status").textContent="Prévia demonstrativa";
  clearInterval(progressTimer);
  progressTimer=setInterval(()=>{if(!playing||!currentTrack)return;elapsed++;$("#current-time").textContent=formatTime(elapsed);$("#progress").value=elapsed/currentTrack.duration*100;if(elapsed>=currentTrack.duration){const i=tracks.findIndex(t=>t.id===currentTrack.id);playTrack(tracks[(i+1)%tracks.length].id)}},1000);
}
function formatTime(seconds){return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")}
function createPlaylist(){const name=prompt("Qual será o nome da playlist?");if(!name||!name.trim())return;playlists.push({id:Date.now(),name:name.trim(),tracks:[]});save();renderPlaylists();toast("Playlist criada!")}
function showView(view){$("#home-view").classList.toggle("hidden",view!=="home");$("#library-view").classList.toggle("hidden",view!=="library");$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view))}
document.addEventListener("click",e=>{
  const play=e.target.closest("[data-play]");if(play){playTrack(play.dataset.play);return}
  const playlist=e.target.closest("[data-playlist]");if(playlist){const p=playlists.find(x=>x.id===Number(playlist.dataset.playlist));if(p){showView("library");const chosen=tracks.filter(t=>p.tracks.includes(t.id));$("#library-tracks").innerHTML=chosen.map(t=>`<div class="library-row"><div class="row-cover ${t.cover}">${t.symbol}</div><strong>${t.title}</strong><span class="row-artist">${t.artist}</span><button class="small-action" data-play="${t.id}">▶</button></div>`).join("")||'<p class="muted">Essa playlist ainda está vazia. Adicione músicas pelo botão ＋.</p>';$("#track-count").textContent=p.tracks.length+" músicas"}return}
  const add=e.target.closest(".favorite");if(add){const id=Number(add.dataset.id);const p=playlists[0];if(!p.tracks.includes(id)){p.tracks.push(id);save();renderPlaylists();toast("Adicionada à playlist Favoritas")}else toast("Essa música já está nas Favoritas")}
});
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("#add-playlist").addEventListener("click",createPlaylist);$("#new-playlist-inline").addEventListener("click",createPlaylist);
$("#explore-button").addEventListener("click",()=>showView("library"));
$("#search").addEventListener("input",e=>renderTracks(e.target.value));
$("#play-toggle").addEventListener("click",()=>{if(!currentTrack){playTrack(tracks[0].id);return}playing=!playing;$("#play-toggle").textContent=playing?"Ⅱ":"▶";$("#player-status").textContent=playing?"Prévia demonstrativa":"Pausado"});
$("#next-track").addEventListener("click",()=>{const i=tracks.findIndex(t=>currentTrack&&t.id===currentTrack.id);playTrack(tracks[(i+1)%tracks.length].id)});
$("#prev-track").addEventListener("click",()=>{const i=tracks.findIndex(t=>currentTrack&&t.id===currentTrack.id);playTrack(tracks[(i-1+tracks.length)%tracks.length].id)});
$("#progress").addEventListener("input",e=>{if(!currentTrack)return;elapsed=Math.round(Number(e.target.value)/100*currentTrack.duration);$("#current-time").textContent=formatTime(elapsed)});
renderTracks();renderPlaylists();