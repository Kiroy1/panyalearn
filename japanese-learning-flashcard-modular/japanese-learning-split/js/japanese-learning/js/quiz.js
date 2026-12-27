function quizPage(){
 return `<div class="panel">
 <h2 class="title">Kuis</h2>
 ${data.quizzes.length?data.quizzes.map((q,i)=>`<article class="item">
 <b>${i+1}. ${esc(q.question)}</b>
 <div class="stack" style="margin-top:10px">
 ${(q.quiz_options||[]).sort((a,b)=>a.sort_order-b.sort_order).map(o=>`<button class="ghost" data-answer="${q.id}:${o.id}">${esc(o.option_text)}</button>`).join('')}
 </div>
 <div id="qmsg${q.id}" class="status muted"></div>
 ${admin()?`<button class="danger" data-del="quizzes:${q.id}">Hapus</button>`:''}
 </article>`).join(''):'<div class="empty">Belum ada kuis.</div>'}
 ${admin()?'<button id="newQuiz">+ Tambah kuis</button> <button class="secondary" id="importQuiz">⬆ Import CSV</button>':''}
 </div>`;
}

async function answerQuiz(pair){
 let [qid,oid]=pair.split(':').map(Number);
 let q=data.quizzes.find(x=>x.id===qid);
 let o=q?.quiz_options.find(x=>x.id===oid);
 if(!o)return;
 let r=await db.from('user_answers').insert({
  user_id:user.id,quiz_id:qid,selected_option_id:oid,is_correct:o.is_correct
 });
 if(r.error){alert('Gagal menyimpan jawaban: '+r.error.message);return}
 let el=$('qmsg'+qid);
 if(el)el.textContent=(o.is_correct?'Benar!':'Belum tepat.')+(q.explanation?' '+q.explanation:'');
 await updateStreak();await loadData();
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

  if(!opts.length||correct<1||correct>opts.length){
   alert('Nomor jawaban benar tidak valid.');
   return;
  }

  let ins=await db.from('quizzes').insert({
   lesson_id:f.get('lesson_id')?+f.get('lesson_id'):null,
   question:f.get('question'),
   explanation:f.get('explanation')||null
  }).select().single();

  if(ins.error){alert(ins.error.message);return}

  let rows=opts.map((option_text,i)=>({
   quiz_id:ins.data.id,
   option_text,
   is_correct:i+1===correct,
   sort_order:i
  }));

  let r=await db.from('quiz_options').insert(rows);
  if(r.error){
   alert('Kuis dibuat, opsi gagal disimpan: '+r.error.message);
   return;
  }

  closeModal();
  await loadData();
  render();
 };
}

function bindQuiz(){
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answerQuiz(b.dataset.answer));
}
