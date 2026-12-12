import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, getDoc, doc, writeBatch, updateDoc, query, where }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const money = n => Number(n).toLocaleString("ru-RU") + " so'm";
let tab = "pending", L = [], R = [], B = [];

onAuthStateChanged(auth, async u => {
  if (!u) { location.href = "login.html"; return; }
  try { if (!(await getDoc(doc(db, "admins", u.uid))).exists()) throw 0; }
  catch { $("gate").textContent = "Bu sahifa faqat admin uchun."; return; }
  $("gate").hidden = true; $("panel").hidden = false;
  load();
});

async function load() {
  const [l, r, b] = await Promise.all([getDocs(collection(db, "listings")), getDocs(collection(db, "reports")), getDocs(collection(db, "reported"))]);
  const t = x => x.createdAt?.seconds || 0;
  L = l.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => t(b) - t(a));
  R = r.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => t(b) - t(a));
  B = b.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.count - a.count);
  render();
}
const nameOf = uid => L.find(x => x.ownerId === uid)?.ownerName || uid;

function render() {
  const by = s => L.filter(x => x.status === s);
  const tabs = [["pending", "Yangi", by("pending").length], ["approved", "Tasdiqlangan", by("approved").length],
    ["rejected", "Rad etilgan", by("rejected").length], ["reports", "Shikoyatlar", R.length], ["users", "Foydalanuvchilar", B.length]];
  $("tabs").innerHTML = tabs.map(t => `<button class="chip" data-tab="${t[0]}" aria-pressed="${t[0] === tab}">${t[1]} (${t[2]})</button>`).join("");
  let html = "", n = 0;
  if (tab === "reports") {
    n = R.length;
    html = R.map(r => `<article class="card"><span class="game">${esc(r.reason)}</span>
      <h3>${esc(nameOf(r.targetId))}</h3><span class="meta">${esc(r.comment) || "Izoh yo'q"}</span>
      <span class="meta">E'lon: ${esc(L.find(x => x.id === r.listingId)?.title || r.listingId)}</span></article>`).join("");
  } else if (tab === "users") {
    n = B.length;
    html = B.map(b => `<article class="card"><span class="game">${b.blocked ? "BLOKLANGAN" : "Faol"}</span>
      <h3>${esc(nameOf(b.id))}</h3><span class="meta">Shikoyatlar soni: ${b.count}</span>
      <div class="actions">${b.blocked ? "" : `<button class="btn ghost" data-act="block" data-id="${b.id}">Bloklash</button>`}
      <button class="btn" data-act="unblock" data-id="${b.id}">Tozalash / blokdan chiqarish</button></div></article>`).join("");
  } else {
    const list = by(tab); n = list.length;
    html = list.map(l => `<article class="card"><span class="game">${esc(l.game)}</span><h3>${esc(l.title)}</h3>
      <span class="meta">${esc(l.description)}</span><span class="meta">Sotuvchi: ${esc(l.ownerName)}</span>
      <span class="price">${money(l.price)}</span><div class="actions">
      ${l.status !== "approved" ? `<button class="btn" data-act="approve" data-id="${l.id}">Tasdiqlash</button>` : ""}
      ${l.status === "pending" ? `<button class="btn ghost" data-act="reject" data-id="${l.id}">Rad etish</button>` : ""}
      <button class="btn ghost" data-act="delete" data-id="${l.id}">O'chirish</button></div></article>`).join("");
  }
  $("grid").innerHTML = html; $("empty").hidden = n > 0;
}

$("tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); } });
$("grid").addEventListener("click", async e => {
  const b = e.target.closest("button[data-act]"); if (!b) return;
  const { act, id } = b.dataset; b.disabled = true;
  try {
    if (act === "approve" || act === "reject") await updateDoc(doc(db, "listings", id), { status: act === "approve" ? "approved" : "rejected" });
    if (act === "delete") {
      if (!confirm("E'lon butunlay o'chirilsinmi?")) { b.disabled = false; return; }
      const w = writeBatch(db); w.delete(doc(db, "listings", id, "contact", "info")); w.delete(doc(db, "listings", id)); await w.commit();
    }
    if (act === "block") await updateDoc(doc(db, "reported", id), { blocked: true });
    if (act === "unblock") {
      const w = writeBatch(db);
      (await getDocs(query(collection(db, "reports"), where("targetId", "==", id)))).forEach(d => w.delete(d.ref));
      w.delete(doc(db, "reported", id)); await w.commit();
    }
    await load();
  } catch { alert("Xatolik yuz berdi. Qayta urinib ko'ring."); b.disabled = false; }
});