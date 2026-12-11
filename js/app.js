// Namuna e'lonlar. Firebase ulangach, bu ma'lumotlar bazadan olinadi.
const listings = [
  {game:"PUBG Mobile", title:"Conqueror, 85 daraja, 40+ skin", meta:"Sotuvchi: Aziz", price:1200000},
  {game:"Free Fire", title:"Grandmaster, noyob qurollar", meta:"Sotuvchi: Dilshod", price:450000},
  {game:"Mobile Legends", title:"Mythic Glory, 90 qahramon", meta:"Sotuvchi: Jasur", price:700000},
  {game:"Standoff 2", title:"Legend, pichoqlar kolleksiyasi", meta:"Sotuvchi: Bekzod", price:300000},
  {game:"Brawl Stars", title:"Barcha brawlerlar ochiq", meta:"Sotuvchi: Malika", price:550000},
  {game:"Clash of Clans", title:"TH14 to'liq maks", meta:"Sotuvchi: Otabek", price:900000}
];
const games = ["Hammasi", ...new Set(listings.map(l => l.game))];
let active = "Hammasi";
const grid = document.getElementById("grid"), chips = document.getElementById("chips"),
      empty = document.getElementById("empty"), q = document.getElementById("q");
const money = n => n.toLocaleString("ru-RU") + " so'm";
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function render(){
  const term = q.value.trim().toLowerCase();
  const list = listings.filter(l => (active === "Hammasi" || l.game === active) &&
    (l.title + " " + l.game).toLowerCase().includes(term));
  grid.innerHTML = list.map(l => `<article class="card"><span class="game">${esc(l.game)}</span>
    <h3>${esc(l.title)}</h3><span class="meta">${esc(l.meta)}</span>
    <span class="price">${money(l.price)}</span></article>`).join("");
  empty.hidden = list.length > 0;
}
chips.innerHTML = games.map(g => `<button class="chip" aria-pressed="${g === active}">${g}</button>`).join("");
chips.addEventListener("click", e => {
  const b = e.target.closest(".chip"); if(!b) return;
  active = b.textContent;
  chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === b));
  render();
});
document.getElementById("searchForm").addEventListener("submit", e => { e.preventDefault(); render(); });
q.addEventListener("input", render);
render();