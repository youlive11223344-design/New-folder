import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, doc, writeBatch, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
let user = null;
onAuthStateChanged(auth, u => { if (!u) location.href = "login.html"; user = u; });

$("sellForm").addEventListener("submit", async e => {
  e.preventDefault();
  const phone = $("phone").value.trim(), telegram = $("telegram").value.trim(), instagram = $("instagram").value.trim();
  if (!phone && !telegram && !instagram) { $("msg").textContent = "Kamida bitta aloqa usulini kiriting."; return; }
  $("msg").textContent = ""; $("submitBtn").disabled = true;
  try {
    const ref = doc(collection(db, "listings"));
    const batch = writeBatch(db);
    batch.set(ref, {
      ownerId: user.uid, ownerName: user.displayName || "Foydalanuvchi",
      game: $("game").value, title: $("title").value.trim(), description: $("desc").value.trim(),
      price: Number($("price").value), status: "pending", createdAt: serverTimestamp()
    });
    batch.set(doc(db, "listings", ref.id, "contact", "info"), { phone, telegram, instagram });
    await batch.commit();
    $("sellForm").innerHTML = '<p>E\u2019loningiz yuborildi. Admin tasdiqlagandan keyin saytda ko\u2019rinadi.</p><a class="btn" href="index.html">Bosh sahifaga</a>';
  } catch (err) {
    $("msg").textContent = "E'lonni yuborib bo'lmadi. Qayta urinib ko'ring.";
    $("submitBtn").disabled = false;
  }
});