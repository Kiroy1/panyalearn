/* Review Flash: paket 100 kartu, jadwal, dan 4 tombol nilai. */
let latihanPaket=false,retryTimer=null,ekstra={tgl:'',n:0};
const NILAI={again:'Ulangi',hard:'Sulit',good:'Ingat',easy:'Mudah'};
const tgl=d=>new Date(d).toLocaleDateString('en-CA');
const tanggalPanjang=d=>d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short'});

/* ---------- Data ---------- */
const riwayat=c=>data.reviews.filter(r=>String(r.flashcard_id)===String(c.id)); // terbaru dulu
const latestReview=c=>data.reviews.find(r=>String(r.flashcard_id)===String(c.id));
const jatuhTempo=h=>!h?.next_review_at||new Date(h.next_review_at)<=new Date();
const todayReviewedIds=()=>new Set(data.reviews.filter(r=>tgl(r.reviewed_at)===tgl(new Date())).map(r=>String(r.flashcard_id)));
const tunggakan=()=>data.flashcards.filter(c=>{const h=latestReview(c);return h&&h.rating!=='again'&&jatuhTempo(h)});
const getDailyReviewLimit=()=>100; // jaga-jaga kalau file lain masih memanggilnya

/* ---------- Paket 100 kartu ---------- */
const paket=()=>user?.user_metadata?.paket;
function kartuPaket(){
 const ids=new Set((paket()?.ids||[]).map(String));
 return data.flashcards.filter(c=>ids.has(String(c.id)));
}
const baruHariIni=()=>kartuPaket().filter(c=>{const h=riwayat(c);return h.length&&tgl(h[h.length-1].reviewed_at)===tgl(new Date())}).length;

function jatahBaru(){
 const p=paket();
 if(!p)return 0;
 const belum=kartuPaket().filter(c=>!latestReview(c)).length,tadi=baruHariIni();
 let target=0;
 if(p.hari.includes(new Date().getDay())&&tunggakan().length<=30){
  const akhir=new Date(p.mulai+'T00:00');akhir.setDate(akhir.getDate()+20); // 3 minggu
  let sisaHari=0;
  for(const d=new Date(tgl(new Date())+'T00:00');d<=akhir;d.setDate(d.getDate()+1))if(p.hari.includes(d.getDay()))sisaHari++;
  target=sisaHari?Math.min(15,Math.ceil((belum+tadi)/sisaHari)):7;
  if(data.reviews.slice(0,30).filter(r=>r.rating==='again'||r.rating==='hard').length>12)target=Math.ceil(target/2);
 }
 if(ekstra.tgl===tgl(new Date()))target=Math.max(target,ekstra.n);
 return Math.max(0,Math.min(belum,target-tadi));
}

async function mulaiPaket(hari){
 const urut=c=>data.folders.findIndex(f=>String(f.id)===String(c.folder_id));
 const ids=data.flashcards.filter(c=>!latestReview(c)).sort((a,b)=>urut(a)-urut(b)||a.id-b.id).slice(0,100).map(c=>c.id);
 if(!ids.length){alert('Semua kartu sudah pernah dipelajari 🎉');return}
 const r=await db.auth.updateUser({data:{paket:{no:(paket()?.no||0)+1,mulai:tgl(new Date()),hari,ids}}});
 if(r.error){alert('Gagal menyimpan paket: '+r.error.message);return}
 user=r.data.user;closeModal();render();
}

function pilihHari(){
 const nama=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],awal=paket()?.hari||[1,2,3,4,5];
 modal('Pilih hari belajar',`<form id="form">${nama.map((n,i)=>`<label><input type="checkbox" name="h" value="${i}" style="width:auto" ${awal.includes(i)?'checked':''}> ${n}</label>`).join('')}
  <button style="width:100%;margin-top:12px">Mulai paket</button></form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  const hari=new FormData(e.target).getAll('h').map(Number);
  if(hari.length)await mulaiPaket(hari);else alert('Pilih minimal 1 hari.');
 };
}

/* ---------- Antrean ---------- */
const reviewFolderCards=()=>data.flashcards.filter(c=>!reviewFolderId||String(c.folder_id)===String(reviewFolderId));

function dueReviewCards(){
 const due=reviewFolderCards().filter(c=>jatuhTempo(latestReview(c)));
 const ulang=due.filter(c=>latestReview(c)?.rating==='again');
 const lama=due.filter(c=>latestReview(c)&&latestReview(c).rating!=='again')
  .sort((a,b)=>new Date(latestReview(a).next_review_at)-new Date(latestReview(b).next_review_at));
 let baru=due.filter(c=>!latestReview(c)).sort((a,b)=>a.id-b.id);
 if(!reviewFolderId){ // semua folder: ikut paket
  const ids=new Set((paket()?.ids||[]).map(String));
  baru=baru.filter(c=>ids.has(String(c.id))).slice(0,jatahBaru());
 }
 return [...ulang,...lama,...baru];
}

const waitingReviewCards=()=>reviewFolderCards().filter(c=>latestReview(c)?.rating==='again'&&!jatuhTempo(latestReview(c)))
 .sort((a,b)=>new Date(latestReview(a).next_review_at)-new Date(latestReview(b).next_review_at));
const allReviewCards=()=>latihanPaket?kartuPaket():reviewFolderCards();
const activeReviewCards=()=>reviewMode==='retry'?waitingReviewCards():reviewMode==='all'?allReviewCards():dueReviewCards();
const currentReviewIndex=()=>reviewMode==='retry'?retryIndex:reviewMode==='all'?allReviewIndex:cardIndex;
function setCurrentReviewIndex(v){
 if(reviewMode==='retry')retryIndex=v;else if(reviewMode==='all')allReviewIndex=v;else cardIndex=v;
}

/* ---------- Tampilan ---------- */
function progresPaket(){
 if(!paket())return `<div class="notice">Belum ada paket.</div><button id="paketMulai">🎯 Pilih hari & mulai paket 100 kartu</button>`;
 const k=kartuPaket(),n=k.filter(c=>latestReview(c)).length;
 return `<p>Paket ${paket().no}: ${n}/${k.length} kartu</p><div class="progress"><span style="width:${k.length?n/k.length*100:0}%"></span></div>`;
}

function reviewCardMarkup(c,index,total){
 const h=latestReview(c),id=esc(c.id);
 const q=encodeURIComponent(`Jelaskan kata/kalimat bahasa Jepang "${c.front}"${c.reading?` (${c.reading})`:''}, artinya "${c.back}". Beri 2 contoh kalimat sederhana beserta artinya, dalam bahasa Indonesia.`);
 const tombol=(r,kelas,teks)=>`<button class="${kelas}" data-rate="${r}" data-rate-card="${id}">${teks}</button>`;
 return `<div class="card flash"><div>
  <span class="badge">${showBack?'Jawaban':'Pertanyaan'}</span>
  <div class="jp" style="margin:18px 0">${esc(showBack?c.back:c.front)}</div>
  ${showBack&&c.reading?`<div>${esc(c.reading)}</div>`:''}
  ${showBack&&c.example?`<p class="muted">${esc(c.example)}</p>`:''}
 </div></div>
 <p class="muted small">${esc(data.folders.find(f=>String(f.id)===String(c.folder_id))?.name||'Tanpa folder')} · ${h?'Terakhir: '+NILAI[h.rating]:'Belum pernah direview'}</p>
 <button id="flip" class="secondary" style="width:100%">${showBack?'Lihat pertanyaan':'Tampilkan jawaban'}</button>
 ${showBack?`<div class="ask-ai"><span>💬 Tanya AI</span><a href="https://chatgpt.com/?q=${q}" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new?q=${q}" target="_blank" rel="noopener">Claude</a></div>`:''}
 <div class="row" style="margin-top:10px"><button class="ghost" id="prev">Sebelumnya</button><span class="small">${index+1}/${total}</span><button class="ghost" id="next">Berikutnya</button></div>
 ${reviewMode!=='all'?`<div class="actions">${tombol('again','danger','🔁 Ulangi')}${tombol('hard','secondary','😓 Sulit')}${tombol('good','good','✓ Ingat')}${tombol('easy','ghost','⚡ Mudah')}</div>`:''}`;
}

function reviewPage(){
 if(reviewMode!=='all')latihanPaket=false;
 const list=activeReviewCards(),index=Math.min(currentReviewIndex(),Math.max(0,list.length-1));
 setCurrentReviewIndex(index);
 const waiting=waitingReviewCards().length;
 const bisaTambah=reviewMode==='due'&&!reviewFolderId&&!list.length&&kartuPaket().some(c=>!latestReview(c));
 // Muat ulang otomatis saat kartu "Ulangi" waktunya tiba.
 clearTimeout(retryTimer);
 const next=data.flashcards.map(latestReview).filter(h=>h?.rating==='again'&&!jatuhTempo(h)).map(h=>new Date(h.next_review_at)-Date.now());
 if(next.length)retryTimer=setTimeout(()=>{if(page==='review')render()},Math.min(...next)+500);
 return `<div class="panel">
  <h2 class="title">🔁 Review Flash</h2>
  <label for="reviewFolder">Folder yang direview</label>
  <select id="reviewFolder"><option value="">Semua folder</option>${data.folders.map(f=>`<option value="${esc(f.id)}" ${String(f.id)===String(reviewFolderId)?'selected':''}>${esc(f.name)}</option>`).join('')}</select>
  ${reviewFolderId?'':progresPaket()}
  <p class="muted small">${list.length} kartu${waiting?` · ${waiting} menunggu diulang`:''}</p>
  ${list[index]?reviewCardMarkup(list[index],index,list.length):'<div class="empty">Tidak ada kartu untuk saat ini. 🎉</div>'}
  <div class="actions">
  ${bisaTambah?'<button id="tambahKartu">➕ 10 kartu lagi</button>':''}
  ${reviewMode!=='retry'&&waiting?`<button class="secondary" id="showRetry">🔁 Ulangi sekarang (${waiting})</button>`:''}
  ${reviewMode!=='due'?'<button class="secondary" id="showDue">← Review terjadwal</button>':'<button class="ghost" id="showAll">Latihan semua kartu</button>'}
  </div></div>`;
}


/* ---------- Beranda ---------- */
function paketPanel(){
 if(!paket())return `<div class="panel" style="margin-top:14px">${progresPaket()}</div>`;
 const k=kartuPaket(),dipelajari=k.filter(c=>latestReview(c)).length;
 const nempel=k.filter(c=>['good','easy'].includes(latestReview(c)?.rating)).length;
 const selesai=dipelajari===k.length&&nempel>=Math.ceil(k.length*0.9);
 return `<div class="panel" style="margin-top:14px">
  <h2 class="title">🎯 Paket ${paket().no}</h2>
  <p>Dipelajari ${dipelajari}/${k.length} · Sudah nempel ${nempel}</p>
  <div class="progress"><span style="width:${k.length?dipelajari/k.length*100:0}%"></span></div>
  <p class="muted small">Hari ini: ${jatahBaru()} kartu baru · ${tunggakan().length} ulangan jatuh tempo</p>
  ${selesai?'<div class="notice">🎉 Paket selesai!</div><div class="actions"><button class="secondary" id="paketUlang">🔁 Ulangi</button><button id="paketLanjut">➡️ Lanjut</button></div>':''}
 </div>`;
}

function jadwalPanel(){
 const awal=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),hariIni=awal(new Date());
 const hari=Array.from({length:14},(_,i)=>{const t=new Date(hariIni);t.setDate(t.getDate()+i);return {t,kartu:[]}});
 for(const c of data.flashcards){
  const h=latestReview(c);
  if(!h?.next_review_at)continue;
  const i=Math.max(0,Math.round((awal(new Date(h.next_review_at))-hariIni)/86400000));
  if(i<14)hari[i].kartu.push(c);
 }
 return `<div class="panel" style="margin-top:14px"><h2 class="title">📅 Jadwal review</h2>
  <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">${hari.map(x=>`<div style="border:1px solid ${x.kartu.length?'var(--accent)':'var(--line)'};border-radius:10px;padding:6px 2px;text-align:center;font-size:11px;opacity:${paket()&&!paket().hari.includes(x.t.getDay())?.5:1}">
   <div>${x.t.toLocaleDateString('id-ID',{weekday:'short'})}</div><div>${x.t.getDate()}</div><b>${x.kartu.length||'·'}</b></div>`).join('')}</div>
  ${hari.filter(x=>x.kartu.length).map(x=>`<details class="item"><summary><b>${tanggalPanjang(x.t)}</b> · ${x.kartu.length} kartu</summary>${x.kartu.slice(0,50).map(c=>`<p>${esc(c.front)} <span class="muted">${esc(c.back)}</span></p>`).join('')}</details>`).join('')}
 </div>`;
}

const berandaAsli=homePage;
homePage=()=>berandaAsli()+paketPanel()+jadwalPanel();

// Ambil data paket terbaru supaya HP dan laptop sama.
const muatAsli=loadData;
loadData=async function(){
 const r=await db.auth.getUser();
 if(r.data?.user)user=r.data.user;
 await muatAsli();
};

document.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 if(id==='paketMulai')pilihHari();
 if(id==='tambahKartu'){ekstra={tgl:tgl(new Date()),n:baruHariIni()+10};cardIndex=0;render()}
 if(id==='paketUlang'){latihanPaket=true;page='review';reviewMode='all';reviewFolderId=null;allReviewIndex=0;showBack=false;render()}
 if(id==='paketLanjut'&&(tunggakan().length<=30||confirm('Ulanganmu masih banyak. Tetap lanjut?')))pilihHari();
});
