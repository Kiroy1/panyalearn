function lessonPage(){
 return `<div class="panel">
 <div class="row wraprow"><h2 class="title">Pelajaran</h2>${admin()?'<button id="newLesson">+ Pelajaran</button>':''}</div>
 ${data.lessons.length?data.lessons.map(l=>{
  let p=data.progress.find(x=>x.lesson_id===l.id);
  return `<article class="item">
  <div class="row wraprow"><h3>${esc(l.title)}</h3><span class="badge">${esc(l.level||'Materi')}</span></div>
  <p>${esc(l.description||'')}</p>
  <div class="progress"><span style="width:${p?.progress_percent||0}%"></span></div>
  <p class="small muted">${p?.progress_percent||0}% · ${esc(p?.status||'not_started')}</p>
  <div class="actions">
  <button data-progress="${l.id}">Tandai selesai</button>
  ${isFav('lesson_id',l.id)?'<span class="badge">★ Favorit</span>':`<button class="ghost" data-fav-lesson="${l.id}">☆ Favorit</button>`}
  ${admin()?`<button class="ghost" data-edit-lesson="${l.id}">Edit</button><button class="danger" data-del="lessons:${l.id}">Hapus</button>`:''}
  </div></article>`;
 }).join(''):'<div class="empty">Belum ada pelajaran yang dapat ditampilkan.</div>'}
 </div>`;
}

async function markLesson(id){
 let r=await db.from('user_progress').upsert({
  user_id:user.id,lesson_id:id,status:'completed',progress_percent:100,
  updated_at:new Date().toISOString()
 },{onConflict:'user_id,lesson_id'});
 if(r.error){alert(r.error.message);return}
 await updateStreak();await loadData();render();
}

function categoryForm(){
 modal('Tambah kategori',`<form id="form">
 <label>Nama kategori</label><input name="name" required>
 <label>Deskripsi</label><textarea name="description"></textarea>
 <label>Urutan</label><input name="sort_order" type="number" value="0">
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();let f=new FormData(e.target);
  await save('categories',{name:f.get('name'),description:f.get('description'),sort_order:+f.get('sort_order')});
 };
}

function lessonForm(l={}){
 modal(l.id?'Edit pelajaran':'Tambah pelajaran',`<form id="form">
 <label>Judul</label><input name="title" required value="${esc(l.title||'')}">
 <label>Deskripsi</label><textarea name="description">${esc(l.description||'')}</textarea>
 <label>Kategori</label><select name="category_id">
 <option value="">Tanpa kategori</option>
 ${data.categories.map(c=>`<option value="${c.id}" ${l.category_id==c.id?'selected':''}>${esc(c.name)}</option>`).join('')}
 </select>
 <div class="two">
 <div><label>Level</label><select name="level">${['N5','N4','N3','N2','N1'].map(x=>`<option ${l.level===x?'selected':''}>${x}</option>`).join('')}</select></div>
 <div><label>Urutan</label><input name="sort_order" type="number" value="${l.sort_order||0}"></div>
 </div>
 <label><input type="checkbox" name="is_published" style="width:auto" ${l.is_published?'checked':''}> Publikasikan</label>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();let f=new FormData(e.target);
  await save('lessons',{
   title:f.get('title'),description:f.get('description'),
   category_id:f.get('category_id')?+f.get('category_id'):null,
   level:f.get('level'),sort_order:+f.get('sort_order'),
   is_published:f.has('is_published')
  },l.id);
 };
}

function bindLessons(){
 document.querySelectorAll('[data-progress]').forEach(b=>b.onclick=()=>markLesson(+b.dataset.progress));
 document.querySelectorAll('[data-fav-lesson]').forEach(b=>b.onclick=()=>favorite({lesson_id:+b.dataset.favLesson}));
 document.querySelectorAll('[data-edit-lesson]').forEach(b=>b.onclick=()=>lessonForm(data.lessons.find(x=>x.id==b.dataset.editLesson)));
}
