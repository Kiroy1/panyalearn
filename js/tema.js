/* Menu pilihan tema di samping tombol Keluar. */
(()=>{
 const themes={malam:'🌙 Malam',sakura:'🌸 Sakura',laut:'🌊 Laut',pantai:'🏖️ Pantai',alam:'🌿 Alam',nightcity:'🌃 Night City'};
 // Muat tema.css sendiri, jadi tidak perlu baris <link> di index.html.
const link=document.createElement('link');
link.rel='stylesheet';
link.href='tema.css?v=10';
document.head.appendChild(link);
 let saved='malam';
 try{saved=localStorage.getItem('tema')||saved}catch(e){}
 if(!themes[saved])saved='malam';
 const apply=name=>{
  document.documentElement.dataset.theme=name;
  try{localStorage.setItem('tema',name)}catch(e){}
 };
 const pick=document.createElement('select');
 pick.setAttribute('aria-label','Pilih tema');
 pick.style.cssText='width:auto;margin-left:auto';
 for(const [value,label] of Object.entries(themes))pick.add(new Option(label,value,false,value===saved));
 pick.onchange=()=>apply(pick.value);
 document.getElementById('logoutBtn').before(pick);
 apply(saved);
})();
/* HP: pindahkan menu ke paling atas */
if(matchMedia('(max-width:600px)').matches){
 const menu=document.querySelector('.nav'),atas=document.querySelector('.top');
 if(menu&&atas)atas.before(menu);
}
