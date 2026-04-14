let favorites = JSON.parse(localStorage.getItem("fav")) || [];
let currentAnime = "";

/* SIDEBAR */
function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("active");
}

/* =========================
   🔥 TRANSLATE KE INDONESIA
========================= */
async function translateToIndo(text) {
  try {
    const res = await fetch(
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=id&dt=t&q=" 
      + encodeURIComponent(text)
    );

    const data = await res.json();
    return data[0].map(item => item[0]).join("");
  } catch {
    return text;
  }
}

/* =========================
   🏠 HOME
========================= */
async function goHome() {
  const top = await fetch("https://api.jikan.moe/v4/top/anime").then(r=>r.json());
  const upcoming = await fetch("https://api.jikan.moe/v4/seasons/upcoming").then(r=>r.json());

  const heroList = top.data.slice(0,5);
  const hero = heroList[0]; // ambil 1 buat banner

  document.getElementById("mainContent").innerHTML = `

    <!-- HERO BESAR -->
    <div class="hero">
      <img src="${hero.images.jpg.large_image_url}">
      <div class="hero-content">
        <h1>${hero.title}</h1>
        <button onclick="openAnime('${hero.mal_id}')">▶️ Detail</button>
      </div>
    </div>

    <!-- SECTION 1 -->
    <h2>🔥 Popular</h2>
    <div class="row-container">
      ${top.data.slice(0,10).map(card).join("")}
    </div>

    <!-- SECTION 2 -->
    <h2>⭐ Top Rating</h2>
    <div class="row-container">
      ${top.data.slice(10,20).map(card).join("")}
    </div>

    <!-- SECTION 3 -->
    <h2>🆕 Upcoming</h2>
    <div class="row-container">
      ${upcoming.data.slice(0,10).map(card).join("")}
    </div>
  `;
}

/* =========================
   🎴 CARD
========================= */
function card(a) {
  return `
    <div class="card" onclick="openAnime('${a.mal_id}')">
      <img src="${a.images.jpg.image_url}">
    </div>
  `;
}

/* =========================
   📄 DETAIL + TRANSLATE
========================= */
async function openAnime(id) {
  document.getElementById("mainContent").innerHTML = `<p>Loading...</p>`;

  const res = await fetch(`https://api.jikan.moe/v4/anime/${id}`);
  const a = (await res.json()).data;

  currentAnime = a.title;

  const indoDesc = await translateToIndo(a.synopsis || "Tidak ada deskripsi");

  document.getElementById("mainContent").innerHTML = `
    <button onclick="goHome()">⬅️ Kembali</button>

    <h1>${a.title}</h1>
    <p>⭐ ${a.score || "-"}</p>
    <p>${indoDesc}</p>

    <button onclick="playTrailer()">▶️ Trailer</button>
    <button onclick="saveFav('${a.title}', '${a.images.jpg.image_url}')">❤️ Favorite</button>
  `;
}

/* =========================
   🎬 TRAILER (YOUTUBE SEARCH)
========================= */
function playTrailer() {
  const query = encodeURIComponent(currentAnime + " official trailer");

  window.open(
    `https://www.youtube.com/results?search_query=${query}`,
    "_blank"
  );
}

/* =========================
   ❤️ FAVORITE
========================= */
function saveFav(title, img) {
  if (!favorites.find(f => f.title === title)) {
    favorites.push({ title, img });
    localStorage.setItem("fav", JSON.stringify(favorites));
    alert("Masuk Favorite ❤️");
  }
}

function showFavorite() {
  document.getElementById("mainContent").innerHTML = `
    <h2>Favorite ❤️</h2>
    <div class="row-container">
      ${favorites.map(f => `
        <div class="card">
          <img src="${f.img}">
          <p>${f.title}</p>
        </div>
      `).join("")}
    </div>
  `;
}

/* =========================
   🎭 GENRE SLIDER
========================= */
function genreCard(name, id) {
  return `
    <div class="genre-card" onclick="loadGenre(${id})">
      ${name}
    </div>
  `;
}

function showGenre() {
  document.getElementById("mainContent").innerHTML = `
    <h2>🎭 Browse Genre</h2>

    <div class="genre-slider">
      ${genreCard("Action", 1)}
      ${genreCard("Romance", 22)}
      ${genreCard("Comedy", 4)}
      ${genreCard("Horror", 14)}
      ${genreCard("Fantasy", 10)}

      <div class="genre-card see-all">➡️ More</div>
    </div>

    <h2>🔥 Anime by Genre</h2>
    <div class="row-container" id="genreResult"></div>
  `;

  loadGenre(1);
}

async function loadGenre(id) {
  const res = await fetch(`https://api.jikan.moe/v4/anime?genres=${id}`);
  const data = await res.json();

  document.getElementById("genreResult").innerHTML =
    data.data.slice(0,10).map(card).join("");
}

/* =========================
   🚀 LOAD
========================= */
window.onload = goHome;