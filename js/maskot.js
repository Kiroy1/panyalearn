/* Maskot interaktif V8 (gambar ./img/cat.gif, nengok kanan-kiri, tidur normal, sadar tema/musim/tab, anti-repetitif) */
'use strict';

const Maskot = {
  timer: null,
  idleTimer: null,
  chatTimer: null,
  nengokTimer: null,
  sedangTidur: false,
  dragged: false,
  riwayat: [], // Menyimpan 10 kalimat terakhir agar tidak diulang
  ekspresi: {
    diam: './img/cat.gif',
    senang: './img/cat.gif',
    salah: './img/cat.gif',
     tidur: './img/cat-sleep.gif'
  },

  // 1. Komentar sesuai data-theme di tema.css (12 kalimat per tema)
  komentarTema: {
    malam: [
      'Tema Malam adem di mata buat belajar larut malam 🌙',
      'Lagi di tema Malam nih. Jangan begadang terus ya!',
      'Suasana gelap gini bikin fokus naik. Mantap!',
      'Kalau mau suasana lebih cerah, coba tema Sakura atau Pantai deh!',
      'Yoru (夜) artinya malam. Cocok banget sama tema sekarang.',
      'Di Jepang, malam hari waktunya minum teh hangat sambil baca catatan.',
      'Tenang banget ya suasana tema Malam ini.',
      'Mata masih aman kan? Jangan terlalu dekat ke layar!',
      'Hoshi (星) artinya bintang. Coba hafal 1 kanji sebelum tidur!',
      'Belajar malam itu sunyi, jadi gampang banget masuk ke ingatan.',
      'Oyasumi (おやすみ) buat nanti kalau kamu sudah selesai belajar.',
      'Tema Malam gini paling enak sambil dengerin lagu Jepang santai.'
    ],
    sakura: [
      'Wah, tema Sakura! Kelopak bunganya bikin berasa di Jepang 🌸',
      'Haru (春) itu musim semi—pas banget sama tema Sakura ini!',
      'Suasana Sakura bikin hati tenang buat hafal kosakata.',
      'Di Jepang ada tradisi hanami (花見), piknik sambil lihat sakura!',
      'Sakura mekar cuma sebentar, jadi semangat belajarmu jangan ikut sebentar ya!',
      'Warna pink lembutnya bikin betah buka flashcard.',
      'Kalau lihat bunga sakura, orang Jepang sering bilang "kirei!" (きれい).',
      'Mau coba suasana beda? Sekali-kali intip tema Laut atau Alam!',
      'Hanabira (花びら) artinya kelopak bunga. Cantik ya!',
      'Suasana romantis dan kalem gini enak buat baca contoh kalimat.',
      'Pernah bayangin jalan di bawah pohon sakura di Kyoto?',
      'Pink lembut + kosakata Jepang = kombinasi paling aesthetic!'
    ],
    laut: [
      'Tema Laut! Umi (海) artinya laut dalam bahasa Jepang 🌊',
      'Ombaknya kalem banget, enak buat fokus review flashcard.',
      'Di tema Laut ini serasa belajar di bawah permukaan samudra.',
      'Nami (波) artinya ombak. Sambil belajar sambil kebayang suara pantai ya!',
      'Biru laut itu bikin pikiran lebih jernih saat hafal kanji.',
      'Jepang itu negara kepulauan, jadi budaya lautnya kuat banget.',
      'Kalau lagi panas, tema Laut ini kelihatan segar banget!',
      'Tetap fokus ya, jangan sampai tenggelam di lautan kosakata!',
      'Sakana (魚) artinya ikan. Sushi paling enak ya dari ikan segar!',
      'Ao (青) artinya biru. Warna tema ini beneran menenangkan.',
      'Suasana bawah laut gini cocok buat marathon review kartu.',
      'Kujira (鯨) artinya paus. Jangan lupa selesaikan target kecil hari ini!'
    ],
    pantai: [
      'Tema Pantai! Cerah banget bikin semangat naik ☀️',
      'Natsu (夏) itu musim panas—cocok buat vibe Pantai ini!',
      'Cahaya mataharinya bikin suasana belajar jadi santai.',
      'Di Jepang, musim panas identik sama kembang api (hanabi / 花火).',
      'Sore-sore di pantai sambil minum es teh, wah enak banget!',
      'Sunahama (砂浜) artinya pantai berpasir.',
      'Energi tema Pantai ini cocok buat kejar target review harian!',
      'Kalau silau saat malam, ganti aja ke tema Malam atau Alam.',
      'Taiyou (太陽) artinya matahari. Semangatmu juga harus secerah ini!',
      'Kakigoori (かき氷) itu es serut Jepang yang wajib pas musim panas.',
      'Suasana liburan gini bikin belajar nggak terasa kayak beban.',
      'Akarui (明るい) artinya terang dan ceria—persis tema ini!'
    ],
    alam: [
      'Tema Alam! Mori (森) artinya hutan yang rimbun 🌲',
      'Nuansa hijau gunung & pohon bikin mata lebih rileks.',
      'Belajar di tengah suasana hutan kayak gini asyik banget!',
      'Yama (山) artinya gunung, kawa (川) artinya sungai.',
      'Di Jepang ada istilah shinrin-yoku (森林浴), mandi udara hutan buat melepas stres.',
      'Hijau begini enak banget buat sesi belajar panjang.',
      'Suasana tenang gini pas banget buat baca materi tata bahasa.',
      'Jangan lupa tarik napas dalam-dalam biar tetap rileks!',
      'Midori (緑) artinya hijau. Adem banget kan dipandang?',
      'Ki (木) artinya pohon. Coba ingat kanji 木 -> 林 -> 森!',
      'Fujisan (富士山) itu gunung paling ikonik di Jepang.',
      'Suasana pegunungan sejuk bikin otak makin gampang nyerep ilmu.'
    ]
  },

  // 2. Komentar sesuai musim di Jepang (10 kalimat per musim)
  komentarMusim: {
    semi: [
      'Sekarang lagi musim semi (春 / haru) di Jepang! Waktunya awal semester baru.',
      'Musim semi itu identik sama sakura dan angin sejuk.',
      'Atatakai (暖かい) artinya hangat—cocok buat suasana musim semi!',
      'Di Jepang, tahun ajaran baru dan masuk kerja baru dimulai pas musim semi.',
      'Hanami (花見) adalah tradisi duduk di bawah pohon sakura bareng teman.',
      'Mochi sakura (桜餅) itu kue tradisional yang dibungkus daun sakura asin!',
      'Cuaca musim semi enak banget buat jalan kaki sambil dengar podcast Jepang.',
      'Sore hari di musim semi udaranya pas, nggak terlalu panas atau dingin.',
      'Haru no kaze (春の風) artinya angin musim semi.',
      'Waktunya mekar seperti sakura—pelan-pelan tapi pasti makin jago!'
    ],
    panas: [
      'Sekarang musim panas (夏 / natsu) di Jepang. Identik sama festival & hanabi!',
      'Atsui (暑い) artinya panas. Jangan lupa minum air yang banyak ya!',
      'Musim panas di Jepang rame banget sama suara tonggeret (semi / 蝉).',
      'Natsumatsuri (夏祭り) itu festival musim panas lengkap dengan yukata.',
      'Suika (スイカ) artinya semangka. Di Jepang sering dimakan dingin-dingin.',
      'Somen (そうめん) adalah mi tipis dingin yang populer banget pas panas.',
      'Suasana musim panas bikin semangat belajar jadi ikut membara!',
      'Kalau di luar gerah, belajar di dalam ruangan sambil buka tema Laut enak banget.',
      'Hanabi (花火) secara harfiah berarti "bunga api". Keren ya kanjinya!',
      'Jangan lupa istirahat biar nggak capek di cuaca panas.'
    ],
    gugur: [
      'Sekarang musim gugur (秋 / aki) di Jepang! Daun berubah merah (momiji / 紅葉).',
      'Suzushii (涼しい) artinya sejuk—pas banget buat rajin membaca.',
      'Di Jepang, musim gugur itu terkenal sebagai musim nafsu makan dan belajar!',
      'Dokusho no aki (読書の秋) artinya musim gugur adalah waktu terbaik buat membaca.',
      'Ubi bakar (yakiimo / 焼き芋) itu jajanan paling dicari pas musim gugur.',
      'Warna daun oranye dan merah di Kyoto bikin pemandangan jadi magis.',
      'Udara sejuk bikin fokus belajar bertahan lebih lama.',
      'Tsukimi (月見) itu tradisi menikmati bulan purnama di musim gugur.',
      'Momiji (紅葉) artinya daun maple merah yang gugur.',
      'Suasana kalem musim gugur pas banget buat merapikan catatan flashcard.'
    ],
    dingin: [
      'Sekarang musim dingin (冬 / fuyu) di Jepang! Dingin-dingin enaknya makan ramen.',
      'Samui (寒い) artinya dingin. Yuki (雪) artinya salju!',
      'Musim dingin di Jepang identik sama kotatsu (meja berpemanas) dan jeruk mikan.',
      'Akhir tahun di Jepang ada tradisi makan Toshikoshi Soba buat panjang umur.',
      'Hatsumode (初詣) itu kunjungan pertama ke kuil di awal tahun baru.',
      'Mandi air panas (onsen / 温泉) pas musim dingin rasanya luar biasa!',
      'Nabe (鍋) itu masakan panci panas bareng-bareng pas cuaca dingin.',
      'Fuyuyasumi (冬休み) artinya libur musim dingin.',
      'Suasana dingin bikin makin nyaman belajar sambil minum cokelat atau teh hangat.',
      'Kaze wo hikanai you ni (風邪をひかないように) — jaga kesehatan biar nggak masuk angin!'
    ]
  },

  // 3. 40 obrolan santai, budaya Jepang, trivia, dan semangat
  kataAcak: [
    'がんばって！ Sedikit-sedikit lama-lama jadi bukit.',
    'Sudah minum air belum? Otak juga butuh hidrasi buat hafal kanji!',
    'Coba baca satu kata Jepang hari ini dengan suara keras.',
    'Jangan takut salah, salah itu tanda kamu lagi mencoba.',
    'Otsukaresama! お疲れ様です！',
    'Kunci hafal kanji: sering lihat, jangan dipaksa hafal sekali duduk.',
    'Istirahat mata 20 detik ya kalau sudah lama lihat layar.',
    'Yoshi! よし！ Hari ini targetmu berapa kartu?',
    'Bahasa Jepang itu seru kalau dipakai ngobrol atau dengar vlog.',
    'Fun fact: kata "tsundere" dan "kawaii" itu aslinya dari Jepang lho!',
    'Kalau lagi bosen, coba dengerin satu video pendek Japanese with Shun.',
    'Tau nggak? Di Jepang, makan mi sambil diseruput (slurp) itu dianggap sopan!',
    'Nekomimi (猫耳) artinya telinga kucing. Lucu banget kan?',
    'Tadaima (ただいま) artinya aku pulang, okaeri (おかえり) artinya selamat datang kembali.',
    'Pernah kepikiran liburan ke Kyoto, Tokyo, atau Osaka nggak?',
    'Makanan Jepang favoritmu apa? Ramen, sushi, takoyaki, atau kare?',
    'Satu review kecil hari ini lebih baik daripada nunggu libur panjang.',
    'Coba sebutkan 3 benda di sekitarmu pakai bahasa Jepang!',
    'Shinkansen (新幹線) itu kereta peluru super cepat dan super tepat waktu.',
    'Di Jepang, orang bilang "itadakimasu" (いただきます) sebelum makan.',
    'Kalau mengantuk, peregangan bahu sebentar yuk biar segar lagi.',
    'Naruhodo (なるほど) artinya "begitu ya / masuk akal juga".',
    'Daijoubu (大丈夫) artinya "tidak apa-apa". Semangat terus!',
    'Sumimasen (すみません) itu kata ajaib: bisa berarti permisi, maaf, atau terima kasih.',
    'Konbini (コンビニ) seperti 7-Eleven dan Lawson di Jepang itu lengkap banget!',
    'Di Jepang ada vending machine hampir di setiap sudut jalan.',
    'Kawaii (かわいい) artinya lucu, kakkoii (かっこいい) artinya keren.',
    'Sugoi (すごい) itu "hebat / luar biasa". Kamu juga sugoi karena rajin belajar!',
    'Shouganai (しょうがない) artinya "mau gimana lagi".',
    'Komorebi (木漏れ日) itu istilah puitis untuk cahaya matahari yang menembus celah daun.',
    'Tsundoku (積ん読) adalah kebiasaan beli buku tapi cuma ditumpuk belum dibaca.',
    'Wabi-sabi (侘寂) mengajarkan keindahan dalam ketidaksempurnaan.',
    'Jangan lupa bilang "gochisousama deshita" (ごちそうさまでした) setelah selesai makan.',
    'Bento (弁当) artinya bekal makan siang yang disusun rapi.',
    'Di Jepang, angka 4 (shi) sering dihindari karena bunyinya mirip kata kematian.',
    'Neko (猫) artinya kucing. Nyaa~!',
    'Anime favoritmu apa? Kadang frasa anime beda sama bahasa sehari-hari lho.',
    'Kalau bingung baca kanji, jangan langsung nyerah—cek furigananya dulu.',
    'Konsistensi 10 menit tiap hari jauh lebih kuat daripada belajar 3 jam sebulan sekali.',
    'Omedetou! (おめでとう) buat setiap kata baru yang berhasil kamu kuasai hari ini!'
  ],

  // 4. Komentar khusus saat pindah tab (6 kalimat per tab)
  komentarTab: {
    home: [
      'Balik ke Beranda! Sudah cek streak hari ini? 🔥',
      'Beranda! Pilih mau lanjut pelajaran atau review flashcard.',
      'Selamat datang kembali di beranda belajar!',
      'Cek dulu ringkasan progresmu di sini.',
      'Mau mulai dari mana nih? Pilih aja yang lagi kamu pengin.',
      'Kalau bingung, buka Review Flash dulu biar nggak numpuk!'
    ],
    lessons: [
      'Waktunya pelajaran baru! Pelan-pelan yang penting paham.',
      'Jangan lupa catat pola kalimat yang menurutmu menarik.',
      'Satu pelajaran selesai itu sudah kemajuan besar.',
      'Kalau ada kosakata baru di pelajaran, langsung simpan ya!',
      'Baca contoh kalimatnya pelan-pelan sambil dibayangkan situasinya.',
      'Fokus ke pemahaman dulu, nanti hafalan ikut nyusul.'
    ],
    vocabulary: [
      'Banyak kosakata seru nih. Cari kata yang sering kamu dengar!',
      'Kalau ketemu kata susah, langsung jadikan flashcard aja.',
      'Coba ucapkan bacaannya biar lidah makin terbiasa.',
      'Pilih 5 kata hari ini yang paling kepakai buat ngobrol.',
      'Baca kanji + artinya secara bergantian biar makin nempel.',
      'Kosakata itu pondasi. Makin banyak tahu, makin pede ngomong!'
    ],
    flashcards: [
      'Pilih folder flashcard yang mau kamu rapikan atau pelajari.',
      'Folder yang rapi bikin belajar makin enak!',
      'Mau tambah kartu baru atau langsung mulai belajar?',
      'Coba kelompokkan kartu berdasarkan topik biar gampang dicari.',
      'Satu folder kecil yang sering diulang lebih mantap daripada ratusan kartu diam.',
      'Yuk beresin kartu yang sudah lama nggak disentuh!'
    ],
    review: [
      'Saatnya Review! Jujur ya, pilih Ulangi kalau masih ragu.',
      'Mantap, waktunya menguji ingatan hari ini!',
      'Fokus dulu, selesaikan kartu yang jatuh tempo ya.',
      'Jangan buru-buru membalik kartu, coba ingat 3 detik dulu!',
      'Kalau benar tanpa ragu, langsung tandai mantap.',
      'Konsisten review itu rahasia anti lupa!'
    ],
    grammar: [
      'Tata bahasa! Coba bikin 1 kalimat pakai pola ini.',
      'Pahami fungsinya, bukan cuma dihafal mati ya.',
      'Pola kalimat Jepang itu unik, semangat!',
      'Bandingkan dua pola yang mirip supaya nggak tertukar.',
      'Partikel kecil kayak は dan が memang butuh dibiasakan.',
      'Coba baca contoh kalimatnya pakai nada bicara natural!'
    ],
    quiz: [
      'Waktunya kuis! Tarik napas dulu sebelum menjawab.',
      'Ayo buktiin hasil belajarmu di sini!',
      'Tenang aja, kalau salah nanti bisa belajar dari penjelasannya.',
      'Baca soalnya baik-baik sebelum klik jawaban.',
      'Kuis itu cara paling cepat tahu mana yang masih perlu diulang.',
      'Fokus dan percaya diri! がんばって！'
    ],
    saved: [
      'Ini daftar favorit dan catatan pribadimu.',
      'Cek lagi kata yang dulu kamu tandai—sudah hafal belum?',
      'Catatan kecilmu bakal berguna banget nanti.',
      'Kalau sudah hafal banget, boleh dilepas dari daftar favorit.',
      'Review daftar tersimpan sesekali biar nggak numpuk.',
      'Kumpulan materi andalanmu ada di sini semua!'
    ],
    shun: [
      'Asyik, nonton Japanese with Shun! Dengar baik-baik ya.',
      'Latihan listening lewat vlog itu paling efektif!',
      'Kalau ada kalimat keren dari Shun, langsung bikin flashcard!',
      'Coba tangkap kata kunci yang sudah pernah kamu pelajari.',
      'Nggak harus paham 100% langsung, nikmati dulu alur ceritanya.',
      'Shadowing (ikut menirukan ucapan) bikin pengucapanmu makin natural!'
    ],
    admin: [
      'Halo Admin! Mau tambah materi baru apa hari ini?',
      'Semangat kelola konten buat belajar!',
      'Pastikan format materinya rapi biar enak dibaca.',
      'Satu materi baru = satu langkah lebih lengkap.',
      'Jangan lupa simpan perubahan sebelum pindah tab.',
      'Mantap, makin lengkap aja aplikasi belajarmu!'
    ]
  },

  // CSS utama sekarang dikelola sepenuhnya di ikan.css agar tidak saling menimpa
  suntikCSS() {
    const lama = document.getElementById('maskot-extra-css');
    if (lama) lama.remove();
  },

   // Menampilkan gambar maskot sesuai ekspresi
  renderKarakter(tipe = 'diam') {
    const elKarakter = document.getElementById('maskot-karakter');
    if (!elKarakter) return;
    const src = this.ekspresi[tipe] || this.ekspresi.diam;
    elKarakter.innerHTML = `<img src="${src}" alt="Maskot" class="maskot-img" draggable="false">`;
  },

  // Pilih acak dengan riwayat 10 kalimat terakhir (anti-repetitif)
  pilih(arr) {
    if (!arr || !arr.length) return '';
    if (arr.length === 1) return arr[0];
    const kandidatBaru = arr.filter(item => !this.riwayat.includes(item));
    const sumber = kandidatBaru.length ? kandidatBaru : arr;
    const hasil = sumber[Math.floor(Math.random() * sumber.length)];
    this.riwayat.push(hasil);
    if (this.riwayat.length > 10) this.riwayat.shift();
    return hasil;
  },

  temaAktif() {
    return document.documentElement.getAttribute('data-theme') || 'malam';
  },

  musimJepang() {
    const bln = new Date().getMonth() + 1;
    if (bln >= 3 && bln <= 5) return 'semi';
    if (bln >= 6 && bln <= 8) return 'panas';
    if (bln >= 9 && bln <= 11) return 'gugur';
    return 'dingin';
  },

  init() {
    const box = document.getElementById('maskot-box');
    const elKarakter = document.getElementById('maskot-karakter');
    if (!box || !elKarakter) return;

    this.suntikCSS();
    this.renderKarakter('diam');

    // 1. Fitur Drag & Drop (Mouse & Sentuh HP)
    let startX = 0, startY = 0, origLeft = 0, origTop = 0, dragging = false;

    const mulaiGeser = (x, y) => {
      dragging = true;
      this.dragged = false;
      const rect = box.getBoundingClientRect();
      startX = x; startY = y; origLeft = rect.left; origTop = rect.top;
    };

    const geser = (x, y) => {
      if (!dragging) return;
      const dx = x - startX, dy = y - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) this.dragged = true;
      if (!this.dragged) return;
      box.style.left = Math.max(8, Math.min(window.innerWidth - box.offsetWidth - 8, origLeft + dx)) + 'px';
      box.style.top = Math.max(8, Math.min(window.innerHeight - box.offsetHeight - 8, origTop + dy)) + 'px';
      box.style.right = 'auto';
      box.style.bottom = 'auto';
    };

    const selesaiGeser = () => { dragging = false; };

    elKarakter.addEventListener('mousedown', e => mulaiGeser(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => geser(e.clientX, e.clientY));
    window.addEventListener('mouseup', selesaiGeser);

    elKarakter.addEventListener('touchstart', e => {
      const t = e.touches[0];
      mulaiGeser(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (!dragging) return;
      const t = e.touches[0];
      geser(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchend', selesaiGeser);

    // 2. Deteksi setiap kali pindah tab
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-page], [data-jump]');
      if (!btn) return;
      const tab = btn.dataset.page || btn.dataset.jump;
      if (tab) setTimeout(() => this.sapaTab(tab), 150);
    });

    // 3. Deteksi langsung saat tema diganti lewat menu tema.js
    const pantauTema = new MutationObserver(() => {
      const t = this.temaAktif();
      const daftar = this.komentarTema[t];
      if (daftar) this.tampil(this.pilih(daftar), 'senang', 4500, false, true);
    });
    pantauTema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // 4. Sapaan awal + ngobrol otomatis + nengok kanan-kiri + timer tidur
    setTimeout(() => this.sapaWaktu(), 1200);
    this.mulaiObrolOtomatis();
    this.mulaiNengok();
    this.resetIdle();
  },

  mulaiNengok() {
    clearTimeout(this.nengokTimer);
    const jeda = 4000 + Math.floor(Math.random() * 5000); // Menoleh tiap 4-9 detik
    this.nengokTimer = setTimeout(() => {
      const elKarakter = document.getElementById('maskot-karakter');
      if (elKarakter && !this.sedangTidur) {
        const hadapKiri = Math.random() < 0.5;
        elKarakter.classList.toggle('reaksi-nengok-kiri', hadapKiri);
        elKarakter.classList.toggle('reaksi-nengok-kanan', !hadapKiri);
      }
      this.mulaiNengok();
    }, jeda);
  },

  mulaiObrolOtomatis() {
    clearTimeout(this.chatTimer);
    const jeda = 12000 + Math.floor(Math.random() * 8000);
    this.chatTimer = setTimeout(() => {
      const elBalon = document.getElementById('maskot-balon');
      if (!this.sedangTidur && elBalon && !elBalon.classList.contains('tampil')) {
        const r = Math.random();
        if (r < 0.25) this.sapaTema(false);
        else if (r < 0.45) this.sapaMusim(false);
        else if (r < 0.80) this.tampil(this.pilih(this.kataAcak), 'diam', 4800, false, false);
        else this.acakKosakata(false, false);
      }
      this.mulaiObrolOtomatis();
    }, jeda);
  },

  sapaTema(bangunkan = true) {
    const t = this.temaAktif();
    this.tampil(this.pilih(this.komentarTema[t] || this.komentarTema.malam), 'diam', 4800, false, bangunkan);
  },

  sapaMusim(bangunkan = true) {
    const m = this.musimJepang();
    this.tampil(this.pilih(this.komentarMusim[m]), 'diam', 4800, false, bangunkan);
  },

  sapaTab(tab) {
    const daftar = this.komentarTab[tab];
    this.tampil(this.pilih(daftar && daftar.length ? daftar : this.kataAcak), 'diam', 3800, false, true);
  },

  resetIdle() {
    this.sedangTidur = false;
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      const elKarakter = document.getElementById('maskot-karakter');
      const elBalon = document.getElementById('maskot-balon');
      if (!elKarakter) return;
      this.sedangTidur = true;
      if (elBalon) elBalon.classList.remove('tampil');
      this.renderKarakter('tidur');
      elKarakter.classList.remove('reaksi-senang', 'reaksi-salah', 'reaksi-nengok-kiri', 'reaksi-nengok-kanan');
      elKarakter.classList.add('reaksi-tidur');
    }, 45000);
  },

  tampil(pesan, tipe = 'diam', durasi = 4500, tampilTombol = false, bangunkan = true) {
    const elKarakter = document.getElementById('maskot-karakter');
    const elBalon = document.getElementById('maskot-balon');
    if (!elKarakter || !elBalon) return;

    if (bangunkan) this.resetIdle();

    this.renderKarakter(tipe);
    elKarakter.classList.remove('reaksi-tidur', 'reaksi-senang', 'reaksi-salah');

    let isi = `<div>${pesan}</div>`;
    if (tampilTombol) {
      isi += `
        <div class="maskot-aksi">
          <button type="button" onclick="event.stopPropagation(); Maskot.acakKosakata(true)">あ Kosakata</button>
          <button type="button" onclick="event.stopPropagation(); Maskot.cekStreak()">🔥 Streak</button>
          <button type="button" onclick="event.stopPropagation(); Maskot.sapaTema()">🎨 Tema</button>
          <button type="button" onclick="event.stopPropagation(); Maskot.sapaMusim()">🍂 Musim</button>
          <button type="button" onclick="event.stopPropagation(); Maskot.tutup()">✕</button>
        </div>`;
    }
    elBalon.innerHTML = isi;
    elBalon.classList.add('tampil');

    void elKarakter.offsetWidth;
    if (tipe === 'senang') elKarakter.classList.add('reaksi-senang');
    if (tipe === 'salah')  elKarakter.classList.add('reaksi-salah');

    clearTimeout(this.timer);
    if (durasi > 0) {
      this.timer = setTimeout(() => this.tutup(), durasi);
    }
  },

  tutup() {
    const elKarakter = document.getElementById('maskot-karakter');
    const elBalon = document.getElementById('maskot-balon');
    if (!elKarakter || !elBalon) return;
    elBalon.classList.remove('tampil');
    if (!this.sedangTidur) {
      this.renderKarakter('diam');
    }
    elKarakter.classList.remove('reaksi-senang', 'reaksi-salah');
  },

  sapaWaktu() {
    const now = new Date();
    const jam = now.getHours();
    const hari = now.getDay();
    const weekend = hari === 0 || hari === 6;
    const sapa = jam < 4 ? 'Masih bangun? Jangan lupa istirahat ya!' :
                 jam < 11 ? 'おはよう！ Selamat pagi' :
                 jam < 15 ? 'こんにちは！ Selamat siang' :
                 jam < 18 ? 'こんにちは！ Selamat sore' :
                 'こんばんは！ Selamat malam';
    const tambah = weekend ? ' Akhir pekan nih, santai tapi tetap produktif!' : ' Klik aku kalau butuh teman belajar.';
    this.tampil(`${sapa}!${tambah}`, 'diam', 4800, true, true);
  },

  acakKosakata(tampilTombol = true, bangunkan = true) {
    if (typeof data !== 'undefined' && data.vocabulary && data.vocabulary.length > 0) {
      const w = this.pilih(data.vocabulary);
      this.tampil(`<b>${w.japanese}</b>${w.reading ? ' (' + w.reading + ')' : ''}<br>= ${w.meaning}`, 'senang', 5500, tampilTombol, bangunkan);
      return;
    }
    this.tampil(this.pilih(this.kataAcak), 'senang', 4500, tampilTombol, bangunkan);
  },

  cekStreak() {
    const n = (typeof data !== 'undefined' && data.streak?.current_streak) ? data.streak.current_streak : 0;
    if (n > 0) {
      this.tampil(`Streak kamu <b>${n} hari</b>! Pertahankan terus ya!`, 'senang', 4500, true, true);
    } else {
      this.tampil('Yuk review 1 flashcard hari ini biar streak mulai menyala! 🔥', 'diam', 4500, true, true);
    }
  },

  klikAcak() {
    if (this.dragged) { this.dragged = false; return; }
    const r = Math.random();
    if (r < 0.25 && typeof data !== 'undefined' && data.vocabulary?.length > 0) {
      this.acakKosakata(true, true);
    } else if (r < 0.50) {
      this.tampil(this.pilih(this.komentarTema[this.temaAktif()] || this.komentarTema.malam), 'diam', 4800, true, true);
    } else if (r < 0.70) {
      this.tampil(this.pilih(this.komentarMusim[this.musimJepang()]), 'diam', 4800, true, true);
    } else {
      this.tampil(this.pilih(this.kataAcak), 'diam', 4800, true, true);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => Maskot.init());
/* ===== TOMBOL SEMBUNYIKAN / MUNCULKAN MASKOT ===== */
(() => {
  const simpan = v => { try { localStorage.setItem('maskotSembunyi', v) } catch (e) {} };
  let sembunyi = false;
  try { sembunyi = localStorage.getItem('maskotSembunyi') === '1' } catch (e) {}

  const munculkan = document.createElement('button');
  munculkan.type = 'button';
  munculkan.textContent = '🐱';
  munculkan.title = 'Munculkan maskot';
  munculkan.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:4;font-size:22px;padding:8px 12px';

  const atur = v => {
    sembunyi = v;
    simpan(v ? '1' : '0');
    const box = document.getElementById('maskot-box');
    if (box) box.style.display = v ? 'none' : '';
    munculkan.style.display = v ? '' : 'none';
  };
  munculkan.onclick = () => atur(false);

  // Tambahkan tombol di setiap balon chat
  const tampilAsli = Maskot.tampil;
  Maskot.tampil = function (...args) {
    tampilAsli.apply(this, args);
    const balon = document.getElementById('maskot-balon');
    if (!balon) return;
    let aksi = balon.querySelector('.maskot-aksi');
    if (!aksi) {
      aksi = document.createElement('div');
      aksi.className = 'maskot-aksi';
      balon.appendChild(aksi);
    }
    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.textContent = '🙈 Sembunyikan';
    tombol.onclick = e => { e.stopPropagation(); atur(true) };
    aksi.appendChild(tombol);
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(munculkan);
    atur(sembunyi);
  });
})();
