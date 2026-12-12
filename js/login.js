import { auth } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

let register = false;
const $ = id => document.getElementById(id);
const errors = {
  "auth/invalid-credential": "Email yoki parol noto'g'ri.",
  "auth/email-already-in-use": "Bu email bilan akkaunt allaqachon bor. Kirishni sinab ko'ring.",
  "auth/weak-password": "Parol kamida 6 belgidan iborat bo'lsin.",
  "auth/invalid-email": "Email noto'g'ri yozilgan.",
  "auth/too-many-requests": "Juda ko'p urinish. Birozdan keyin qayta urining."
};
function setMode(r){
  register = r;
  $("title").textContent = r ? "Ro'yxatdan o'tish" : "Kirish";
  $("submitBtn").textContent = r ? "Ro'yxatdan o'tish" : "Kirish";
  $("nameRow").hidden = !r;
  $("switchText").textContent = r ? "Akkauntingiz bormi?" : "Akkauntingiz yo'qmi?";
  $("switchBtn").textContent = r ? "Kirish" : "Ro'yxatdan o'tish";
  $("password").autocomplete = r ? "new-password" : "current-password";
  $("msg").textContent = "";
}
$("switchBtn").onclick = () => setMode(!register);
$("authForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("msg").textContent = "";
  $("submitBtn").disabled = true;
  try {
    const email = $("email").value.trim(), pass = $("password").value;
    if (register) {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const name = $("name").value.trim();
      if (name) await updateProfile(cred.user, { displayName: name });
    } else {
      await signInWithEmailAndPassword(auth, email, pass);
    }
    location.href = "index.html";
  } catch (err) {
    $("msg").textContent = errors[err.code] || "Xatolik yuz berdi. Qayta urinib ko'ring.";
    $("submitBtn").disabled = false;
  }
});

$("eye").onclick = () => {
  const p = $("password"), show = p.type === "password";
  p.type = show ? "text" : "password";
  document.getElementById("slash").hidden = !show;
  $("eye").setAttribute("aria-label", show ? "Parolni yashirish" : "Parolni ko'rsatish");
};