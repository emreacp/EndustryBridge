// /js/login.js
import { login } from './auth.js';

document.getElementById("login-form").addEventListener("submit", async function (e) {
  e.preventDefault();

  const emailInput = document.getElementById("email").value.trim().toLowerCase();
  const role = getRoleFromEmail(emailInput);

  if (!role) {
    alert("Lütfen geçerli bir e-posta adresi girin (örneğin: academic@cu.edu.tr)");
    return;
  }

  try {
    const res = await fetch("../data/mock.json");
    const data = await res.json();

    let userId = null;

    if (role === "sector") {
      const match = data.Sector_Employees.find(emp => emp.contact.email.toLowerCase() === emailInput);
      if (match) userId = match._id;
    } else if (role === "academic") {
      const match = data.academics.find(ac => ac.contact?.email.toLowerCase() === emailInput);
      if (match) userId = match.academics_id;
    } else if (role === "tto") {
      const match = data.tto_users.find(tto => tto.contact.email.toLowerCase() === emailInput);
      if (match) userId = match._id;
    }

    if (userId) {
      login(role, userId);
    } else {
      alert("Bu e-posta ile eşleşen kullanıcı bulunamadı.");
    }

  } catch (err) {
    console.error("Hata:", err);
    alert("Veri alınırken bir sorun oluştu.");
  }
});

function getRoleFromEmail(email) {
  if (email.startsWith("academic@")) return "academic";
  if (email.startsWith("sector@")) return "sector";
  if (email.startsWith("tto@")) return "tto";
  return null;
}
/*emre*/