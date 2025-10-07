// ====== CONFIG: playlist (replace with your own files / urls) ======
const playlist = [
  {
    title: "Nandemonaiya",
    artist: "RADWIMPS",
    src: "Nandemonaiya - movie ver.mp3",       
    cover: "thumb-1920-1006672.jpg"    
  },
  {
    title: "Sparkle",
    artist: "RADWIMPS",
    src: "Sparkle - movie ver.mp3",
    cover: "815592.png"
  },
  {
    title: "Dream lantern",
    artist: "RADWIMPS",
    src: "Dream lantern.mp3",
    cover: "14938.jpg"
  }
];
// ==================================================================

const audio = document.getElementById("audio");
const coverEl = document.getElementById("cover");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const progress = document.getElementById("progress");
const progressContainer = document.getElementById("progress-container");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const volumeEl = document.getElementById("volume");
const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");
const playlistEl = document.getElementById("playlist");
const bgOverlay = document.getElementById("bg-overlay");

let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;


function buildPlaylist(){
  playlistEl.innerHTML = "";
  playlist.forEach((t, i) => {
    const item = document.createElement("div");
    item.className = "track";
    item.dataset.index = i;
    item.innerHTML = `
      <img src="${t.cover}" alt="cover">
      <div class="info"><strong>${t.title}</strong><small>${t.artist}</small></div>
    `;
    item.addEventListener("click", () => {
      loadTrack(i);
      playAudio();
    });
    playlistEl.appendChild(item);
  });
}


function loadTrack(index){
  if(index < 0) index = playlist.length -1;
  if(index >= playlist.length) index = 0;
  currentIndex = index;
  const track = playlist[currentIndex];
  audio.src = track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.src = track.cover;

  
  document.querySelectorAll(".track").forEach(el => el.classList.remove("playing"));
  const node = document.querySelector(`.track[data-index="${currentIndex}"]`);
  if(node) node.classList.add("playing");

  
  extractColorsAndApply(track.cover);
  
  audio.addEventListener("loadedmetadata", updateTimeDisplayOnce, {once:true});
}


function playAudio(){
  audio.play().then(()=>{
    isPlaying = true;
    playBtn.textContent = "⏸";
    coverEl.style.transform = "scale(1.03)";
  }).catch(err=>{
    console.warn("play error", err);
  });
}
function pauseAudio(){
  audio.pause();
  isPlaying = false;
  playBtn.textContent = "▶️";
  coverEl.style.transform = "scale(1)";
}


playBtn.addEventListener("click", () => {
  if(isPlaying) pauseAudio(); else playAudio();
});

prevBtn.addEventListener("click", ()=> {
  if(audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    changeTrack(-1);
  }
});
nextBtn.addEventListener("click", ()=> changeTrack(1));

function changeTrack(delta){
  if(isShuffle){
    currentIndex = Math.floor(Math.random()*playlist.length);
  } else {
    currentIndex += delta;
    if(currentIndex < 0) currentIndex = playlist.length-1;
    if(currentIndex >= playlist.length) currentIndex = 0;
  }
  loadTrack(currentIndex);
  playAudio();
}


audio.addEventListener("timeupdate", ()=> {
  if(audio.duration){
    const percent = (audio.currentTime / audio.duration) * 100;
    progress.style.width = percent + "%";
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});
function updateTimeDisplayOnce(){
  durationEl.textContent = formatTime(audio.duration || 0);
}


progressContainer.addEventListener("click", e => {
  const rect = progressContainer.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const pct = x / rect.width;
  if(audio.duration) audio.currentTime = pct * audio.duration;
});


volumeEl.addEventListener("input", ()=> {
  audio.volume = parseFloat(volumeEl.value);
});


shuffleBtn.addEventListener("click", ()=> {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
});
repeatBtn.addEventListener("click", ()=> {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active", isRepeat);
});


audio.addEventListener("ended", ()=> {
  if(isRepeat){
    audio.currentTime = 0;
    playAudio();
  } else {
    changeTrack(1);
  }
});


function formatTime(sec){
  const s = Math.floor(sec % 60).toString().padStart(2,'0');
  const m = Math.floor(sec / 60);
  return `${m}:${s}`;
}


function extractColorsAndApply(imgUrl){
  const img = new Image();
  img.crossOrigin = "Anonymous"; 
  img.src = imgUrl;
  img.onload = () => {
    
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const w = 80, h = 80; // 
    c.width = w; c.height = h;
    ctx.drawImage(img, 0, 0, w, h);
    let data = ctx.getImageData(0,0,w,h).data;
    let r=0,g=0,b=0,count=0;
    for(let i=0;i<data.length;i+=4){
      const alpha = data[i+3];
      if(alpha===0) continue;
      r += data[i]; g += data[i+1]; b += data[i+2]; count++;
    }
    if(count===0) return;
    r = Math.round(r/count);
    g = Math.round(g/count);
    b = Math.round(b/count);

    
    const c1 = `rgb(${r},${g},${b})`;
    const c2 = `rgb(${Math.max(0,r-40)},${Math.max(0,g-40)},${Math.max(0,b-40)})`;
    const c3 = `rgb(${Math.min(255,r+30)},${Math.min(255,g+30)},${Math.min(255,b+30)})`;

    
    document.body.style.background = `linear-gradient(135deg, ${c3}, ${c1})`;
    bgOverlay.style.background = `linear-gradient(135deg, ${c2}, ${c1})`;
    
    document.documentElement.style.setProperty('--accent-color', `rgba(${r},${g},${b},0.95)`);
  };

  img.onerror = () => {
    console.warn("Could not load cover for color extraction. Use local or CORS-enabled images.");
  };
}


buildPlaylist();
loadTrack(0);
audio.volume = parseFloat(volumeEl.value);



