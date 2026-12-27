function homePage(){
 let completed=data.progress.filter(x=>x.status==='completed').length;
 return `<div class="panel">
 <h2 class="title">Beranda belajar 🇯🇵</h2>
 <p class="muted">Selamat belajar, ${esc(profile.display_name||user.email)}.</p>
 <div class="stats">
 <div class="stat"><span class="muted small">Pelajaran</span><b>${data.lessons.length}</b></div>
 <div class="stat"><span class="muted small">Kosakata</span><b>${data.vocabulary.length}</b></div>
 <div class="stat"><span class="muted small">Flashcard</span><b>${data.flashcards.length}</b></div>
 <div class="stat"><span class="muted small">Selesai</span><b>${completed}</b></div>
 </div>
 ${streakCalendar()}
 <div class="actions">
 <button data-jump="lessons">Lanjutkan pelajaran</button>
 <button class="secondary" data-jump="flashcards">Review flashcard</button>
 </div></div>`;
}

function bindHome(){
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  page=b.dataset.jump;
  if(page==='review'){reviewFolderId=null;reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;}
  render();
 });
}
