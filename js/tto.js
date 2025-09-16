/* ========================= TTO PANEL  ========================= */

let academicMap = new Map();
let orgMap      = new Map();
let issueMap    = new Map();

/* ------------ Ortak Profil Kartı Şablonu  ------------ */
function renderProfileModalContent({ targetId, ac, score, rationale, keywords, actionsHtml, avatarFallback }) {
  const target = document.getElementById(targetId);
  if (!target) return;

  const avatar = ac.avatar_url || avatarFallback || '../assets/img/avatar-placeholder.png';
  const uni    = ac.affiliation?.university || 'Bilgi yok';
  const dept   = ac.affiliation?.department || 'Bilgi yok';
  const email  = ac.contact?.email || 'Bilgi yok';
  const phone  = ac.contact?.phone || 'Bilgi yok';

  const expertiseHtml = Array.isArray(ac.expertise) && ac.expertise.length
    ? ac.expertise.map(e => `<span class="chip">${e.field}</span>`).join('')
    : '<span class="muted">Bilgi yok</span>';

  const rationaleHtml = Array.isArray(rationale) && rationale.length
    ? `<ul class="bullet-list">${rationale.map(r => `<li>${r}</li>`).join('')}</ul>`
    : '<p class="muted">Bilgi yok</p>';

  const keywordsHtml = Array.isArray(keywords) && keywords.length
    ? keywords.map(k => `<span class="chip chip-soft">${k}</span>`).join('')
    : '<span class="muted">Yok</span>';

  target.innerHTML = `
    <article class="profile-card grid-two">
      <section class="profile-pane">
        <div class="tto-profile-header">
          <img class="tto-modal-avatar" src="${avatar}" alt="${ac.full_name}">
          <div class="tto-profile-details">
            <h3 class="name">${ac.full_name || 'Akademisyen'}</h3>
            <p class="tto-uni">${uni} / ${dept}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Telefon:</strong> ${phone}</p>
          </div>
        </div>
        <div>
          <h4 class="modal-section-title" style="border:none;padding-bottom:0;margin-top:.5rem;">Uzmanlık</h4>
          <div class="chips">${expertiseHtml}</div>
        </div>
      </section>

      <section class="profile-pane">
        <div class="score-box">
          <div class="score-label">Eşleşme Skoru</div>
          <div class="score-value">${(score ?? '-')}</div>
        </div>

        <div class="match-section">
          <h4 class="modal-section-title">Eşleşme Gerekçesi</h4>
          ${rationaleHtml}
        </div>

        <div class="match-section">
          <h4 class="modal-section-title">Uyan Anahtar Kelimeler</h4>
          <div class="chips">${keywordsHtml}</div>
        </div>

        <div class="actions">
          ${actionsHtml || ''}
        </div>
      </section>
    </article>
  `;
}

/* ------------ Başlat ------------ */
document.addEventListener("DOMContentLoaded", async () => {
  const res  = await fetch("../data/mock.json");
  const data = await res.json();

  academicMap = new Map(data.academics.map(a => [a.academics_id, a]));
  orgMap      = new Map(data.Organizations.map(o => [o._id, o.name]));
  issueMap    = new Map(data.issues.map(i => [i._id, i]));

  renderPendingIssues(data.issues);
  renderApprovedIssues(data.issues);
});

/* ---------- HELPER: Keyword highlight ---------- */
function highlightKeywords(text, keywords) {
  if (!keywords.length) return text;
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex   = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");
  return text.replace(regex, '<span class="tto-keyword-match">$1</span>');
}

/* ---------- PENDING RENDER ---------- */
function renderPendingIssues(issues) {
  const container = document.getElementById("tto-pending-list");
  container.innerHTML = "";

  const pending = issues.filter(i =>
    i.matching?.assigned_academic_id &&
    i.status === "waiting_tto" &&
    !i.tto_review?.approved
  );

  if (!pending.length) {
    container.innerHTML = '<p>Onay bekleyen sorun bulunmamaktadır.</p>';
    return;
  }

  pending.forEach(issue => {
    const orgName = orgMap.get(issue.organization_id) || "Firma bilgisi yok";
    const maxScore = Math.max(...(issue.matching?.candidates || []).map(c => c.score));

    const candidatesHtml = (issue.matching?.candidates || [])
      .map(c => {
        const a = academicMap.get(c.academic_id);
        if (!a) return "";
        const isTopScorer = c.score === maxScore;
        return `
          <article class="candidate-card ${isTopScorer ? 'assigned' : ''}">
            <div class="candidate-header">
              <span class="candidate-score">Skor: ${c.score.toFixed(2)}</span>
            </div>
            <div class="candidate-body">
              <p><strong>${a.full_name}</strong></p>
              <p>${a.affiliation.university} / ${a.affiliation.department}</p>
              <p>Uzmanlık: ${a.expertise.map(e => e.field).join(", ")}</p>
            </div>
            <div class="candidate-actions">
              <button class="btn-primary"
                      onclick="viewAcademic('${c.academic_id}','${issue._id}')">
                İncele
              </button>
            </div>
          </article>`;
      }).join("");

    const bar = document.createElement("div");
    bar.className = "issue-bar";
    bar.innerHTML = `
      <div class="issue-bar-header">${issue.issue_title}</div>
      <div class="issue-bar-body">
        <p class="issue-description">${issue.issue_description}</p>
        <p><strong>Firma:</strong> ${orgName}</p>
        <div class="academic-card">
          <p><strong>AI Önerilen Akademisyenler:</strong></p>
          <div class="academic-list">${candidatesHtml || "<p>Aday bulunamadı.</p>"}</div>
        </div>
        <div class="button-group mt-3">
          <button class="btn-secondary"
                  onclick="resuggestAcademic('${issue._id}')">Yeniden Eşleştir</button>
        </div>
      </div>`;

    bar.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      if (!bar.classList.contains("expanded")) {
        bar.classList.add("expanded");
        const body = bar.querySelector(".issue-bar-body");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });

    document.addEventListener("click", e => {
      if (!bar.classList.contains("expanded")) return;
      if (!bar.contains(e.target)) {
        bar.classList.remove("expanded");
        const body = bar.querySelector(".issue-bar-body");
        body.style.maxHeight = null;
      }
    });

    container.appendChild(bar);
  });
}

/* ---------- APPROVED / IN-PROGRESS RENDER ---------- */
function renderApprovedIssues(issues) {
  const container = document.getElementById("tto-approved-in-progress");
  container.innerHTML = "";

  const approved = issues.filter(issue =>
    issue.tto_review?.approved === true &&
    (issue.status === "in_progress" || issue.status === "tto_approved")
  );

  if (!approved.length) {
    container.innerHTML = '<div class="card"><p>Onaylanmış ve devam eden sorun bulunmamaktadır.</p></div>';
    return;
  }

  approved.forEach(issue => {
    const orgName  = orgMap.get(issue.organization_id) || "Firma bilgisi yok";
    const academic = academicMap.get(issue.matching.assigned_academic_id);

    const card = document.createElement("div");
    card.className = "card approved-issue";
    card.innerHTML = `
      <div class="issue-status">
        <span class="status-badge in-progress">Devam Ediyor</span>
      </div>
      <h3>${issue.issue_title}</h3>
      <p><strong>Firma:</strong> ${orgName}</p>
      <p><strong>Akademisyen:</strong> ${academic?.full_name || "—"}</p>
      <p><strong>Onay Tarihi:</strong> ${new Date(issue.tto_review.reviewed_at)
        .toLocaleDateString('tr-TR')}</p>`;
    container.appendChild(card);
  });
}

/* ---------- MODAL ---------- */
window.viewAcademic = function (academicId, issueId = null) {
  const academic = academicMap.get(academicId);
  if (!academic) return alert("Akademisyen bulunamadı!");

  let issue = issueId ? issueMap.get(issueId) : null;
  if (!issue) {
    issue = [...issueMap.values()].find(i => i.matching?.assigned_academic_id === academicId) || null;
  }

  const matchInfo = issue?.matching?.candidates?.find(c => c.academic_id === academicId) || null;
  const problemDesc  = issue?.issue_description || null;
  const matchedWords = matchInfo?.criteria?.keywords_matched || [];
  const highlightedDesc = problemDesc ? highlightKeywords(problemDesc, matchedWords) : null;

  const modal = document.getElementById("tto-modal");
  modal.querySelector("#tto-modal-title").innerText = academic.full_name;

  // Profil kartlı içerik 
  renderProfileModalContent({
    targetId: 'tto-modal-description',
    ac: academic,
    score: matchInfo?.score ?? '-',
    rationale: Array.isArray(matchInfo?.reason) ? matchInfo.reason : [],
    keywords: matchedWords,
    avatarFallback: `https://ui-avatars.com/api/?name=${encodeURIComponent(academic.full_name)}&background=457B9D&color=fff&size=128`,
    actionsHtml: `<button class="btn-primary" onclick="approveFromTTO('${issue?._id}','${academicId}')">Atamayı Onayla</button>`
  });

  // Eski reject butonu varsa görünmesin
  const rejectBtn = modal.querySelector("#reject-btn");
  if (rejectBtn) rejectBtn.style.display = 'none';

  modal.style.display = "flex";

  // Sorun açıklamasındaki eşleşen kelimeler için küçük bir alt not eklemek istersen:
  if (highlightedDesc) {
    const descNote = document.createElement('div');
    descNote.className = 'modal-section';
    descNote.innerHTML = `
      <div class="modal-box full-width">
        <h4 class="modal-section-title">Sorun Açıklaması</h4>
        <p>${highlightedDesc}</p>
      </div>`;
    document.getElementById('tto-modal-description').appendChild(descNote);
  }
};

/* ---- Onay akışı: atamayı kesinle + süreci başlat + listeleri yenile ---- */
window.approveFromTTO = function(issueId, academicId){
  const issue = issueMap.get(issueId);
  if (!issue) return;

  issue.matching = issue.matching || {};
  if (!issue.matching.assigned_academic_id) {
    issue.matching.assigned_academic_id = academicId;
  }

  issue.tto_review = { approved: true, reviewed_at: new Date().toISOString() };
  issue.status = "in_progress";

  // Ekranı yenile
  renderPendingIssues([...issueMap.values()]);
  renderApprovedIssues([...issueMap.values()]);

  // Modal kapat
  document.getElementById("tto-modal").style.display = "none";
};


document.getElementById('tto-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'tto-modal') {
    e.currentTarget.style.display = 'none';
  }
});
