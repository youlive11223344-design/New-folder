import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, getDoc, doc, writeBatch, serverTimestamp, query, where }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let listings = [], active = "Hammasi", user = null, target = null;
onAuthStateChanged(auth, async u => {
  user = u;
  if (u) try { if ((await getDoc(doc(db, "admins", u.uid))).exists()) document.getElementById("adminLink").hidden = false; } catch {}
});
const $ = id => document.getElementById(id);
const grid = $("grid"), chips = $("chips"), empty = $("empty"), q = $("q");
const money = n => Number(n).toLocaleString("ru-RU") + " so'm";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function render(){
  const games = ["Hammasi", ...new Set(listings.map(l => l.game))];
  chips.innerHTML = games.map(g => `<button class="chip" aria-pressed="${g === active}">${esc(g)}</button>`).join("");
  const term = q.value.trim().toLowerCase();
  const list = listings.filter(l => (active === "Hammasi" || l.game === active) &&
    (l.title + " " + l.game + " " + l.description).toLowerCase().includes(term));
  grid.innerHTML = list.map((l, i) => `<article class="card" style="--i:${Math.min(i,10)}">
    <span class="game">${esc(l.game)}</span><h3>${esc(l.title)}</h3>
    <span class="meta">Sotuvchi: ${esc(l.ownerName)}</span><span class="price">${money(l.price)}</span>
    <div class="actions"><button class="btn" data-contact="${l.id}">Aloqa</button>
    <button class="btn ghost" data-report="${l.id}">Shikoyat</button></div></article>`).join("");
  empty.hidden = list.length > 0;
}
async function load(){
  try {
    const [ls, rs] = await Promise.all([
      getDocs(query(collection(db, "listings"), where("status", "==", "approved"))),
      getDocs(collection(db, "reported"))]);
    const bad = new Set(rs.docs.filter(d => d.data().blocked).map(d => d.id));
    listings = ls.docs.map(d => ({ id: d.id, ...d.data() })).filter(l => !bad.has(l.ownerId))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (e) { empty.textContent = "E'lonlarni yuklab bo'lmadi. Keyinroq urinib ko'ring."; }
  render();
}
chips.addEventListener("click", e => { const b = e.target.closest(".chip"); if (b){ active = b.textContent; render(); } });
$("searchForm").addEventListener("submit", e => { e.preventDefault(); render(); });
q.addEventListener("input", render);

grid.addEventListener("click", async e => {
  const c = e.target.closest("[data-contact]"), r = e.target.closest("[data-report]");
  if (!c && !r) return;
  if (!user) { location.href = "login.html"; return; }
  const l = listings.find(x => x.id === (c || r).dataset.contact || x.id === (c || r).dataset.report);
  if (c) {
    $("contactBody").textContent = "Yuklanmoqda...";
    $("contactDlg").showModal();
    try {
      const d = (await getDoc(doc(db, "listings", l.id, "contact", "info"))).data() || {};
      $("contactBody").innerHTML = [["Telefon", d.phone], ["Telegram", d.telegram], ["Instagram", d.instagram]]
        .filter(x => x[1]).map(x => `<div><b>${x[0]}:</b> ${esc(x[1])}</div>`).join("") || "Ma'lumot yo'q.";
    } catch { $("contactBody").textContent = "Ma'lumotni olib bo'lmadi."; }
  } else {
    target = l; $("rmsg").textContent = ""; $("reportForm").reset(); $("reportDlg").showModal();
  }
});
$("rcancel").onclick = () => $("reportDlg").close();
$("reportForm").addEventListener("submit", async e => {
  e.preventDefault();
  const reason = $("reason").value, comment = $("comment").value.trim();
  if (reason === "Boshqa" && comment.length < 10) { $("rmsg").textContent = "Sababni kamida 10 belgi bilan yozing."; return; }
  if (target.ownerId === user.uid) { $("rmsg").textContent = "O'zingizga shikoyat qila olmaysiz."; return; }
  try {
    const batch = writeBatch(db), tid = target.ownerId;
    batch.set(doc(db, "reports", tid + "_" + user.uid), { targetId: tid, reporterId: user.uid, listingId: target.id, reason, comment, createdAt: serverTimestamp() });
    const rref = doc(db, "reported", tid), cur = await getDoc(rref);
    if (cur.exists()) { const n = (cur.data().count || 0) + 1; batch.update(rref, { count: n, blocked: n >= 3 }); }
    else batch.set(rref, { count: 1, blocked: false });
    await batch.commit();
    $("reportDlg").close(); alert("Shikoyatingiz qabul qilindi. Rahmat!"); load();
  } catch { $("rmsg").textContent = "Yuborib bo'lmadi. Siz bu foydalanuvchiga allaqachon shikoyat qilgan bo'lishingiz mumkin."; }
});
load();