/* Daily review target and local progress counter. */

// Target harian dipisah per akun.
function dailyLimitKey(){
 return 'dailyReviewLimit_'+user.id;
}

function getDailyReviewLimit(){
 const saved=Number(localStorage.getItem(dailyLimitKey()));
 return [20,30,40].includes(saved)?saved:20;
}

function setDailyReviewLimit(value){
 const limit=Number(value);
 if(![20,30,40].includes(limit))return;
 localStorage.setItem(dailyLimitKey(),String(limit));
}

// Kartu unik yang sudah direview hari ini, dibaca dari database.
function todayReviewedIds(){
 const today=new Date().toLocaleDateString('en-CA');
 return new Set(data.reviews
  .filter(r=>new Date(r.reviewed_at).toLocaleDateString('en-CA')===today)
  .map(r=>String(r.flashcard_id)));
}

function getTodayReviewCount(){
 return todayReviewedIds().size;
}


function reviewDailyLimitControl(){
 const limit=getDailyReviewLimit();
 const count=getTodayReviewCount();
 const progress=Math.min(100,(count/limit)*100);

 return `
  <div class="review-daily-setting">
   <label for="dailyReviewLimit">Target review harian</label>

   <select id="dailyReviewLimit">
    <option value="20" ${limit===20?'selected':''}>20 kartu</option>
    <option value="30" ${limit===30?'selected':''}>30 kartu</option>
    <option value="40" ${limit===40?'selected':''}>40 kartu</option>
   </select>

   <p>Progress hari ini: ${count}/${limit} kartu</p>

   <div style="height:8px;background:var(--border,#ddd);border-radius:10px;overflow:hidden">
    <div style="height:100%;width:${progress}%;background:var(--primary,#4b8);border-radius:10px"></div>
   </div>

   <p class="muted small">
    ${count>=limit
      ?'Target hari ini tercapai! 🎉 Mau tambah? Pakai "Latihan semua kartu".'
      :`Kurang ${limit-count} kartu lagi untuk mencapai target.`}
   </p>
  </div>
 `;
}

/* Flashcard and Review Flash page rendering + review list helpers. */

function flashPage(){
 const count=id=>data.flashcards.filter(c=>String(c.folder_id)===String(id)).length;
 return `<div class="panel">
 <div class="row wraprow">
 <div><h2 class="title">📁 Flashcard</h2><p class="muted small">Kelompokkan kartu berdasarkan jenis atau topik.</p></div>
 <button id="newFolder">+ Tambah folder</button>
 </div>
 ${data.folders.length?data.folders.map(f=>`<article class="item">
 <div class="row wraprow">
 <div><h3>📁 ${esc(f.name)}</h3><span class="muted small">${count(f.id)} flashcard</span></div>
 <div class="actions">
 <button data-open-folder="${f.id}">Buka folder</button>
 <button class="ghost" data-edit-folder="${f.id}">Ubah nama</button>
 <button class="danger" data-delete-folder="${f.id}">Hapus folder</button>
 </div></div></article>`).join(''):'<div class="empty">Belum ada folder.</div>'}
 </div>`;
}

function folderDetailPage(){
 const folder=data.folders.find(f=>String(f.id)===String(activeFolderId));
 if(!folder){activeFolderId=null;return flashPage()}
 const cards=data.flashcards.filter(c=>String(c.folder_id)===String(folder.id));
 return `<div class="panel">
 <div class="row wraprow">
 <div><button class="ghost" id="backFolders">← Semua folder</button>
 <h2 class="title" style="margin-top:12px">📁 ${esc(folder.name)}</h2>
 <span class="muted small">${cards.length} flashcard</span></div>
 <div class="actions">
 <button id="newCard">+ Tambah kartu</button>
 <button class="secondary" id="importCards">⬆ Import CSV</button>
 <button id="studyFolder">Mulai belajar</button>
 </div></div>
 ${cards.length?cards.map(c=>`<article class="item">
 <div class="jp">${esc(c.front)}</div>
 ${c.reading?`<div class="muted">${esc(c.reading)}</div>`:''}
 <b>${esc(c.back)}</b>
 ${c.example?`<p class="muted small">${esc(c.example)}</p>`:''}
 <div class="actions">
 <button class="ghost" data-edit-card="${c.id}">Edit</button>
 <button class="danger" data-del="flashcards:${c.id}">Hapus</button>
 </div></article>`).join(''):'<div class="empty">Folder ini masih kosong. Tambahkan kartu atau import CSV.</div>'}
 </div>`;
}

function latestReview(card){
 return data.reviews.find(r=>String(r.flashcard_id)===String(card.id));
}

function reviewFolderCards(){
 return data.flashcards.filter(card=>
  !reviewFolderId||String(card.folder_id)===String(reviewFolderId)
 );
}

function allDueReviewCards(){
 return reviewFolderCards().filter(card=>{
  const h=latestReview(card);
  return !h||!h.next_review_at||new Date(h.next_review_at)<=new Date();
 }).sort((a,b)=>{
  const dateA=latestReview(a)?.next_review_at;
  const dateB=latestReview(b)?.next_review_at;
  return new Date(dateA||0)-new Date(dateB||0);
 });
}

// Kartu "Ulangi" yang waktunya tiba tampil paling depan dan tidak kena jatah.
function dueReviewCards(){
 const seen=todayReviewedIds();
 const due=allDueReviewCards();
 const isAgain=c=>latestReview(c)?.rating==='again';
 const quota=Math.max(0,getDailyReviewLimit()-seen.size);
 const fresh=due.filter(c=>!isAgain(c)&&!seen.has(String(c.id))).slice(0,quota);
 return [...due.filter(isAgain),...fresh];
}

function allReviewCards(){
 return reviewFolderCards();
}

function waitingReviewCards(){
 const time=c=>new Date(latestReview(c).next_review_at);
 return reviewFolderCards().filter(c=>latestReview(c)?.rating==='again'&&time(c)>new Date())
  .sort((a,b)=>time(a)-time(b));
}

function activeReviewCards(){
 if(reviewMode==='retry')return waitingReviewCards();
 return reviewMode==='all'?allReviewCards():dueReviewCards();
}

function currentReviewIndex(){
 if(reviewMode==='retry')return retryIndex;
 return reviewMode==='all'?allReviewIndex:cardIndex;
}

function setCurrentReviewIndex(value){
 if(reviewMode==='retry')retryIndex=value;
 else if(reviewMode==='all')allReviewIndex=value;
 else cardIndex=value;
}

// Link ke AI dengan pertanyaan tentang kartu ini yang sudah terisi.
function askAiLinks(c){
 const q=encodeURIComponent(
  `Jelaskan kata/kalimat bahasa Jepang "${c.front}"${c.reading?` (${c.reading})`:''}, artinya "${c.back}". `+
  'Beri 2 contoh kalimat sederhana beserta artinya, dalam bahasa Indonesia.'
 );
 return `<div class="ask-ai"><span>💬 Tanya AI</span>
  <a href="https://chatgpt.com/?q=${q}" target="_blank" rel="noopener">ChatGPT</a>
  <a href="https://claude.ai/new?q=${q}" target="_blank" rel="noopener">Claude</a>
 </div>`;
}

function reviewCardMarkup(c,index,total,last,originalNumber){
 if(!c)return `<div class="empty">Tidak ada kartu di kelompok ini.</div>`;

 return `<div class="card flash">
  <div>
   <span class="badge">Kartu #${originalNumber} · ${showBack?'Jawaban':'Pertanyaan'}</span>
   <div class="jp" style="margin:18px 0">${esc(showBack?c.back:c.front)}</div>
   ${showBack&&c.reading?`<div>${esc(c.reading)}</div>`:''}
   ${showBack&&c.example?`<p class="muted">${esc(c.example)}</p>`:''}
  </div>
 </div>

 <p class="muted small">${esc(data.folders.find(f=>String(f.id)===String(c.folder_id))?.name||'Tanpa folder')} · ${last?'Review terakhir: '+(last.rating==='again'?'Ulangi':'Ingat'):'Belum pernah direview'}</p>

 <button id="flip" class="secondary" style="width:100%">${showBack?'Lihat pertanyaan':'Tampilkan jawaban'}</button>
 ${showBack?askAiLinks(c):''}

 <div class="row" style="margin-top:10px">
  <button class="ghost" id="prev">Sebelumnya</button>
  <span class="small">${index+1}/${total}</span>
  <button class="ghost" id="next">Berikutnya</button>
 </div>

 ${reviewMode!=='all'?`
 <div class="actions">
  <button class="danger" data-rate="again" data-rate-card="${esc(c.id)}">🔁 Ulangi</button>
  <button class="good" data-rate="good" data-rate-card="${esc(c.id)}">✓ Ingat</button>
 </div>
 `:''}`;
}

// Pilihan folder di halaman Review.
function reviewFolderPicker(){
 return `<label for="reviewFolder">Folder yang direview</label>
  <select id="reviewFolder">
   <option value="">Semua folder</option>
   ${data.folders.map(f=>`<option value="${esc(f.id)}" ${String(f.id)===String(reviewFolderId)?'selected':''}>${esc(f.name)}</option>`).join('')}
  </select>`;
}

let retryTimer=null;
function reviewPage(){
 const active=activeReviewCards();
 let index=currentReviewIndex();
 if(index>=active.length)index=Math.max(0,active.length-1);
 setCurrentReviewIndex(index);
 const c=active[index];
 const last=c?latestReview(c):null;
 const number=c?data.flashcards.findIndex(x=>String(x.id)===String(c.id))+1:0;

 // Kartu "Ulangi" yang belum 5 menit: muat ulang halaman saat waktunya tiba.
 const waiting=reviewFolderCards().map(latestReview)
  .filter(h=>h?.rating==='again'&&new Date(h.next_review_at)>new Date())
  .map(h=>new Date(h.next_review_at)-Date.now());
 // Hitung mundur ke kartu ulangan terdekat, diperbarui tiap detik.
 clearInterval(retryTimer);
 const nextAt=waiting.length?Date.now()+Math.min(...waiting):0;
 const sisa=()=>{
  const d=Math.max(0,Math.ceil((nextAt-Date.now())/1000));
  return `${Math.floor(d/60)}:${String(d%60).padStart(2,'0')}`;
 };
 if(waiting.length)retryTimer=setInterval(()=>{
  if(page!=='review'){clearInterval(retryTimer);return}
  if(Date.now()<nextAt+500){
   const el=document.getElementById('retryCountdown');
   if(el)el.textContent=sisa();
   return;
  }
  clearInterval(retryTimer);
  if(reviewMode==='due'){cardIndex=0;showBack=false} // langsung ke kartu ulangan
  render();
 },1000);

 const info=reviewMode==='retry'?`Mengulang lebih awal · ${active.length} kartu`:reviewMode==='all'?'Latihan semua kartu (jadwal tidak berubah)':
  `${active.length} kartu siap direview${waiting.length?` · ${waiting.length} menunggu diulang (<b id="retryCountdown">${sisa()}</b>)`:''}`;

 return `<div class="panel">
  <h2 class="title">🔁 Review Flash</h2>
  ${reviewFolderPicker()}
  ${reviewDailyLimitControl()}
  <p class="muted small">${info}</p>
  ${c?reviewCardMarkup(c,index,active.length,last,number):'<div class="empty">Tidak ada kartu untuk saat ini. 🎉</div>'}
  <div class="actions">
  ${reviewMode!=='retry'&&waiting.length?`<button class="secondary" id="showRetry">🔁 Ulangi sekarang (${waiting.length})</button>`:''}
  ${reviewMode!=='due'
   ?'<button class="secondary" id="showDue">← Kembali ke review terjadwal</button>'
   :'<button class="ghost" id="showAll">Latihan semua kartu</button>'}
  </div>
 </div>`;
}

/* Flashcard review persistence, ratings, and schedule updates. */

async function rateCard(rating,cardId){
 const c=data.flashcards.find(x=>String(x.id)===String(cardId));
 if(!c)return;
 if(savingReviews.has(String(c.id)))return;
 const history=data.reviews.filter(x=>String(x.flashcard_id)===String(c.id));
 let consecutiveGood=0;
 for(const item of history){
  if(item.rating!=='good')break;
  consecutiveGood++;
 }
 let automaticDays;
 if(rating==='again')automaticDays=5/1440;
 else if(consecutiveGood===0)automaticDays=1;
 else if(consecutiveGood===1)automaticDays=6;
 else{
  const previous=history[0]?.next_review_at&&history[0]?.reviewed_at?
   (new Date(history[0].next_review_at)-new Date(history[0].reviewed_at))/86400000:6;
  automaticDays=Math.max(1,Math.round(previous*2.5));
 }
 await saveCardReview(c,rating,automaticDays);
}

async function saveCardReview(card,rating,days){
 const lockId=String(card.id);
 if(savingReviews.has(lockId))return;
 savingReviews.add(lockId);
 const previousMode=reviewMode;
 const previousIndex=currentReviewIndex();
 try{
  const next=new Date(Date.now()+days*86400000).toISOString();
  const result=await db.from('review_history').insert({
   user_id:user.id,flashcard_id:card.id,rating,next_review_at:next
  });
  if(result.error){
   alert('Gagal menyimpan review: '+result.error.message);
   return;
  }

  // Aturan streak ada di core.js.
  if(typeof syncStreak==='function'){await syncStreak();showFlame();}
  else if(typeof updateStreak==='function')await updateStreak();

  await loadData();
  showBack=false;
  reviewMode=previousMode;
  if(previousMode==='all'){
   allReviewIndex=Math.min(previousIndex+1,Math.max(0,allReviewCards().length-1));
  }else{
   const remaining=activeReviewCards();
   const stillThere=remaining.findIndex(x=>String(x.id)===lockId);
   if(previousMode==='retry')retryIndex=0;
   else setCurrentReviewIndex(stillThere>=0?stillThere:Math.min(previousIndex,Math.max(0,remaining.length-1)));
  }
  render();
  if (typeof Maskot !== 'undefined') {
  if (rating === 'good') Maskot.tampil('すごい！ Ingatanmu mantap!', 'senang');
  else Maskot.tampil('がんばって！ Kita ulang lagi nanti ya.', 'salah');
}
 }catch(error){
  console.error(error);
  alert('Terjadi kesalahan saat menyimpan review: '+(error?.message||error));
 }finally{
  savingReviews.delete(lockId);
 }
}

/* Flashcard folder/card forms and CSV import. */

function folderForm(f={}){
 modal(f.id?'Ubah folder':'Buat folder',`<form id="form">
 <label>Nama folder</label><input name="name" required maxlength="80" value="${esc(f.name||'')}">
 <button style="width:100%;margin-top:12px">Simpan folder</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  let name=new FormData(e.target).get('name').trim();
  if(name)await save('flashcard_folders',{user_id:user.id,name,sort_order:f.sort_order||data.folders.length},f.id);
 };
}

/* ==============================
   CSV IMPORT - BAGIAN DIPERBAIKI
   ============================== */

function importCardsForm(){
 modal('Import flashcard dari CSV',`
 <p class="muted small">
 Pilih folder tujuan dan CSV hingga 700 kartu.
 Kolom wajib: <b>front</b> dan <b>back</b>.
 Kolom tambahan: <b>reading</b>, <b>example</b>, <b>deck_name</b>.
 </p>

 <label>Folder tujuan</label>
 <select id="importFolder" required>
 ${data.folders.map(f=>`
 <option value="${f.id}" ${String(f.id)===String(activeFolderId)?'selected':''}>
 ${esc(f.name)}
 </option>`).join('')}
 </select>

 <div class="notice">
 Contoh: front = 日本語, back = bahasa Jepang,
 reading = にほんご, example = 日本語を勉強しています。,
 deck_name = N5 Harian.
 Baris pertama harus berisi nama kolom.
 </div>

 <button type="button" class="ghost" id="downloadCsvTemplate">
 Unduh template CSV
 </button>

 <label for="csvFile">Pilih file CSV</label>

 <label class="file-picker" for="csvFile">
 <span aria-hidden="true">📂</span>
 <span>
 <span id="csvPickerTitle">Klik untuk memilih file</span>
 <span class="file-picker-name" id="csvFileName">
 Belum ada file yang dipilih
 </span>
 </span>
 <input
  id="csvFile"
  type="file"
  accept=".csv,text/csv,application/vnd.ms-excel"
  aria-label="Pilih file CSV"
 >
 </label>

 <div id="importStatus" class="status muted" aria-live="polite"></div>

 <button id="startCsvImport" style="width:100%;margin-top:12px" type="button">
 Import kartu
 </button>
 `);

 $('downloadCsvTemplate').onclick=()=>{
  let csv='front,back,reading,example,deck_name\n"日本語","bahasa Jepang","にほんご","日本語を勉強しています。","N5 Harian"\n';
  let a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='template_flashcard_japanese.csv';
  a.click();
  URL.revokeObjectURL(a.href);
 };

 $('csvFile').addEventListener('change',e=>{
  const file=e.target.files?.[0];

  $('csvFileName').textContent=file?
   `${file.name} · ${(file.size/1024).toFixed(1)} KB`:
   'Belum ada file yang dipilih';

  $('csvPickerTitle').textContent=file?
   'File berhasil dipilih':
   'Klik untuk memilih file';

  status('importStatus',file?'File siap diimpor.':'');
 });

 $('startCsvImport').onclick=runCsvImport;
}

function parseCsv(text){
 let rows=[],row=[],field='',quoted=false;

 for(let i=0;i<text.length;i++){
  let ch=text[i],next=text[i+1];

  if(quoted){
   if(ch==='"'&&next==='"'){field+='"';i++}
   else if(ch==='"')quoted=false;
   else field+=ch;
  }
  else if(ch==='"')quoted=true;
  else if(ch===','){row.push(field);field=''}
  else if(ch==='\n'){row.push(field);rows.push(row);row=[];field=''}
  else if(ch!=='\r')field+=ch;
 }

 if(field.length||row.length){row.push(field);rows.push(row)}

 return rows.filter(r=>r.some(v=>String(v).trim()!==''));
}

async function runCsvImport(){
 let file=$('csvFile').files[0];

 if(!file){
  status('importStatus','Pilih file CSV terlebih dahulu.');
  return;
 }

 let raw=await file.text();
 let rows=parseCsv(raw.replace(/^\ufeff/,''));

 if(rows.length<2){
  status('importStatus','CSV tidak berisi data kartu.');
  return;
 }

 let headers=rows.shift().map(x=>x.trim().toLowerCase());
 let find=(...names)=>names.map(n=>headers.indexOf(n)).find(i=>i>=0);

 let fi=find('front','japanese','depan','kata_jepang');
 let bi=find('back','meaning','arti','belakang');
 let ri=find('reading','bacaan');
 let ei=find('example','example_japanese','contoh');
 let di=find('deck_name','deck','kategori');

 if(fi===undefined||bi===undefined){
  status('importStatus','Kolom front dan back wajib ada. Unduh template untuk melihat format.');
  return;
 }

 let folderId=$('importFolder')?.value;

 if(!folderId){
  status('importStatus','Pilih folder tujuan.');
  return;
 }

 let cards=rows.map(r=>({
  user_id:user.id,
  folder_id:Number(folderId),
  front:(r[fi]||'').trim(),
  back:(r[bi]||'').trim(),
  reading:ri===undefined?null:(r[ri]||'').trim()||null,
  example:ei===undefined?null:(r[ei]||'').trim()||null,
  deck_name:di===undefined?'Kosakata saya':(r[di]||'').trim()||'Kosakata saya'
 })).filter(c=>c.front&&c.back);

 if(!cards.length){
  status('importStatus','Tidak ditemukan baris dengan front dan back terisi.');
  return;
 }

 if(cards.length>700){
  status('importStatus',`File berisi ${cards.length} kartu. Maksimal 700 kartu per import.`);
  return;
 }

 if(!confirm(`Import ${cards.length} kartu ke akun ini? Kartu yang sudah ada tidak dihapus.`))return;

 let btn=$('startCsvImport');
 btn.disabled=true;
 let done=0;

 for(let i=0;i<cards.length;i+=100){
  let batch=cards.slice(i,i+100);
  let res=await db.from('flashcards').insert(batch);

  if(res.error){
   status('importStatus',`Gagal pada batch ${Math.floor(i/100)+1}. ${done} kartu berhasil disimpan. Error: ${res.error.message}`);
   btn.disabled=false;
   return;
  }

  done+=batch.length;
  status('importStatus',`Mengimpor... ${done}/${cards.length}`);
 }

 closeModal();
 await loadData();
 page='flashcards';
 render();
 alert(`${done} flashcard berhasil diimpor.`);
}

function cardForm(w={}){
 const isCard=w.front!==undefined;
 const current=w.folder_id||activeFolderId||data.folders[0]?.id||'';
 modal(isCard?'Edit flashcard':'Buat flashcard',`<form id="form">
 <label>Folder</label>
 <select name="folder_id" required>
 ${data.folders.map(f=>`<option value="${f.id}" ${String(f.id)===String(current)?'selected':''}>${esc(f.name)}</option>`).join('')}
 </select>
 <label>Depan / Jepang</label><input name="front" required value="${esc(w.front||w.japanese||'')}">
 <label>Belakang / arti</label><input name="back" required value="${esc(w.back||w.meaning||'')}">
 <label>Bacaan</label><input name="reading" value="${esc(w.reading||'')}">
 <label>Contoh</label><textarea name="example">${esc(w.example||w.example_japanese||'')}</textarea>
 <button style="width:100%;margin-top:12px">Simpan kartu</button>
 </form>`);

 $('form').onsubmit=async e=>{
  e.preventDefault();
  let f=new FormData(e.target);
  await save('flashcards',{
   user_id:user.id,
   folder_id:Number(f.get('folder_id')),
   vocabulary_id:isCard?(w.vocabulary_id??null):(w.id??null),
   front:f.get('front'),
   back:f.get('back'),
   reading:f.get('reading')||null,
   example:f.get('example')||null,
   deck_name:w.deck_name||null
  },isCard?w.id:undefined);
 };
}

/* Event handlers dedicated to Flashcard and Review Flash. */

function bindFlashcardEvents(){
 if($('dailyReviewLimit'))$('dailyReviewLimit').onchange=e=>{setDailyReviewLimit(e.target.value);render()};
 if($('reviewFolder'))$('reviewFolder').onchange=e=>{
  reviewFolderId=e.target.value||null;
  cardIndex=0;retryIndex=0;allReviewIndex=0;showBack=false;render();
 };
 if($('newFolder'))$('newFolder').onclick=()=>folderForm();
 if($('backFolders'))$('backFolders').onclick=()=>{activeFolderId=null;render()};
 if($('studyFolder'))$('studyFolder').onclick=()=>{
  reviewFolderId=activeFolderId;
  page='review';reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;render();
 };
 if($('newCard'))$('newCard').onclick=()=>cardForm();
 if($('importCards'))$('importCards').onclick=importCardsForm;

 document.querySelectorAll('[data-open-folder]').forEach(b=>b.onclick=()=>{
  activeFolderId=b.dataset.openFolder;render();
 });
 document.querySelectorAll('[data-edit-folder]').forEach(b=>b.onclick=()=>{
  folderForm(data.folders.find(f=>String(f.id)===b.dataset.editFolder));
 });
 document.querySelectorAll('[data-delete-folder]').forEach(b=>b.onclick=async()=>{
  let id=b.dataset.deleteFolder;
  let n=data.flashcards.filter(c=>String(c.folder_id)===String(id)).length;
  if(!confirm(n?`Folder berisi ${n} kartu. Hapus folder dan semua kartunya?`:'Hapus folder ini?'))return;
  let r=await db.from('flashcard_folders').delete().eq('id',id);
  if(r.error){alert(r.error.message);return}
  activeFolderId=null;await loadData();render();
 });
 document.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>{
  cardForm(data.flashcards.find(c=>String(c.id)===b.dataset.editCard));
 });

 document.querySelectorAll('[data-card-from]').forEach(b=>b.onclick=()=>{
  let w=data.vocabulary.find(x=>x.id==b.dataset.cardFrom);
  cardForm(w);
 });

 document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>rateCard(b.dataset.rate,b.dataset.rateCard));
 if($('showDue'))$('showDue').onclick=()=>{reviewMode='due';cardIndex=0;showBack=false;render()};
 if($('showRetry'))$('showRetry').onclick=()=>{reviewMode='retry';retryIndex=0;showBack=false;render()};
 if($('showAll'))$('showAll').onclick=()=>{reviewMode='all';allReviewIndex=0;showBack=false;render()};

 if($('flip'))$('flip').onclick=()=>{showBack=!showBack;render()};
 if($('prev'))$('prev').onclick=()=>{
  const list=activeReviewCards();if(!list.length)return;
  setCurrentReviewIndex((currentReviewIndex()-1+list.length)%list.length);
  showBack=false;render();
 };
 if($('next'))$('next').onclick=()=>{
  const list=activeReviewCards();if(!list.length)return;
  setCurrentReviewIndex((currentReviewIndex()+1)%list.length);
  showBack=false;render();
 };
}
