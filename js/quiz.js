/* Kuis bergaya permainan: satu soal per layar, waktu, skor, dan combo. */

const QUIZ_SECONDS=20;
const QUIZ_COLORS=['#e21b3c','#1368ce','#d89e00','#26890c','#864cbf','#0a8f8f'];
let game=null,quizTimer=null;

const shuffle=list=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
};
const playable=()=>data.quizzes.filter(q=>q.quiz_options?.length>1&&q.quiz_options.some(o=>o.is_correct));

function startQuiz(limit){
 const list=shuffle(playable()).slice(0,limit).map(q=>({...q,quiz_options:shuffle(q.quiz_options)}));
 if(!list.length)return;
 game={owner:user.id,list,index:0,score:0,combo:0,best:0,right:0,wrong:[]};
 nextQuestion();
}

function nextQuestion(){
 Object.assign(game,{answered:false,picked:null,points:0,start:Date.now()});
 clearTimeout(quizTimer);
 quizTimer=setTimeout(()=>answerQuiz(null),QUIZ_SECONDS*1000);
 render();
}

function answerQuiz(optionId){
 const g=game;
 if(!g||g.answered)return;
 clearTimeout(quizTimer);
 const q=g.list[g.index],o=q.quiz_options.find(x=>x.id===optionId);
 g.answered=true;g.picked=optionId;
 if(o?.is_correct){
  const left=Math.max(0,1-(Date.now()-g.start)/(QUIZ_SECONDS*1000));
  g.combo++;g.right++;g.best=Math.max(g.best,g.combo);
  g.points=600+Math.round(400*left)+Math.min(g.combo-1,5)*100;
  g.score+=g.points;
 }else{g.combo=0;g.wrong.push(q)}
 if(o)db.from('user_answers').insert({user_id:user.id,quiz_id:q.id,selected_option_id:o.id,is_correct:o.is_correct})
  .then(r=>{if(r.error)console.warn('user_answers',r.error.message)});
 if(page==='quiz')render();
 quizTimer=setTimeout(async()=>{
  if(game!==g)return;
  g.index++;
  if(g.index<g.list.length){if(page==='quiz')nextQuestion();else{g.index--;g.paused=true}return}
  g.done=true;
  if(page==='quiz')render();
  await saveScore(g);await updateStreak();await loadData();
 },q.explanation?4000:2000);
}

let rank=null;

async function saveScore(g){
 if(g.list.length!==5&&g.list.length!==10)return;
 const r=await db.from('quiz_scores').insert({
  user_id:user.id,name:(profile.display_name||'Pengguna').slice(0,40),
  total:g.list.length,correct:g.right,score:g.score
 });
 if(r.error)alert('Skor tidak masuk ranking: '+r.error.message);
}

async function loadRank(total,week){
 const mine=rank={total,week,rows:null};
 render();
 let q=db.from('quiz_scores').select('user_id,name,score,correct').eq('total',total);
 if(week){
  const monday=new Date();monday.setHours(0,0,0,0);
  monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  q=q.gte('created_at',monday.toISOString());
 }
 const r=await q.order('score',{ascending:false}).limit(1000);
 if(rank!==mine)return;
 const seen=new Set();
 // Satu baris per pengguna: skor terbaiknya.
 mine.rows=(r.data||[]).filter(x=>!seen.has(x.user_id)&&seen.add(x.user_id));
 mine.error=r.error?.message;
 if(page==='quiz')render();
}

function rankPage(){
 const rows=rank.rows||[],me=rows.findIndex(x=>x.user_id===user.id);
 const line=(x,i)=>`<div class="row item" style="${x.user_id===user.id?'outline:2px solid #864cbf':''}">
  <span>${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(x.name)}</span><b>${x.score}</b></div>`;
 const tab=(label,total,week)=>`<button class="${rank.total===total&&rank.week===week?'':'secondary'}" data-rank="${total}:${week?1:0}">${label}</button>`;
 const gap=me>0?rows[me-1].score-rows[me].score:0;
 return `<div class="panel">
  <h2 class="title">🏆 Ranking</h2>
  <div class="actions">${tab('5 soal',5,rank.week)}${tab('10 soal',10,rank.week)}</div>
  <div class="actions">${tab('Minggu ini',rank.total,true)}${tab('Sepanjang masa',rank.total,false)}</div>
  ${rank.error?`<p>Gagal memuat: ${esc(rank.error)}</p>`:!rank.rows?'<p>Memuat...</p>':!rows.length?'<div class="empty">Belum ada skor. Jadilah yang pertama!</div>':
   rows.slice(0,10).map(line).join('')+(me>=10?'<p>…</p>'+line(rows[me],me):'')}
  ${me>0?`<p>Kurang <b>${gap+1}</b> poin untuk naik satu peringkat.</p>`:''}
  <button class="ghost" id="closeRank">← Kembali</button>
 </div>`;
}

function quizPage(){
 if(rank)return rankPage();
 if(game&&game.owner!==user.id)game=null;
 if(!game)return quizMenu();
 if(game.done)return quizResult();
 const q=game.list[game.index],left=(Date.now()-game.start)/1000;
 const correct=q.quiz_options.find(o=>o.is_correct);
 return `<style>@keyframes quizbar{from{width:100%}to{width:0}}</style>
 <div class="panel" style="text-align:center">
  <div class="row"><span>Soal ${game.index+1}/${game.list.length}</span><b>⭐ ${game.score}</b><span>${game.combo>1?'🔥 '+game.combo+'x':''}</span></div>
  ${game.answered?'':`<div style="height:10px;background:#ddd;border-radius:9px;margin:10px 0;overflow:hidden"><div style="height:100%;background:#864cbf;animation:quizbar ${QUIZ_SECONDS}s linear -${left}s forwards"></div></div>`}
  <h2 style="margin:28px 0">${esc(q.question)}</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">
  ${q.quiz_options.map((o,i)=>{
   const dim=game.answered&&!o.is_correct&&o.id!==game.picked;
   const mark=!game.answered?'':o.is_correct?'✅ ':o.id===game.picked?'❌ ':'';
   return `<button data-answer="${o.id}" ${game.answered?'disabled':''} style="background:${QUIZ_COLORS[i%6]};color:#fff;min-height:90px;font-size:18px;opacity:${dim?.3:1}">${mark}${esc(o.option_text)}</button>`;
  }).join('')}
  </div>
  ${game.answered?`<h3>${game.points?'Benar! +'+game.points:(game.picked===null?'Waktu habis!':'Belum tepat.')}</h3>
   <p>${game.points?'':'Jawaban: <b>'+esc(correct.option_text)+'</b>. '}${esc(q.explanation||'')}</p>`:''}
  <button class="ghost" id="quitQuiz">Keluar dari kuis</button>
 </div>`;
}

function quizResult(){
 const total=game.list.length;
 return `<div class="panel" style="text-align:center">
  <h2 class="title">🏆 Selesai!</h2>
  <h1>⭐ ${game.score}</h1>
  <p>Benar ${game.right} dari ${total} (${Math.round(game.right/total*100)}%) · combo terbaik ${game.best}x</p>
  ${game.wrong.map(q=>`<div class="item"><b>${esc(q.question)}</b><br>✅ ${esc(q.quiz_options.find(o=>o.is_correct).option_text)}</div>`).join('')}
  <div class="actions"><button data-start="${total}">Main lagi</button><button class="secondary" data-rank="${total===5?5:10}:1">🏆 Lihat ranking</button><button class="ghost" id="quitQuiz">Kembali</button></div>
 </div>`;
}

function quizMenu(){
 const n=playable().length;
 return `<div class="panel">
 <h2 class="title">🎮 Kuis</h2>
 <button class="secondary" data-rank="10:1">🏆 Lihat ranking</button>
 ${n?`<p>${n} soal tersedia · ${QUIZ_SECONDS} detik per soal</p>
  <div class="actions">${[5,10].filter(x=>x<n).map(x=>`<button data-start="${x}">Main ${x} soal</button>`).join('')}<button data-start="${n}">Main semua</button></div>`
  :'<div class="empty">Belum ada kuis.</div>'}
 ${admin()?`<h3>Kelola soal</h3>
  <button id="newQuiz">+ Tambah kuis</button> <button class="secondary" id="importQuiz">⬆ Import CSV</button>
  ${data.quizzes.map(q=>`<div class="row item"><span>${esc(q.question)}</span><button class="danger" data-del="quizzes:${q.id}">Hapus</button></div>`).join('')}`:''}
 </div>`;
}

function quizForm(){
 modal('Tambah kuis',`<form id="form">
 <label>Pelajaran</label>
 <select name="lesson_id">
 <option value="">Tanpa pelajaran</option>
 ${data.lessons.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join('')}
 </select>
 <label>Pertanyaan</label><textarea name="question" required></textarea>
 <label>Penjelasan</label><textarea name="explanation"></textarea>
 <label>Opsi (satu per baris)</label><textarea name="options" required></textarea>
 <label>Nomor jawaban benar</label><input name="correct" type="number" min="1" value="1" required>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);

 $('form').onsubmit=async e=>{
  e.preventDefault();
  let f=new FormData(e.target);
  let opts=String(f.get('options')).split('\n').map(x=>x.trim()).filter(Boolean);
  let correct=+f.get('correct');

  if(opts.length<2||!Number.isInteger(correct)||correct<1||correct>opts.length){
   alert('Isi minimal 2 pilihan dan nomor jawaban yang benar.');
   return;
  }
  const btn=e.submitter;
  btn.disabled=true;

  let ins=await db.from('quizzes').insert({
   lesson_id:f.get('lesson_id')?+f.get('lesson_id'):null,
   question:f.get('question'),
   explanation:f.get('explanation')||null
  }).select().single();

  if(ins.error){btn.disabled=false;alert(ins.error.message);return}

  let rows=opts.map((option_text,i)=>({
   quiz_id:ins.data.id,
   option_text,
   is_correct:i+1===correct,
   sort_order:i
  }));

  let r=await db.from('quiz_options').insert(rows);
  if(r.error){
   await db.from('quizzes').delete().eq('id',ins.data.id);
   btn.disabled=false;
   alert('Gagal menyimpan pilihan: '+r.error.message);
   return;
  }

  closeModal();
  await loadData();
  render();
 };
}

function bindQuiz(){
 document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{
  const [total,week]=b.dataset.rank.split(':').map(Number);
  loadRank(total,!!week);
 });
 if($('closeRank'))$('closeRank').onclick=()=>{rank=null;render()};
 document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>startQuiz(+b.dataset.start));
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answerQuiz(+b.dataset.answer));
 if($('quitQuiz'))$('quitQuiz').onclick=()=>{clearTimeout(quizTimer);game=null;render()};
 // Lanjutkan permainan yang tertunda karena pindah halaman.
 if(page==='quiz'&&game?.paused){game.paused=false;game.index++;nextQuestion()}
}
