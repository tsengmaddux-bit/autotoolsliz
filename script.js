/* Data Models */
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let alarms = JSON.parse(localStorage.getItem('alarms')) || [];
let aiPrompts = JSON.parse(localStorage.getItem('aiPrompts')) || [
    { id: 1, title: '代碼重構助手', category: 'coding', content: '請幫我優化以下代碼的結構、命名與性能：' },
    { id: 2, title: '靈感腦暴', category: 'writing', content: '我正在寫關於 [主題] 的文章，請提供 5 個有趣且引人入勝的切入點。' }
];
let aiTools = JSON.parse(localStorage.getItem('aiTools')) || [
    { id: 1, title: 'ChatGPT', content: 'https://chat.openai.com' },
    { id: 2, title: 'Claude', content: 'https://claude.ai' }
];
localStorage.setItem('aiPrompts', JSON.stringify(aiPrompts));
localStorage.setItem('aiTools', JSON.stringify(aiTools));

// 20 slots for Music, prepopulated with 3 user requests
const defaultMusic = [
    { title: "輕音樂推薦 1", url: "https://www.youtube.com/watch?v=9qkpcLK422o", coverImg: "" },
    { title: "輕音樂推薦 2", url: "https://www.youtube.com/watch?v=1Lmy7qwmSMc", coverImg: "" },
    { title: "輕音樂推薦 3", url: "https://www.youtube.com/watch?v=g36q0ZLvygQ", coverImg: "" }
];
let musicList = JSON.parse(localStorage.getItem('musicList'));
if (!musicList || musicList.length !== 20) {
    let base = musicList || [];
    base = base.slice(0, 20);
    while(base.length < 20) { base.push({title: '', url: '', coverImg: ''}); }
    if(!musicList) {
        base[0] = defaultMusic[0];
        base[1] = defaultMusic[1];
        base[2] = defaultMusic[2];
    }
    musicList = base;
    localStorage.setItem('musicList', JSON.stringify(musicList));
}

const injectedV2 = localStorage.getItem('injectedMusicV2');
if (!injectedV2) {
    const newLinks = ["https://www.youtube.com/watch?v=PGLx4V680J8","https://www.youtube.com/watch?v=6ZUIwj3FgUY","https://www.youtube.com/watch?v=B1ShLiq3EVc","https://www.youtube.com/watch?v=38xYeot-ciM","https://www.youtube.com/watch?v=F0B7HDiY-10","https://www.youtube.com/watch?v=Y8JFxS1HlDo","https://www.youtube.com/watch?v=--FmExEAsM8"];
    let added = 0;
    for (let i = 0; i < musicList.length && added < newLinks.length; i++) {
        if (!musicList[i].url || musicList[i].url.trim() === '') { musicList[i].url = newLinks[added]; musicList[i].title = '新增推薦曲 ' + (added + 1); added++; }
    }
    localStorage.setItem('musicList', JSON.stringify(musicList));
    localStorage.setItem('injectedMusicV2', 'true');
}

// 16 slots for Images
let imageGallery = JSON.parse(localStorage.getItem('imageGallery'));
if (!imageGallery || imageGallery.length !== 16) {
    let base = imageGallery || [];
    base = base.slice(0, 16);
    while(base.length < 16) { base.push(''); }
    imageGallery = base;
    localStorage.setItem('imageGallery', JSON.stringify(imageGallery));
}

let cropperInstance = null; let currentCropTarget = null;
const navLinks = document.querySelectorAll('.nav-links li:not(.disabled)');
const views = document.querySelectorAll('.view');
const notesContainer = document.getElementById('notes-container');
const alarmsContainer = document.getElementById('alarms-container');
const toastContainer = document.getElementById('toast-container');
const alarmSound = document.getElementById('alarm-sound');
const audioUpload = document.getElementById('custom-audio-upload');

/* Setup sound */
const volumeSlider = document.getElementById('volume-slider');
const savedVolume = localStorage.getItem('alarmVolume');
if (savedVolume !== null) { alarmSound.volume = parseFloat(savedVolume); if(volumeSlider) volumeSlider.value = savedVolume; } else { alarmSound.volume = 1.0; if(volumeSlider) volumeSlider.value = 1.0; }
if(volumeSlider) {
    volumeSlider.oninput = (e) => { alarmSound.volume = e.target.value; localStorage.setItem('alarmVolume', e.target.value); };
    volumeSlider.onchange = () => { alarmSound.currentTime = 0; alarmSound.play().then(() => setTimeout(() => { alarmSound.pause(); alarmSound.currentTime = 0; }, 1000)).catch(err => console.log('Preview block', err)); };
}
const savedAudio = localStorage.getItem('customAudio'); if (savedAudio) alarmSound.src = savedAudio;
audioUpload.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
            const dataUrl = evt.target.result; alarmSound.src = dataUrl;
            alarmSound.play().then(() => setTimeout(() => { alarmSound.pause(); alarmSound.currentTime = 0; }, 2000)).catch(e => console.log('Audio preview block', e));
            try { localStorage.setItem('customAudio', dataUrl); window.showToast('🎵 鈴聲已成功更新並儲存！'); } catch (error) { window.showToast('⚠️ 鈴聲已套用，但因為檔案過大無法永久保存於瀏覽器中', true); }
        }; reader.readAsDataURL(file);
    }
};

/* Modals & Navigation */
function initModals() {
    const noteModalHTML = `<div class="modal-overlay" id="note-modal-overlay"><div class="modal" style="width: 500px;"><h2>記事</h2><input type="hidden" id="note-id"><div class="input-group"><label>標題</label><input type="text" id="note-title-input" class="input-control"></div><div class="input-group"><label>內容</label><textarea id="note-content-input" class="input-control"></textarea></div><div class="input-group" style="display:flex; gap:15px;"><div style="flex:1;"><label>時間</label><input type="datetime-local" id="note-datetime-input" class="input-control"></div><div style="flex:1;"><label>提醒</label><select id="note-reminder-input" class="input-control"><option value="">不提醒</option><option value="0">準時</option><option value="5">5分前</option><option value="10">10分前</option><option value="30">30分前</option><option value="60">1小時前</option></select></div></div><div class="modal-actions"><button class="glass-btn" onclick="closeModal('note-modal-overlay')">取消</button><button class="glass-btn primary-btn" onclick="saveNote()">儲存</button></div></div></div>`;
    const alarmModalHTML = `<div class="modal-overlay" id="alarm-modal-overlay"><div class="modal"><h2>設定鬧鐘</h2><div class="input-group"><label>時間</label><input type="time" id="alarm-time-input" class="input-control"></div><div class="modal-actions"><button class="glass-btn" onclick="closeModal('alarm-modal-overlay')">取消</button><button class="glass-btn primary-btn" onclick="saveAlarm()">設定</button></div></div></div>`;
    const musicModalHTML = `<div class="modal-overlay" id="music-modal-overlay"><div class="modal"><h2>編輯音樂收藏</h2><input type="hidden" id="music-idx-input"><div class="input-group"><label>名稱</label><input type="text" id="music-title-input" class="input-control"></div><div class="input-group"><label>網址</label><input type="url" id="music-url-input" class="input-control"></div><div class="input-group"><label>封面</label><input type="file" id="music-cover-upload" style="display:none;" onchange="handleRawUpload(event, 'music-cover')"><button class="glass-btn btn-small" onclick="document.getElementById('music-cover-upload').click()">上傳封面</button><input type="hidden" id="music-cover-data"></div><div class="modal-actions"><button class="glass-btn" onclick="closeModal('music-modal-overlay')">取消</button><button class="glass-btn primary-btn" onclick="saveMusicEntry()">儲存</button></div></div></div>`;
    const cropperModalHTML = `<div class="modal-overlay" id="cropper-modal-overlay"><div class="modal" style="width: 90vw; max-width: 1000px;"><header class="modal-header"><h2>調整圖片比例 (16:9)</h2><button class="close-btn" onclick="closeCropper()">&times;</button></header><div class="cropper-container" style="height: 65vh; overflow: hidden; background: #000; border-radius: 8px;"><img id="cropper-image" src="" style="display: block; max-width: 100%;"></div><div class="modal-actions" style="margin-top:20px; display:flex; gap:15px;"><button class="glass-btn" style="flex:1;" onclick="closeCropper()">取消</button><button class="glass-btn primary-btn" style="flex:2;" onclick="applyCrop()">確定裁切並下載</button></div></div></div>`;
    document.body.insertAdjacentHTML('beforeend', noteModalHTML + alarmModalHTML + musicModalHTML + cropperModalHTML);
}
window.openModal = function(id) { document.getElementById(id).classList.add('active'); };
window.closeModal = function(id) { document.getElementById(id).classList.remove('active'); };

window.showView = function(targetId) {
    if (!targetId) return;
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('data-target') === targetId));
    views.forEach(v => { v.classList.toggle('active', v.id === targetId); v.classList.toggle('hidden', v.id !== targetId); });
    localStorage.setItem('lastView', targetId);
    if (targetId === 'home-view') { updateDashboardStats(); initHoroscope(); renderNotes(); }
    if (targetId === 'notes-view') renderNotes();
    if (targetId === 'collections-view') { renderMusicGrid(); renderImageGrid(); }
    if (targetId === 'ai-related-view') { renderAiPrompts(); renderAiTools(); }
};
navLinks.forEach(link => link.onclick = () => window.showView(link.getAttribute('data-target')));

/* Toasts & Calendar */
window.showToast = function(msg, isAlarm=false) {
    const id = 'toast-' + Date.now(); const t = document.createElement('div'); t.className = `toast ${isAlarm ? 'alarm-ring' : ''}`; t.id = id;
    t.innerHTML = `<span style="font-size: 24px">${isAlarm ? '⏰' : '✨'}</span><div style="flex:1"><div style="font-weight: 500;">${msg}</div></div>${isAlarm ? `<button class="glass-btn btn-small" onclick="stopAlarm('${id}')">停止</button>` : ''}`;
    toastContainer.appendChild(t); if (isAlarm) { alarmSound.currentTime = 0; alarmSound.play().catch(()=>{}); } else setTimeout(() => document.getElementById(id)?.remove(), 5000);
};
window.stopAlarm = function(id) { try { alarmSound.pause(); alarmSound.currentTime = 0; } catch(e) {} const t = document.getElementById(id); if (t) { t.style.animation = 'fadeOut 0.3s forwards'; setTimeout(() => t.remove(), 300); } };

/* ---------------- Weather, Calendar, Notes, Alarms (Simplified) ---------------- */
function updateDashboardStats() {
     const today = new Date(); const opts = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
     const el = document.getElementById('home-date-display'); if(el) el.innerText = today.toLocaleDateString('zh-TW', opts);
     const nc = document.getElementById('widget-notes-count'); if(nc) nc.innerText = notes.length;
     const ac = document.getElementById('widget-alarms-count'); if(ac) ac.innerText = alarms.filter(a => a.active).length;
}

window.renderNotes = function() {
    notesContainer.innerHTML = notes.length ? '' : '<div class="empty-msg">尚無記事</div>';
    [...notes].reverse().forEach(n => {
        const d = document.createElement('div'); d.className = 'note-card';
        d.innerHTML = `<div style="position:absolute; top:15px; right:15px;"><button class="icon-btn" onclick="editNote('${n.id}')">✎</button> <button class="icon-btn" onclick="deleteNote('${n.id}')">🗑️</button></div><div class="note-title">${n.title}</div><div class="note-content">${n.content}</div>`;
        notesContainer.appendChild(d);
    });
};

/* ---------------- Horoscope Logic ---------------- */
const ZODIAC_SPRITE = 'assets/zodiac.png';
const ZODIAC_DATA = [
    { id: 0, name: '牡羊座', date: '03.21 - 04.19', px: '0px 0px' },
    { id: 1, name: '金牛座', date: '04.20 - 05.20', px: '-160px 0px' },
    { id: 2, name: '雙子座', date: '05.21 - 06.21', px: '-320px 0px' },
    { id: 3, name: '巨蟹座', date: '06.22 - 07.22', px: '-480px 0px' },
    { id: 4, name: '獅子座', date: '07.23 - 08.22', px: '0px -160px' },
    { id: 5, name: '處女座', date: '08.23 - 09.22', px: '-160px -160px' },
    { id: 6, name: '天秤座', date: '09.23 - 10.23', px: '-320px -160px' },
    { id: 7, name: '天蠍座', date: '10.24 - 11.22', px: '-480px -160px' },
    { id: 8, name: '射手座', date: '11.23 - 12.21', px: '0px -320px' },
    { id: 9, name: '摩羯座', date: '12.22 - 01.19', px: '-160px -320px' },
    { id: 10, name: '水瓶座', date: '01.20 - 02.18', px: '-320px -320px' },
    { id: 11, name: '雙魚座', date: '02.19 - 03.20', px: '-480px -320px' }
];
let currentZodiac = null;
async function initHoroscope() {
    const container = document.getElementById('horoscope-container'); if (!container) return;
    container.innerHTML = ZODIAC_DATA.map(z => `<div class="horoscope-item" onclick="window.showZodiacDetail('${z.name}')">
        <div style="width:75px; height:75px; overflow:hidden; border-radius:12px; background: rgba(255,255,255,0.4); border:1px solid var(--glass-border); display:flex; justify-content:center; align-items:center;">
            <div class="horoscope-icon" style="background-image: url('${ZODIAC_SPRITE}'); background-position: ${z.px}; background-size: 640px 640px; width:160px; height:160px; transform: scale(0.48); flex-shrink:0;"></div>
        </div>
        <div class="horoscope-name">${z.name}</div>
    </div>`).join('');
}
window.showZodiacDetail = async function(name) {
    const zodiac = ZODIAC_DATA.find(z => z.name === name); if(!zodiac) return; currentZodiac = zodiac;
    document.getElementById('zodiac-detail-name').textContent = zodiac.name;
    const bigIcon = document.getElementById('zodiac-detail-icon-big');
    bigIcon.style.backgroundImage = `url('${ZODIAC_SPRITE}')`; 
    bigIcon.style.backgroundPosition = zodiac.px; 
    bigIcon.style.backgroundSize = '640px 640px'; 
    bigIcon.style.width = '160px'; 
    bigIcon.style.height = '160px'; 
    bigIcon.style.transform = 'scale(0.8)'; 
    bigIcon.style.backgroundRepeat = 'no-repeat';
    bigIcon.style.transform = 'scale(0.9)'; 
    bigIcon.style.display = 'block';
    window.showView('horoscope-detail-view'); await window.setHoroTab('today');
};

async function fetchClick108Data(zId, type) {
    const url = type==='today' ? `https://astro.click108.com.tw/daily_${zId}.php?iAstro=${zId}` :
                type==='tomorrow' ? `https://astro.click108.com.tw/daily_${zId}.php?iAstro=${zId}&iAcDay=${new Date(Date.now()+86400000).toISOString().split('T')[0]}` :
                `https://astro.click108.com.tw/weekly_${zId}.php?iAstro=${zId}&iType=1`;
    const proxies = [
        u => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}&_=${Date.now()}`,
        u => `https://corsproxy.io/?${encodeURIComponent(u)}`
    ];
    for (const p of proxies) {
        try {
            const res = await fetch(p(url)); if (!res.ok) continue;
            const isAllOrigins = p.toString().includes('allorigins');
            const html = isAllOrigins ? (await res.json()).contents : await res.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            
            // 1. Extract Details
            let detail = '';
            const mainContent = doc.querySelector('.cc') || doc.querySelector('.lucky_content');
            if (mainContent) {
                detail = Array.from(mainContent.querySelectorAll('p')).map(p => p.textContent.trim()).filter(t => t.length > 5).join('\n\n');
            }
            if (!detail) detail = doc.body.innerText.split('今日運勢解析')[1]?.split('運勢點評')[0]?.trim() || '目前無法解析詳細內容，建議直接查看官網。';

            // 2. Extract Stars
            const stars = { overall: 3, love: 3, career: 3, finance: 3 };
            const starIndices = doc.querySelectorAll('.lucky_type, .lucky_index');
            if (starIndices.length > 0) {
                starIndices.forEach(row => {
                    const text = row.textContent;
                    const count = row.querySelectorAll('img[src*="_on"], img.highlight').length || 3;
                    if (text.includes('整體')) stars.overall = count;
                    else if (text.includes('愛情')) stars.love = count;
                    else if (text.includes('事')) stars.career = count;
                    else if (text.includes('財')) stars.finance = count;
                });
            }
            return { detail, stats: stars };
        } catch (e) {
            console.error("Horoscope Fetch Error:", e);
        }
    }
    return null;
}
window.setHoroTab = async function(tab) {
    document.querySelectorAll('.horo-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab')===tab));
    const body = document.getElementById('horo-content-body'); body.innerHTML = '⏳ 正在獲取...';
    const data = await fetchClick108Data(currentZodiac.id, tab); if(!data){ body.innerHTML = '⚠️ 暫時無法連線'; return; }
    const st = n => '⭐'.repeat(n) + '☆'.repeat(5-n);
    body.innerHTML = `<div class="horo-stat-grid">${Object.entries(data.stats).map(([k,v])=>`<div class="horo-stat-card">${k}: ${st(v)}</div>`).join('')}</div><p>${data.detail}</p>`;
};

/* ---------------- Banner Carousel Logic ---------------- */
let bannerImages = JSON.parse(localStorage.getItem('homeBannersV4')) || Array(14).fill('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80');
let currentBannerIdx = 0; let bannerTimer = null; let bannerDirection = 1;
function initBannerCarousel() {
    const car = document.getElementById('banner-carousel'); if(!car) return;
    const container = car.parentElement;
    car.innerHTML = bannerImages.map(img => `<div class="banner-slide" style="background-image: url('${img}')"></div>`).join('');
    document.getElementById('carousel-dots').innerHTML = bannerImages.map((_, i) => `<div class="dot ${i===0?'active':''}" onclick="goToBanner(${i})"></div>`).join('');
    
    // Swipe/Drag logic
    let startX = 0; let isDragging = false;
    const handleStart = (x) => { startX = x; isDragging = true; clearInterval(bannerTimer); container.style.cursor = 'grabbing'; };
    const handleEnd = (x) => {
        if (!isDragging) return; isDragging = false; container.style.cursor = 'grab';
        const diffX = x - startX;
        if (Math.abs(diffX) > 60) { if (diffX > 0) window.prevBanner(); else window.nextBanner(); }
        else { window.goToBanner(currentBannerIdx); }
        startBannerCycle();
    };
    
    container.addEventListener('mousedown', e => { e.preventDefault(); handleStart(e.clientX); });
    window.addEventListener('mouseup', e => handleEnd(e.clientX));
    container.addEventListener('touchstart', e => handleStart(e.touches[0].clientX), {passive: true});
    container.addEventListener('touchend', e => handleEnd(e.changedTouches[0].clientX), {passive: true});
    container.addEventListener('dragstart', e => e.preventDefault());
    
    startBannerCycle();
}
function startBannerCycle() { 
    clearInterval(bannerTimer); 
    bannerTimer = setInterval(() => {
        if (currentBannerIdx >= bannerImages.length - 1) bannerDirection = -1;
        else if (currentBannerIdx <= 0) bannerDirection = 1;
        window.goToBanner(currentBannerIdx + bannerDirection);
    }, 5000); 
}
window.goToBanner = function(i) {
    const car = document.getElementById('banner-carousel'); if(!car) return;
    currentBannerIdx = (i + bannerImages.length) % bannerImages.length;
    car.style.transform = `translateX(-${currentBannerIdx * 100}%)`;
    document.querySelectorAll('.dot').forEach((d,idx)=>d.classList.toggle('active', idx===currentBannerIdx));
};
window.nextBanner = () => window.goToBanner(currentBannerIdx + 1);
window.prevBanner = () => window.goToBanner(currentBannerIdx - 1);
window.openBannerEditor = function() {
    document.getElementById('banner-editor-grid').innerHTML = bannerImages.map((img, i) => `
    <div class="banner-thumb" style="aspect-ratio:3/2; position:relative; background-image:url('${img}'); background-size:cover; background-position:center; border-radius:12px; overflow:hidden; border:2px solid var(--glass-border); box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
        <input type="file" style="position:absolute; top:0; left:0; width:100%; height:100%; opacity:0; cursor:pointer; z-index:100; display:block;" onchange="window.handleBannerUpload(event, ${i})">
    </div>`).join('');
    window.openModal('banner-editor-overlay');
};
let currentBannerIdxToEdit = -1;
window.handleBannerUpload = function(e, i) {
    const f = e.target.files[0]; if(!f) return;
    currentBannerIdxToEdit = i;
    const r = new FileReader(); r.onload = (ev) => {
        const cropperImg = document.getElementById('cropper-image');
        if(!cropperImg) return;
        cropperImg.src = ev.target.result;
        window.openModal('cropper-modal-overlay');
        if (window.cropperInstance) window.cropperInstance.destroy();
        setTimeout(() => {
            window.cropperInstance = new Cropper(cropperImg, {
                aspectRatio: 3 / 2, viewMode: 0, autoCropArea: 0.8, responsive: true, checkOrientation: true
            });
        }, 300);
    }; r.readAsDataURL(f);
};
window.applyCrop = function() {
    if (!window.cropperInstance) return;
    const canvas = window.cropperInstance.getCroppedCanvas({ width: 1200, height: 800 });
    bannerImages[currentBannerIdxToEdit] = canvas.toDataURL('image/jpeg', 0.9); 
    localStorage.setItem('homeBannersV4', JSON.stringify(bannerImages));
    initBannerCarousel(); 
    window.closeModal('cropper-modal-overlay');
    window.openBannerEditor();
};
window.closeCropper = function() {
    if (window.cropperInstance) window.cropperInstance.destroy();
    window.closeModal('cropper-modal-overlay');
};

/* ---------------- IndexedDB Music Persistence ---------------- */
const DB_NAME = 'NoteAppMusicDB_vFinal'; const STORE_NAME = 'localSongs'; let db = null;
function initDB() { return new Promise(res => { const req = indexedDB.open(DB_NAME, 1); req.onupgradeneeded = e => e.target.result.createObjectStore(STORE_NAME, {keyPath:'id'}); req.onsuccess = e => { db=e.target.result; res(); }; }); }
async function saveSongs(songs) { const tx = db.transaction(STORE_NAME, 'readwrite'); const store = tx.objectStore(STORE_NAME); await store.clear(); for(const s of songs) await store.add(s); }
async function loadSongs() { return new Promise(res => { if(!db) return res([]); const req = db.transaction(STORE_NAME).objectStore(STORE_NAME).getAll(); req.onsuccess = () => res(req.result); }); }

/* ---------------- Music Player Logic ---------------- */
let player = null; let currentTrackIdx = parseInt(localStorage.getItem('lastMusicIdx')) || 0;
let isPlaying = false; let localPlaylist = []; let playerMode = localStorage.getItem('lastMusicMode') || 'collection';
let localAudioHandler = new Audio(); let isMuted = false;

async function initMusicBannerPlayer() {
    await initDB();
    const vol = document.getElementById('music-vol'); const volVal = document.getElementById('vol-value');
    if(vol) {
        const saved = localStorage.getItem('lastMusicVol') || 0.5; vol.value = saved; if(volVal) volVal.innerText = Math.round(saved*100);
        vol.oninput = e => { const v = e.target.value; if(volVal) volVal.innerText = Math.round(v*100); localAudioHandler.volume = v; if(player) player.setVolume(v*100); localStorage.setItem('lastMusicVol', v); };
    }
    
    // Progress Bar listeners
    const seek = document.getElementById('music-seek');
    localAudioHandler.ontimeupdate = () => {
        if(!seek) return;
        const pct = (localAudioHandler.currentTime / localAudioHandler.duration) * 100 || 0;
        seek.value = pct;
        document.getElementById('music-current-time').innerText = formatTime(localAudioHandler.currentTime);
        // Save current time for resume
        if (localAudioHandler.currentTime > 0) {
            localStorage.setItem('lastMusicTime', localAudioHandler.currentTime);
        }
    };
    localAudioHandler.onloadedmetadata = () => {
        document.getElementById('music-duration').innerText = formatTime(localAudioHandler.duration);
    };
    if(seek) seek.oninput = (e) => {
        const time = (e.target.value / 100) * localAudioHandler.duration;
        localAudioHandler.currentTime = time;
    };

    localPlaylist = await loadSongs();
    if(localPlaylist.length > 0 && playerMode === 'local') {
        const savedTime = parseFloat(localStorage.getItem('lastMusicTime')) || 0;
        playLocalTrack(localPlaylist[currentTrackIdx % localPlaylist.length], false, savedTime);
    }
    localAudioHandler.onended = () => { if(playerMode === 'local') window.nextTrack(); };
}

function formatTime(s) {
    if(!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const rs = Math.floor(s % 60);
    return `${m}:${rs.toString().padStart(2, '0')}`;
}

window.handleLocalFiles = async function(e) {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('audio/') || f.name.toLowerCase().endsWith('.mp3'));
    localPlaylist = files.map((f, i) => ({ id: i, title: f.name.replace(/\.[^/.]+$/, ""), data: f }));
    await saveSongs(localPlaylist); playerMode = 'local'; localStorage.setItem('lastMusicMode', 'local'); currentTrackIdx = 0;
    if(player) player.pauseVideo(); playLocalTrack(localPlaylist[0]);
};

window.togglePlay = function() {
    if(playerMode === 'collection') { 
        if(isPlaying) player.pauseVideo(); else player.playVideo(); 
    } else { 
        if(isPlaying) { 
            localAudioHandler.pause(); isPlaying=false; updateMusicUI(localPlaylist[currentTrackIdx]?.title);
        } else { 
            localAudioHandler.play().then(()=>{ isPlaying=true; updateMusicUI(localPlaylist[currentTrackIdx]?.title); }).catch(()=>{ isPlaying=false; }); 
        } 
    }
};
window.nextTrack = function() {
    if(playerMode === 'collection') { currentTrackIdx = (currentTrackIdx+1)%musicList.length; playCollectionTrack(musicList[currentTrackIdx]); }
    else if(localPlaylist.length) { currentTrackIdx = (currentTrackIdx+1)%localPlaylist.length; playLocalTrack(localPlaylist[currentTrackIdx]); }
    localStorage.setItem('lastMusicIdx', currentTrackIdx);
};
window.prevTrack = function() {
    if(playerMode === 'collection') { currentTrackIdx = (currentTrackIdx-1+musicList.length)%musicList.length; playCollectionTrack(musicList[currentTrackIdx]); }
    else if(localPlaylist.length) { currentTrackIdx = (currentTrackIdx-1+localPlaylist.length)%localPlaylist.length; playLocalTrack(localPlaylist[currentTrackIdx]); }
    localStorage.setItem('lastMusicIdx', currentTrackIdx);
};
function playCollectionTrack(t) {
    playerMode = 'collection'; localStorage.setItem('lastMusicMode', 'collection'); localAudioHandler.pause();
    const id = extractYTId(t.url); 
    const savedTime = parseFloat(localStorage.getItem('lastMusicTime')) || 0;
    if(id && player) {
        player.loadVideoById({videoId: id, startSeconds: savedTime});
    }
    updateMusicUI(t.title);
}
function playLocalTrack(t, auto=true, startTime=0) {
    playerMode = 'local'; if(player) try{player.pauseVideo();}catch(e){}
    if(localAudioHandler.src) URL.revokeObjectURL(localAudioHandler.src);
    localAudioHandler.src = URL.createObjectURL(t.data); localAudioHandler.volume = localStorage.getItem('lastMusicVol') || 0.5;
    
    localAudioHandler.oncanplay = () => {
        if(startTime > 0) {
            localAudioHandler.currentTime = startTime;
            localAudioHandler.oncanplay = null; // Prevent repeated seeks
        }
    };

    if(auto) {
        localAudioHandler.play().then(()=>{ isPlaying=true; updateMusicUI(t.title); }).catch(()=>{ isPlaying=false; updateMusicUI(t.title); }); 
    } else {
        isPlaying = false;
        updateMusicUI(t.title);
    }
}
function updateMusicUI(title) {
    const playBtn = document.getElementById('play-pause-btn');
    if(playBtn) playBtn.innerText = isPlaying ? '⏸' : '▶';
    if(title) document.querySelector('.music-now-playing').innerText = title;
    
    document.querySelector('.music-icon')?.classList.toggle('wave-animation', isPlaying);
    const wave = document.getElementById('music-wave-container');
    if(wave) {
        wave.style.opacity = isPlaying ? '1' : '0';
        // Add random jitter to wave bars if playing
        if(isPlaying) {
            wave.querySelectorAll('.wave-bar').forEach(bar => {
                bar.style.animationDuration = (0.5 + Math.random() * 0.5) + 's';
            });
        }
    }
}
function extractYTId(url) { if(!url) return null; const m = url.match(/^.*(youtu.be\/|v\/|watch\?v=|\&v=)([^#\&\?]*).*/); return (m && m[2].length === 11) ? m[2] : null; }
window.toggleMute = function() { isMuted = !isMuted; localAudioHandler.muted = isMuted; if(player) isMuted ? player.mute() : player.unMute(); document.getElementById('mute-toggle').innerText = isMuted ? '🔇' : '🔊'; };
window.adjustVol = function(delta) {
    const vol = document.getElementById('music-vol'); 
    let current = parseFloat(vol.value);
    let next = Math.min(1, Math.max(0, current + delta));
    vol.value = next;
    vol.dispatchEvent(new Event('input'));
};

window.onYouTubeIframeAPIReady = function() {
    const list = musicList.filter(m => m.url); if(!list.length) return;
    const initialId = extractYTId(musicList[currentTrackIdx]?.url || list[0].url);
    const savedTime = (playerMode === 'collection') ? (parseFloat(localStorage.getItem('lastMusicTime')) || 0) : 0;

    player = new YT.Player('youtube-player-container', { 
        height: '1', width: '1', 
        videoId: initialId, 
        playerVars: { playsinline: 1, start: Math.floor(savedTime) },
        events: { 
            'onStateChange': e => { 
                isPlaying = (e.data === YT.PlayerState.PLAYING); 
                if(e.data === YT.PlayerState.ENDED) window.nextTrack(); 
                updateMusicUI(musicList[currentTrackIdx]?.title); 
            } 
        }
    });

    // Sync YouTube time to localStorage
    setInterval(() => {
        if(player && isPlaying && playerMode === 'collection') {
            const time = player.getCurrentTime();
            if(time > 0) localStorage.setItem('lastMusicTime', time);
            
            // Sync progress bar for YT
            const seek = document.getElementById('music-seek');
            const dur = player.getDuration();
            if(seek && dur > 0) {
                seek.value = (time / dur) * 100;
                document.getElementById('music-current-time').innerText = formatTime(time);
                document.getElementById('music-duration').innerText = formatTime(dur);
            }
        }
    }, 1000);
};

/* ---------------- Global Init ---------------- */
function initHomeClock() {
    const clock = document.getElementById('home-digital-clock'); const dateEl = document.getElementById('home-date'); if(!clock || !dateEl) return;
    function tick() {
        const now = new Date(); const y = now.getFullYear(); const m = now.getMonth() + 1; const d = now.getDate();
        const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        dateEl.innerText = `${y}年${m}月${d}日 ${days[now.getDay()]}`;
        clock.innerText = now.toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    tick(); setInterval(tick, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
    initModals(); updateDashboardStats(); renderNotes(); initBannerCarousel(); initMusicBannerPlayer(); initHomeClock();
    const last = localStorage.getItem('lastView') || 'home-view'; window.showView(last);
});

// Auto-resume helper for browser policy
window.addEventListener('click', () => {
    if(isPlaying) {
        if(playerMode === 'local' && localAudioHandler.paused) {
            localAudioHandler.play().then(() => {
                const savedTime = parseFloat(localStorage.getItem('lastMusicTime')) || 0;
                if(Math.abs(localAudioHandler.currentTime - savedTime) > 5) localAudioHandler.currentTime = savedTime;
            }).catch(e => console.warn("Autoplay prevented:", e));
        }
    }
});

/* ---------------- ORE Monitor Logic ---------------- */
let seenOreMatches = new Set(JSON.parse(localStorage.getItem('seenOreMatches')) || []);
const TARGET_TEAMS = ["生活雷公", "中信鯨", "味全龍"];

function isWithinMonitoringWindow() {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 2=Tue, 3=Wed, 4=Thu, 5=Fri
    const hour = now.getHours();
    
    // 1. Tue (2), Wed (3), Thu (4): 09:00 - 22:00
    if (day >= 2 && day <= 4) {
        return hour >= 9 && hour < 22;
    }
    // 2. Fri (5): 09:00 - 17:00
    if (day === 5) {
        return hour >= 9 && hour < 17;
    }
    // 3. Others: Stop
    return false;
}

window.fetchOREData = async function(isManual = false) {
    const url = 'http://game.tinycafe.com/ore/ore.cgi';
    const container = document.getElementById('ore-match-list');
    const status = document.getElementById('ore-status-indicator');
    const btn = document.querySelector('button[onclick*="fetchOREData"]');
    
    // Check timing window (allow manual override)
    if (!isManual && !isWithinMonitoringWindow()) {
        if (status) status.innerText = `目前為休息時間 (下次監控: 星期二 09:00)`;
        if (btn) {
            btn.disabled = false;
            btn.classList.remove('loading-pulse');
            btn.innerText = '🔄 立即抓取';
        }
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.classList.add('loading-pulse'); // Keep this class for visual feedback
        btn.innerText = '⏳ 抓取中...';
    }
    if (status) status.innerText = '正在輪詢代理伺服器...';

    // Node.js method removed as per instruction to keep only browser methods
    const fetchMethods = [
        // Method 1: AllOrigins RAW (Best for Browser)
        async () => {
            const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}&_=${Date.now()}`;
            const res = await fetch(proxyUrl);
            if (!res.ok) throw new Error('A1 failed');
            const buffer = await res.arrayBuffer();
            return new TextDecoder('big5').decode(buffer);
        },
        // Method 2: CodeTabs (Excellent fallback)
        async () => {
            const res = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}&_=${Date.now()}`);
            if (!res.ok) throw new Error('A2 failed');
            const buffer = await res.arrayBuffer();
            return new TextDecoder('big5').decode(buffer);
        },
        // Method 3: CorsProxy.io
        async () => {
            const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}&_=${Date.now()}`);
            if (!res.ok) throw new Error('A3 failed');
            const buffer = await res.arrayBuffer();
            return new TextDecoder('big5').decode(buffer);
        }
    ];

    let success = false;
    for (const fetchFn of fetchMethods) {
        try {
            const html = await fetchFn();
            if (!html || html.length < 500) continue;

            const doc = new DOMParser().parseFromString(html, 'text/html');
            const matches = [];

            const tds = Array.from(doc.querySelectorAll('td'));
            const headerTd = tds.find(td => {
                const text = td.textContent;
                return text.includes('十場') && text.includes('比賽') && text.includes('戰況');
            });

            if (headerTd) {
                const table = headerTd.closest('table');
                if (table) {
                    const rows = Array.from(table.rows).slice(2);
                    rows.forEach(r => {
                        if (r.cells.length >= 2) {
                            const time = r.cells[0].textContent.trim();
                            const result = r.cells[1].textContent.trim();
                            if (time.match(/\d{2}\/\d{2}/) && result.includes('：')) {
                                matches.push(`${time}：${result}`);
                            }
                        }
                    });
                }
            }

            if (matches.length === 0) {
                const bodyText = doc.body.textContent || html;
                const regex = /(\d{2}\/\d{2}\s\d{2}:\d{2})[^\d]*?([^\n\r]+?[\d]：[\d][^\n\r]+)/g;
                let m;
                while ((m = regex.exec(bodyText)) !== null) {
                    matches.push(`${m[1]}：${m[2].trim()}`);
                    if (matches.length >= 10) break;
                }
            }

            if (matches.length > 0) {
                container.innerHTML = matches.slice(0, 10).map(m => {
                    const isTarget = TARGET_TEAMS.some(t => m.includes(t));
                    const isNew = !seenOreMatches.has(m);
                    if (isTarget && isNew) { 
                        alertNewMatch(m); 
                        seenOreMatches.add(m); 
                    }
                    return `
                        <div class="glass-panel" style="padding: 12px 18px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; border-left: 5px solid ${isTarget ? 'var(--accent-1)' : 'transparent'}; background: ${isTarget ? 'rgba(244,114,182,0.1)' : 'white'}">
                            <span style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${m}</span>
                            ${isTarget ? '<span style="font-size: 11px; font-weight: 800; color: var(--accent-1); background: white; padding: 2px 8px; border-radius: 4px;">🎯 追蹤球隊</span>' : ''}
                        </div>
                    `;
                }).join('');
                localStorage.setItem('seenOreMatches', JSON.stringify(Array.from(seenOreMatches)));
                if (status) status.innerText = `最後更新: ${new Date().toLocaleTimeString()} (監控工作中)`;
                success = true;
                break;
            }
        } catch (e) {
            console.error("Fetch attempt failed:", e);
        }
    }

    if (btn) {
        btn.disabled = false;
        btn.classList.remove('loading-pulse');
        btn.innerText = '🔄 立即抓取';
    }

    if (!success && container) {
        container.innerHTML = `<div style="text-align:center; color: var(--danger); padding: 40px;">⚠️ 目前連線稍慢，請手動點擊「立即抓取」重試。</div>`;
    }
};

function alertNewMatch(matchText) {
    // 1. Show Toast
    window.showToast(`⚾ 追蹤球隊比賽中！\n${matchText}`, true);
    
    // 2. Identify target team
    const team = TARGET_TEAMS.find(t => matchText.includes(t)) || "追蹤球隊";
    // Formalize team name: if it doesn't end with "隊", add it for the prompt
    const promptTeamName = team.endsWith('隊') ? team : `${team}隊`;

    // 3. Voice Reminder (Robust Version)
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); 
        
        // Optional: Ding before speak
        const ding = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        ding.volume = 0.5;
        ding.play().catch(()=>{});

        setTimeout(() => {
            const msg = new SpeechSynthesisUtterance();
            msg.text = `${promptTeamName}隊新出賽`; 
            msg.lang = 'zh-TW';
            msg.rate = 0.95;
            msg.pitch = 1.2;
            
            // Selection for better voices on Win/Mac
            const voices = window.speechSynthesis.getVoices();
            const preferred = voices.find(v => v.lang.includes('TW') || v.name.includes('Yating') || v.name.includes('Hanhan') || v.name.includes('Google 國語'));
            if (preferred) msg.voice = preferred;

            window.speechSynthesis.speak(msg);
        }, 1200);
    }
}

window.testVoice = function() {
    alertNewMatch("生活雷公 隊正在比賽中 (測試模式)");
    window.showToast("🔔 正在測試語音提示，請確認音量已開啟。");
};

// Start monitoring every 5 minutes
setInterval(() => window.fetchOREData(false), 5 * 60 * 1000);
// Initial fetch
setTimeout(() => window.fetchOREData(false), 2000);

/* ---------------- News Logic ---------------- */
let newsCurrentCategory = 'domestic';
window.fetchNews = async function(category = 'domestic', btn = null) {
    if (btn) {
        document.querySelectorAll('.news-tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
    }
    newsCurrentCategory = category;
    const container = document.getElementById('news-list-container');
    container.innerHTML = '<div style="text-align:center; padding: 40px;">⏳ 正在獲取最新新聞...</div>';
    
    // Yahoo News RSS feeds as source
    const feeds = {
        domestic: 'https://tw.news.yahoo.com/rss/taiwan',
        international: 'https://tw.news.yahoo.com/rss/world',
        sports: 'https://tw.news.yahoo.com/rss/sports',
        entertainment: 'https://tw.news.yahoo.com/rss/entertainment',
        health: 'https://tw.news.yahoo.com/rss/health',
        travel: 'https://tw.news.yahoo.com/rss/travel'
    };
    
    const feedUrl = feeds[category] || feeds.domestic;
    const proxies = [
        u => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}&_=${Date.now()}`,
        u => `https://corsproxy.io/?${encodeURIComponent(u)}`
    ];

    let success = false;
    for (const p of proxies) {
        try {
            const res = await fetch(p(feedUrl)); if(!res.ok) continue;
            const data = await res.json();
            const xmlText = data.contents || data;
            const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
            const items = Array.from(doc.querySelectorAll('item')).slice(0, 15);
            
            if (items.length > 0) {
                container.innerHTML = items.map(item => {
                    const title = item.querySelector('title')?.textContent || '無標題';
                    const link = item.querySelector('link')?.textContent || '#';
                    const pubDate = item.querySelector('pubDate')?.textContent || '';
                    const dateObj = new Date(pubDate);
                    const dateStr = isNaN(dateObj.getTime()) ? '' : `${dateObj.getMonth()+1}/${dateObj.getDate()} ${dateObj.getHours().toString().padStart(2,'0')}:${dateObj.getMinutes().toString().padStart(2,'0')}`;
                    const desc = item.querySelector('description')?.textContent?.replace(/<[^>]+>/g, '').substring(0, 80) + '...' || '';
                    
                    return `
                        <a href="${link}" target="_blank" class="glass-panel" style="padding: 15px; display: block; text-decoration: none; border-left: 4px solid var(--accent-2); transition: transform 0.2s;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                <h4 style="margin: 0 0 5px 0; color: var(--text-primary); font-size: 16px;">${title}</h4>
                                <span style="font-size: 11px; color: var(--text-secondary); white-space: nowrap; margin-left: 10px;">${dateStr}</span>
                            </div>
                            <p style="margin: 0; font-size: 13px; color: var(--text-secondary); line-height: 1.4;">${desc}</p>
                        </a>
                    `;
                }).join('');
                success = true; break;
            }
        } catch (e) { console.error('News Fetch Error:', e); }
    }
    if (!success) container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--danger);">⚠️ 無法獲取新聞，請稍後再試。</div>';
};

/* ---------------- Weather Logic ---------------- */
window.loadWeatherWidget = async function() {
    const container = document.getElementById('weather-widget-container');
    if (!container) return;
    container.innerHTML = '<div style="text-align:center; padding: 40px;">⏳ 正在取得氣象預報數據...</div>';
    
    try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=25.0478&longitude=121.5319&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FTaipei');
        const data = await res.json();
        const daily = data.daily;
        
        const weatherCodes = {
            0: '☀️ 晴天', 1: '🌤️ 晴多雲', 2: '⛅ 多雲', 3: '☁️ 陰天',
            45: '🌫️ 霧', 51: '🌦️ 陣雨', 61: '雨', 80: '🌧️ 雷雨'
        };

        let html = `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; padding: 10px;">`;
        for(let i=0; i<7; i++) {
            const date = new Date(daily.time[i]);
            const dayName = i === 0 ? '今日' : ['日','一','二','三','四','五','六'][date.getDay()];
            const code = daily.weather_code[i];
            const desc = weatherCodes[code] || (code > 60 ? '🌧️ 雨天' : '☁️ 陰天');
            html += `
                <div class="glass-panel" style="padding: 15px; text-align: center; border-bottom: 3px solid ${i===0?'var(--accent-1)':'transparent'}">
                    <div style="font-size: 13px; font-weight: 700; margin-bottom: 5px; color: ${i===0?'var(--accent-1)':'var(--text-secondary)'}">${dayName} (${date.getMonth()+1}/${date.getDate()})</div>
                    <div style="font-size: 24px; margin: 10px 0;">${desc.split(' ')[0]}</div>
                    <div style="font-size: 13px; font-weight: 600;">${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°</div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 5px;">${desc.split(' ')[1] || ''}</div>
                </div>
            `;
        }
        html += `</div>`;
        container.innerHTML = html;
    } catch(e) {
        container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--danger);">⚠️ 氣象預報更新暫時受阻，請手動更新。</div>';
    }
};

/* ---------------- Sports Logic ---------------- */
window.sportsMode = 'schedule';
window.sportsCurrentLeague = 'nba';
window.setSportsMode = function(mode) {
    window.sportsMode = mode;
    const btnSched = document.getElementById('sports-mode-schedule');
    const btnStand = document.getElementById('sports-mode-standings');
    if(btnSched) btnSched.classList.toggle('primary-btn', mode==='schedule');
    if(btnStand) btnStand.classList.toggle('primary-btn', mode==='standings');
    
    const schedCont = document.getElementById('sports-schedule-container');
    const standCont = document.getElementById('sports-standings-container');
    if(schedCont) schedCont.style.display = mode==='schedule' ? 'flex' : 'none';
    if(standCont) standCont.style.display = mode==='standings' ? 'flex' : 'none';
    
    if(mode==='standings') window.fetchStandings(window.sportsCurrentLeague); else window.fetchSports(window.sportsCurrentLeague);
};

window.fetchSports = async function(league = 'nba', btn = null) {
    if (btn) {
        document.querySelectorAll('li[data-league], button[data-league]').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
    }
    window.sportsCurrentLeague = league;
    const container = document.getElementById('sports-schedule-container');
    if (!container) return;
    container.innerHTML = '<div style="text-align:center; padding: 40px;">⏳ 正在獲取未來三日賽程...</div>';
    
    const dates = [];
    const now = new Date();
    for(let i=0; i<3; i++){
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        const y = d.getFullYear();
        const m = (d.getMonth()+1).toString().padStart(2,'0');
        const day = d.getDate().toString().padStart(2,'0');
        dates.push({
            param: `${y}${m}${day}`,
            display: `${m}/${day} (${['日','一','二','三','四','五','六'][d.getDay()]})`
        });
    }

    let allHtml = '';
    let hasGames = false;
    
    for (const d of dates) {
        let apiUrl = `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${d.param}`;
        if(league === 'mlb') apiUrl = `https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard?dates=${d.param}`;
        
        try {
            const res = await fetch(apiUrl);
            const data = await res.json();
            const events = data.events || [];
            
            if (events.length > 0) {
                hasGames = true;
                allHtml += `<div style="padding: 10px 0; margin-top: 10px; font-weight: 800; color: var(--accent-1); border-bottom: 2px solid rgba(0,0,0,0.05);">${d.display}</div>`;
                allHtml += events.slice(0, 15).map(ev => {
                    const comp = ev.competitions[0];
                    const t1 = comp.competitors[0];
                    const t2 = comp.competitors[1];
                    const team1 = t1.team.displayName;
                    const score1 = t1.score || '0';
                    const team2 = t2.team.displayName;
                    const score2 = t2.score || '0';
                    
                    const state = ev.status.type.state; // 'pre', 'in', 'post'
                    let statusLabel = ev.status.type.detail;
                    
                    // Convert date to Taiwan Time
                    const gameDate = new Date(ev.date);
                    const twTimeStr = gameDate.toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
                    
                    if (state === 'pre') {
                        statusLabel = `🇹🇼 ${twTimeStr}`; // Show Taiwan start time
                    } else if (state === 'post') {
                        statusLabel = "🏁 已結束";
                    } else {
                        statusLabel = `🔥 ${ev.status.type.shortDetail}`;
                    }
                    
                    const isWinner1 = t1.winner === true;
                    const isWinner2 = t2.winner === true;
                    
                    return `
                        <div class="glass-panel" style="padding: 12px; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid ${state==='in'?'var(--accent-2)':'var(--accent-1)'}; margin-top: 8px;">
                            <div style="flex: 1; text-align: right; font-weight: ${isWinner2?'800':'600'}; font-size: 14px; opacity: ${state==='post'&&!isWinner2?'0.7':'1'}">${team2} ${score2}</div>
                            <div style="flex: 0.3; text-align: center; color: var(--text-secondary); font-size: 11px; font-weight: 700;">${state==='in'?'LIVE':'vs'}</div>
                            <div style="flex: 1; text-align: left; font-weight: ${isWinner1?'800':'600'}; font-size: 14px; opacity: ${state==='post'&&!isWinner1?'0.7':'1'}">${score1} ${team1}</div>
                            <div style="font-size: 10px; background: rgba(0,0,0,0.05); padding: 3px 8px; border-radius: 6px; margin-left: 10px; font-weight: 600; min-width: 65px; text-align: center;">${statusLabel}</div>
                        </div>
                    `;
                }).join('');
            }
        } catch(e) { console.error(`Fetch fail for ${d.param}`, e); }
    }

    if (!hasGames) {
        container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--text-secondary);">目前三日內暫無賽事</div>';
    } else {
        container.innerHTML = allHtml;
    }
};

window.fetchStandings = function(league) {
     const container = document.getElementById('sports-standings-container');
     if (!container) return;
     container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--text-secondary);">🏅 本賽季排名整理中...</div>';
};

// Start extra initializations
setTimeout(() => {
    window.fetchNews('domestic');
    window.loadWeatherWidget();
    window.fetchSports('nba');
}, 1000);

/* ---------------- Favorite Collections Logic ---------------- */
window.renderMusicGrid = function() {
    const grid = document.getElementById('music-grid'); if(!grid) return;
    grid.innerHTML = musicList.map((t, i) => `
        <div class="music-card-small glass-panel" style="padding: 10px; border-radius: 12px; display: flex; flex-direction: column; gap: 8px; cursor: pointer; border: 1px solid ${currentTrackIdx === i && playerMode === 'collection' ? 'var(--accent-1)' : 'var(--glass-border)'}">
            <div class="music-thumb" style="aspect-ratio:1/1; background: ${t.coverImg ? `url('${t.coverImg}')` : 'rgba(0,0,0,0.05)'}; background-size: cover; background-position: center; border-radius: 8px;" onclick="selectMusicTrack(${i})">
                ${!t.coverImg ? '<div style="display:flex; align-items:center; justify-content:center; height:100%; font-size:24px;">🎵</div>' : ''}
            </div>
            <div style="font-size: 11px; font-weight: 600; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${t.title || '空位'}</div>
            <div style="display:flex; gap:5px;">
                <button class="glass-btn btn-small" style="flex:1; font-size:10px; padding:2px;" onclick="editMusicEntry(${i})">✏️</button>
            </div>
        </div>
    `).join('');
};

window.renderImageGrid = function() {
    const grid = document.getElementById('image-grid'); if(!grid) return;
    grid.innerHTML = imageGallery.map((img, i) => `
        <div class="image-slot glass-panel" style="aspect-ratio:1/1; position:relative; overflow:hidden; border-radius:8px; border: 1px solid var(--glass-border); background-image:url('${img}'); background-size:cover; background-position:center;">
            ${!img ? '<div style="display:flex; align-items:center; justify-content:center; height:100%; font-size:20px;">🖼️</div>' : ''}
            <input type="file" style="position:absolute; top:0; left:0; width:100%; height:100%; opacity:0; cursor:pointer;" onchange="handleRawUpload(event, 'gallery', ${i})">
        </div>
    `).join('');
};

window.selectMusicTrack = function(i) {
    if(!musicList[i].url) { editMusicEntry(i); return; }
    currentTrackIdx = i;
    playCollectionTrack(musicList[i]);
    localStorage.setItem('lastMusicIdx', i);
    renderMusicGrid();
};

window.editMusicEntry = function(i) {
    const t = musicList[i];
    document.getElementById('music-idx-input').value = i;
    document.getElementById('music-title-input').value = t.title || '';
    document.getElementById('music-url-input').value = t.url || '';
    document.getElementById('music-cover-data').value = t.coverImg || '';
    window.openModal('music-modal-overlay');
};

window.saveMusicEntry = function() {
    const i = parseInt(document.getElementById('music-idx-input').value);
    musicList[i] = {
        title: document.getElementById('music-title-input').value,
        url: document.getElementById('music-url-input').value,
        coverImg: document.getElementById('music-cover-data').value
    };
    localStorage.setItem('musicList', JSON.stringify(musicList));
    window.closeModal('music-modal-overlay');
    window.showToast('✅ 音樂收藏已更新');
    renderMusicGrid();
};

let currentUploadIdx = -1;
let currentUploadType = '';
window.handleRawUpload = function(e, type, idx = -1) {
    const f = e.target.files[0]; if(!f) return;
    currentUploadType = type;
    currentUploadIdx = idx;
    const r = new FileReader();
    r.onload = (ev) => {
        const cropperImg = document.getElementById('cropper-image');
        cropperImg.src = ev.target.result;
        window.openModal('cropper-modal-overlay');
        if (window.cropperInstance) window.cropperInstance.destroy();
        setTimeout(() => {
            window.cropperInstance = new Cropper(cropperImg, {
                aspectRatio: type==='gallery' ? 1/1 : (type==='music-cover' ? 1/1 : 3/2),
                viewMode: 1
            });
        }, 300);
    }; r.readAsDataURL(f);
};

// Re-implement applyCrop correctly
window.applyCrop = function() {
    const cropper = window.cropperInstance;
    if (!cropper) return;
    
    const canvas = cropper.getCroppedCanvas({ width: 800, height: 800 });
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    if (currentUploadType === 'gallery') {
        imageGallery[currentUploadIdx] = dataUrl;
        localStorage.setItem('imageGallery', JSON.stringify(imageGallery));
        renderImageGrid();
    } else if (currentUploadType === 'music-cover') {
        document.getElementById('music-cover-data').value = dataUrl;
        window.showToast('📸 封面已裁切');
    } else if (currentBannerIdxToEdit !== -1) {
        bannerImages[currentBannerIdxToEdit] = dataUrl;
        localStorage.setItem('homeBannersV4', JSON.stringify(bannerImages));
        initBannerCarousel();
    }
    
    window.closeCropper();
};

/* ---------------- AI Prompt Collection Logic (Tag Based) ---------------- */
window.renderAiPrompts = function() {
    const container = document.getElementById('prompts-tag-container'); if(!container) return;
    
    if(aiPrompts.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding: 20px; color: var(--text-secondary); font-size: 14px; opacity: 0.7;">尚未加入任何提示詞</div>`;
        return;
    }

    container.innerHTML = aiPrompts.map(p => `
        <button class="glass-btn" style="padding: 8px 20px; border-radius: 10px; font-weight: 600; font-size: 14px; border: 1px solid var(--accent-1); color: var(--text-primary);" 
                onclick="window.openPromptEditor(${p.id})">
            ${p.title || '未命名提示詞'}
        </button>
    `).join('');
};

window.addNewAiPrompt = function() {
    const newId = Date.now();
    aiPrompts.push({ id: newId, title: '', content: '' });
    localStorage.setItem('aiPrompts', JSON.stringify(aiPrompts));
    window.renderAiPrompts();
    window.openPromptEditor(newId);
};

window.openPromptEditor = function(id) {
    const p = aiPrompts.find(x => x.id === id); if(!p) return;
    
    const titleInput = document.getElementById('prompt-title-input');
    const contentInput = document.getElementById('prompt-content-input');
    const idInput = document.getElementById('prompt-edit-id');
    const copyBtn = document.getElementById('copy-prompt-btn');
    const delBtn = document.getElementById('delete-prompt-btn');
    
    titleInput.value = p.title;
    contentInput.value = p.content;
    idInput.value = p.id;
    
    // Bind copy/delete actions
    copyBtn.onclick = () => window.copyAiPrompt(contentInput.value);
    delBtn.onclick = () => window.deleteAiPrompt(id);
    
    window.openModal('prompt-modal-overlay');
};

window.saveAiPrompt = function() {
    const title = document.getElementById('prompt-title-input').value;
    const content = document.getElementById('prompt-content-input').value;
    const id = document.getElementById('prompt-edit-id').value;
    
    const idx = aiPrompts.findIndex(x => x.id == id);
    if (idx !== -1) {
        aiPrompts[idx].title = title;
        aiPrompts[idx].content = content;
        localStorage.setItem('aiPrompts', JSON.stringify(aiPrompts));
        window.renderAiPrompts();
        window.closeModal('prompt-modal-overlay');
        window.showToast('✅ 提示詞已儲存');
    }
};

window.deleteAiPrompt = function(id) {
    if (!confirm('確定要刪除這個提示詞嗎？')) return;
    aiPrompts = aiPrompts.filter(x => x.id != id);
    localStorage.setItem('aiPrompts', JSON.stringify(aiPrompts));
    window.renderAiPrompts();
    window.closeModal('prompt-modal-overlay');
    window.showToast('🗑️ 提示詞已刪除');
};

window.copyAiPrompt = function(text) {
    if(!text) { window.showToast('⚠️ 內容為空'); return; }
    navigator.clipboard.writeText(text).then(() => {
        window.showToast('📋 內容已複製！');
    }).catch(err => {
        window.showToast('❌ 複製失敗');
    });
};

/* ---------------- AI Tool Collection Logic (Tag Based) ---------------- */
let editorType = 'prompt'; // 'prompt' or 'tool'

window.renderAiTools = function() {
    const container = document.getElementById('tools-tag-container'); if(!container) return;
    
    if(aiTools.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding: 20px; color: var(--text-secondary); font-size: 14px; opacity: 0.7;">尚未加入任何工具</div>`;
        return;
    }

    container.innerHTML = aiTools.map(t => `
        <button class="glass-btn" style="padding: 8px 20px; border-radius: 10px; font-weight: 600; font-size: 14px; border: 1px solid var(--accent-2); color: var(--text-primary);" 
                onclick="window.openToolEditor(${t.id})">
            ${t.title || '未命名工具'}
        </button>
    `).join('');
};

window.addNewAiTool = function() {
    const newId = Date.now();
    aiTools.push({ id: newId, title: '', content: '' });
    localStorage.setItem('aiTools', JSON.stringify(aiTools));
    window.renderAiTools();
    window.openToolEditor(newId);
};

window.openToolEditor = function(id) {
    editorType = 'tool';
    const t = aiTools.find(x => x.id === id); if(!t) return;
    
    const titleInput = document.getElementById('prompt-title-input');
    const contentInput = document.getElementById('prompt-content-input');
    const idInput = document.getElementById('prompt-edit-id');
    const copyBtn = document.getElementById('copy-prompt-btn');
    const delBtn = document.getElementById('delete-prompt-btn');
    
    titleInput.value = t.title;
    titleInput.placeholder = "請在此輸入工具名稱...";
    contentInput.value = t.content;
    contentInput.placeholder = "請在此輸入工具網址或介紹...";
    idInput.value = t.id;
    
    copyBtn.innerText = "📋 複製或打開";
    copyBtn.onclick = () => {
        if (t.content.trim().startsWith('http')) {
            window.open(t.content, '_blank');
        } else {
            window.copyAiPrompt(t.content);
        }
    };
    delBtn.onclick = () => window.deleteAiTool(id);
    
    window.openModal('prompt-modal-overlay');
};

// Update existing openPromptEditor to set type
const originalOpenPromptEditor = window.openPromptEditor;
window.openPromptEditor = function(id) {
    editorType = 'prompt';
    const titleInput = document.getElementById('prompt-title-input');
    const contentInput = document.getElementById('prompt-content-input');
    const copyBtn = document.getElementById('copy-prompt-btn');
    
    titleInput.placeholder = "請在此輸入提示詞名稱...";
    contentInput.placeholder = "請在此貼上您的提示詞內容...";
    copyBtn.innerText = "📋 複製內容";
    
    originalOpenPromptEditor(id);
};

// Update save logic to handle both
window.saveAiPrompt = function() {
    const title = document.getElementById('prompt-title-input').value;
    const content = document.getElementById('prompt-content-input').value;
    const id = document.getElementById('prompt-edit-id').value;
    
    if (editorType === 'prompt') {
        const idx = aiPrompts.findIndex(x => x.id == id);
        if (idx !== -1) {
            aiPrompts[idx].title = title;
            aiPrompts[idx].content = content;
            localStorage.setItem('aiPrompts', JSON.stringify(aiPrompts));
            window.renderAiPrompts();
            window.closeModal('prompt-modal-overlay');
            window.showToast('✅ 提示詞已儲存');
        }
    } else {
        const idx = aiTools.findIndex(x => x.id == id);
        if (idx !== -1) {
            aiTools[idx].title = title;
            aiTools[idx].content = content;
            localStorage.setItem('aiTools', JSON.stringify(aiTools));
            window.renderAiTools();
            window.closeModal('prompt-modal-overlay');
            window.showToast('✅ 工具資訊已儲存');
        }
    }
};

window.deleteAiTool = function(id) {
    if (!confirm('確定要刪除這個工具收藏嗎？')) return;
    aiTools = aiTools.filter(x => x.id != id);
    localStorage.setItem('aiTools', JSON.stringify(aiTools));
    window.renderAiTools();
    window.closeModal('prompt-modal-overlay');
    window.showToast('🗑️ 工具已刪除');
};




/* ---------------- System Settings & Backup Logic ---------------- */
window.exportData = function() {
    const backup = {
        notes: JSON.parse(localStorage.getItem('notes')) || [],
        alarms: JSON.parse(localStorage.getItem('alarms')) || [],
        musicList: JSON.parse(localStorage.getItem('musicList')) || [],
        imageGallery: JSON.parse(localStorage.getItem('imageGallery')) || [],
        aiPrompts: JSON.parse(localStorage.getItem('aiPrompts')) || [],
        aiTools: JSON.parse(localStorage.getItem('aiTools')) || [],
        homeBannersV4: JSON.parse(localStorage.getItem('homeBannersV4')) || [],
        timestamp: Date.now()
    };
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `assistant_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    window.showToast('✅ 備份檔案已產生並下載');
};

window.importData = function(event) {
    const file = event.target.files[0]; if (!file) return;
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (confirm('⚠️ 警告：匯入後會覆蓋目前所有資料，且程式會自動重啟，是否確定？')) {
                if (data.notes) localStorage.setItem('notes', JSON.stringify(data.notes));
                if (data.alarms) localStorage.setItem('alarms', JSON.stringify(data.alarms));
                if (data.musicList) localStorage.setItem('musicList', JSON.stringify(data.musicList));
                if (data.imageGallery) localStorage.setItem('imageGallery', JSON.stringify(data.imageGallery));
                if (data.aiPrompts) localStorage.setItem('aiPrompts', JSON.stringify(data.aiPrompts));
                if (data.aiTools) localStorage.setItem('aiTools', JSON.stringify(data.aiTools));
                if (data.homeBannersV4) localStorage.setItem('homeBannersV4', JSON.stringify(data.homeBannersV4));
                
                window.showToast('📥 資料已恢復，正在重啟中...');
                setTimeout(() => location.reload(), 1500);
            }
        } catch (err) {
            console.error('Import failed', err);
            window.showToast('❌ 匯入失敗：檔案格式錯誤');
        }
    };
    reader.readAsText(file);
};
