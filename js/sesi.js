/* Sesi belajar: nilai ditampung dulu, disimpan sekaligus di halaman ringkasan.
   Pasang tepat setelah review.js. */
let lihatRingkasan=false,menyimpanSesi=false,antrian=[];
const kunciSesi=()=>'antrian-review-'+user.id;
function bacaSesi(){try{return JSON.parse(localStorage.getItem(kunciSesi()))||[]}catch{return []}}
function tulisSesi(){try{localStorage.setItem(kunciSesi(),JSON.stringify(antrian))}catch{alert('Nilai tidak bisa ditampung di perangkat ini. Jangan tutup halaman sebelum disimpan.')}}

rateCard=function(rating,cardId){
 const c=data.flashcards.find(x=>String(x.id)===String(cardId));
 if(!c)return;
 const h=latestReview(c);
 const lama=h&&h.rating!=='again'?Math.round((new Date(h.next_review_at)-new Date(h.reviewed_at))/86400000):0;
 const hari=Math.min(365,rating==='again'?5/1440
  :rating==='hard'?Math.max(1,Math.round(lama*1.2))
  :rating==='good'?(lama<1?1:lama<6?6:Math.round(lama*2.5))
  :(lama<1?4:Math.max(10,Math.round(lama*3.5))));
 const catatan={user_id:user.id,flashcard_id:c.id,rating,hari,
  reviewed_at:new Date().toISOString(),next_review_at:new Date(Date.now()+hari*86400000).toISOString()};
 antrian.push(catatan);tulisSesi();
 data.reviews.unshift(catatan); // supaya antrean kartu langsung ikut berubah
 showBack=false;
 if(reviewMode==='all')allReviewIndex++;
 render();
 if(typeof Maskot!=='undefined'){
  if(rating==='good'||rating==='easy')Maskot.tampil('すごい！ Ingatanmu mantap!','senang');
  else Maskot.tampil('がんばって！ Kita ulang lagi nanti ya.','salah');
 }
};

// Sebar jadwal ke hari belajar yang paling sepi.
function bagiJadwal(){
 const aktif=paket()?.hari?.length?paket().hari:[0,1,2,3,4,5,6];
 const terakhir=new Map();
 antrian.forEach(a=>terakhir.set(String(a.flashcard_id),a));
 const beban={};
 const tambah=d=>{const k=tgl(d);beban[k]=(beban[k]||0)+1};
 for(const c of data.flashcards){
  if(terakhir.has(String(c.id)))continue;
  const h=latestReview(c);
  if(h?.next_review_at)tambah(h.next_review_at);
 }
 const urutan={hard:0,good:1,easy:2};
 const jadwal=new Map();
 [...terakhir.values()].filter(a=>a.rating!=='again').sort((a,b)=>urutan[a.rating]-urutan[b.rating]).forEach(a=>{
  const d=new Date(a.reviewed_at);d.setHours(0,0,0,0);d.setDate(d.getDate()+a.hari);
  // Sulit: hari belajar terdekat. Lainnya boleh digeser supaya rata.
  const pilihan=a.rating==='hard'?1:a.hari<=4?2:3;
  const calon=[];
  while(calon.length<pilihan){if(aktif.includes(d.getDay()))calon.push(new Date(d));d.setDate(d.getDate()+1)}
  const pilih=calon.reduce((x,y)=>(beban[tgl(y)]||0)<(beban[tgl(x)]||0)?y:x);
  tambah(pilih);
  jadwal.set(a,pilih.toISOString());
 });
 return {jadwal,beban,aktif};
}

function ringkasanSesi(){
 const {beban,aktif}=bagiJadwal();
 const hari=[],d=new Date();d.setHours(0,0,0,0);
 while(hari.length<5){d.setDate(d.getDate()+1);if(aktif.includes(d.getDay()))hari.push(new Date(d))}
 return `<div class="panel">
  <h2 class="title">📋 Hasil belajar</h2>
  <p>${Object.entries(NILAI).map(([r,n])=>`${n}: <b>${antrian.filter(a=>a.rating===r).length}</b>`).join(' &nbsp; ')}</p>
  <p class="muted small">Jadwal 5 hari belajar berikutnya</p>
  ${hari.map(x=>`<div class="item row"><span>${tanggalPanjang(x)}</span><b>${beban[tgl(x)]||0} kartu</b></div>`).join('')}
  <p class="muted small">Nilai baru ada di perangkat ini sampai kamu simpan.</p>
  <button id="simpanSesi" style="width:100%" ${menyimpanSesi?'disabled':''}>${menyimpanSesi?'Menyimpan...':'Simpan jadwal'}</button>
  <button class="ghost" id="kembaliSesi" style="width:100%;margin-top:8px">Kembali belajar</button>
 </div>`;
}

async function simpanSesi(){
 if(menyimpanSesi||!antrian.length)return;
 menyimpanSesi=true;render();
 try{
  const {jadwal}=bagiJadwal();
  const baris=antrian.map(a=>{
   const {hari,...isi}=a;
   return {...isi,next_review_at:jadwal.get(a)||a.next_review_at};
  });
  const r=await db.from('review_history').insert(baris);
  if(r.error){alert('Gagal menyimpan: '+r.error.message);return}
  antrian=[];tulisSesi();lihatRingkasan=false;
  if(typeof syncStreak==='function'){await syncStreak();showFlame()}
  else if(typeof updateStreak==='function')await updateStreak();
  await loadData();
  page='home';
 }catch(e){
  alert('Terjadi kesalahan saat menyimpan: '+(e?.message||e));
 }finally{
  menyimpanSesi=false;render();
 }
}

const reviewAsli=reviewPage;
reviewPage=()=>{
 const html=reviewAsli();
 if(!antrian.length)return html;
 const habis=reviewMode!=='all'&&!dueReviewCards().length&&!waitingReviewCards().length;
 if(lihatRingkasan||habis)return ringkasanSesi();
 return html+`<button id="selesaiSesi" style="width:100%;margin-top:12px">Selesai belajar (${antrian.length} nilai)</button>`;
};

const muatSebelumSesi=loadData;
loadData=async function(){
 await muatSebelumSesi();
 antrian=bacaSesi();
 data.reviews.unshift(...[...antrian].reverse()); // nilai yang belum disimpan
};

document.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 if(id==='selesaiSesi'){lihatRingkasan=true;render()}
 if(id==='kembaliSesi'){lihatRingkasan=false;reviewMode='due';cardIndex=0;render()}
 if(id==='simpanSesi')simpanSesi();
});
