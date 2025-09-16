// /js/profil.js
document.addEventListener("DOMContentLoaded", init);

const roleLabel = r => ({
  sector: "Sektör",
  academic: "Akademisyen",
  tto: "TTO Çalışanı"
}[r] || "");

const avatarUrl = u =>
  u.avatar_url ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(u.full_name)}&background=457B9D&color=fff`;


async function init() {
  const outlet = document.getElementById("profile-content");

  /* 1) Oturum bilgisi – login() dokunulmadı, sadece bunlar saklanıyor */
  const role = localStorage.getItem("role");
  const id   = localStorage.getItem("userId");

  if (!role || !id) {
    outlet.innerHTML = "<p>Oturum bulunamadı.</p>";
    return;
  }

  /* 2) Mock veriyi al */
  const data = await fetch("../data/mock.json").then(r => r.json());

  /* 3) Kullanıcıyı seç */
  let user = null;
  if (role === "sector") {
    user = data.Sector_Employees.find(e => e._id === id);
  } else if (role === "academic") {
    user = data.academics.find(a => a.academics_id === id);
  } else if (role === "tto") {
    user = data.tto_users.find(t => t._id === id);
  }

  if (!user) {
    outlet.innerHTML = "<p>Profil verisi bulunamadı.</p>";
    return;
  }

  renderForm(user, role, false);
}

/* -------------------------------------------------- */
/* ---------------- Form & Alanlar ------------------ */
/* -------------------------------------------------- */

function renderForm(user, role, editable) {
  const outlet = document.getElementById("profile-content");
  outlet.innerHTML = `
    <article class="profile-card">

      <!-- ÜST BAŞLIK -->
      <header class="profile-header">
        <img src="${avatarUrl(user)}" alt="Avatar" class="profile-avatar" />
        <div class="profile-info">
          <h2>${user.full_name}</h2>
          <span class="badge-role">${roleLabel(role)}</span>
        </div>
      </header>

      <!-- FORM -->
      <form id="profile-form" class="grid-form">
        ${buildFields(user, role, editable)}
        <div class="form-actions">
          ${
            editable
              ? `<button type="button" class="btn-primary" id="saveBtn">Kaydet</button>
                 <button type="button" class="btn-secondary" id="cancelBtn">İptal</button>`
              : `<button type="button" class="btn-primary" id="editBtn">Düzenle</button>`
          }
        </div>
      </form>

    </article>`;
  attachHandlers(user, role, editable);
}


function buildFields(u, role, editable) {
  const disabled = editable ? "" : "disabled";

  const common = `
    ${input("Ad Soyad",  "full_name", u.full_name,             disabled)}
    ${input("E-posta",   "email",     u.contact?.email ?? "",  disabled)}
    ${input("Telefon",   "phone",     u.contact?.phone ?? "",  disabled)}
  `;

  if (role === "sector") {
    return common + `
      ${input("Departman", "department", u.employment.department,      disabled)}
      ${input("Pozisyon",  "title",      u.employment.title,           disabled)}
      ${input("Firma",     "org",        u.employment.organization_name, disabled)}
    `;
  }

  if (role === "academic") {
    return common + `
      ${input("Üniversite", "univ",    u.affiliation.university,  disabled)}
      ${input("Fakülte",    "faculty", u.affiliation.faculty,     disabled)}
      ${input("Bölüm",      "dept",    u.affiliation.department,  disabled)}
    `;
  }

  /* TTO */
  return common + `
    ${input("Pozisyon", "position", u.position,    disabled)}
    ${input("Kuruluş",  "org",      u.organization,disabled)}
  `;
}

const input = (label, name, value, disabled = "") => `
  <div class="form-group">
    <label class="form-label">${label}</label>
    <input class="form-input" name="${name}" value="${value}" ${disabled}/>
  </div>`;

/* -------------------------------------------------- */
/* -------------------- Olaylar --------------------- */
/* -------------------------------------------------- */

function attachHandlers(user, role, editable) {
  if (!editable) {
    document.getElementById("editBtn")
            .addEventListener("click", () => renderForm(user, role, true));
    return;
  }

  /* Kaydet */
  document.getElementById("saveBtn")
          .addEventListener("click", () => {
    const formData    = new FormData(document.getElementById("profile-form"));
    const updatedUser = mapFormToUser(user, role, Object.fromEntries(formData));

    saveProfileLocal(updatedUser).then(() => {
      showToast("Profil güncellendi!");
      renderForm(updatedUser, role, false);
    });
  });

  /* İptal */
  document.getElementById("cancelBtn")
          .addEventListener("click", () => renderForm(user, role, false));
}

/* Form verisini objeye yansıt */
function mapFormToUser(user, role, f) {
  const clone = structuredClone(user);

  clone.full_name       = f.full_name;
  clone.contact.email   = f.email;
  clone.contact.phone   = f.phone;

  if (role === "sector") {
    clone.employment.department = f.department;
    clone.employment.title      = f.title;
  } else if (role === "academic") {
    clone.affiliation.university = f.univ;
    clone.affiliation.faculty    = f.faculty;
    clone.affiliation.department = f.dept;
  } else {
    clone.position     = f.position;
    clone.organization = f.org;
  }
  return clone;
}

/* -------------------------------------------------- */
/* ------  “Fake” kaydetme – localStorage'a yaz  -----*/
/* -------------------------------------------------- */

async function saveProfileLocal(userObj) {
  const key  = userObj._id || userObj.academics_id;
  const bag  = JSON.parse(localStorage.getItem("profileOverrides") || "{}");
  bag[key]   = userObj;
  localStorage.setItem("profileOverrides", JSON.stringify(bag));
}

/* -------------------------------------------------- */
/* ----------------  Mini-toast  ---------------------*/
/* -------------------------------------------------- */
function showToast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

/* --------  Form açılırken override ile birleştir  --------*/
(function patchRender() {
  const orig = renderForm;
  renderForm = (user, role, editable) => {
    const bag  = JSON.parse(localStorage.getItem("profileOverrides") || "{}");
    const key  = user._id || user.academics_id;
    const over = bag[key];
    orig({ ...user, ...over }, role, editable);
  };
})();
/*emre*/