
const $ = (id) => document.getElementById(id);
const listActive  = $('issue-list');
const listOngoing = $('ongoing-issue-list');
const listPast    = $('past-issue-list');

const STATUS = {
  WAITING_ACAD: 'waiting_academic',
  ACAD_ACCEPT:  'academic_accepted',
  IN_PROGRESS:  'in_progress',
  END:          'end',
  CANCELLED:    'cancelled'
};

const academicMap = new Map();
const state = {
  issues: [],
  userId: 'emp_textile01',
  selectedIssueId: null,
  selectedAcademicId: null
};

// Data load
fetch('/data/mock.json')
  .then(r => r.json())
  .then(data => {
    (data.academics || []).forEach(a => academicMap.set(a.academics_id, a));
    state.issues = (data.issues || []).filter(i => i.employee_id === state.userId);
    renderAll();
  })
  .catch(() => { listActive.innerHTML = '<p>Veri yüklenemedi.</p>'; });

function renderAll() {
  const active  = state.issues.filter(i => ![STATUS.IN_PROGRESS, STATUS.END, STATUS.CANCELLED].includes(i.status));
  const ongoing = state.issues.filter(i => i.status === STATUS.IN_PROGRESS);
  const past    = state.issues.filter(i => [STATUS.END, STATUS.CANCELLED].includes(i.status));

  renderActive(active);
  renderOngoing(ongoing);
  renderPast(past);
  refreshAccordionHeights();
}

function renderActive(issues) {
  listActive.innerHTML = '';
  if (!issues.length) { listActive.innerHTML = '<p>Henüz yayınladığınız bir sorun bulunmamaktadır.</p>'; return; }

  issues.forEach(issue => {
    const cancellable = ![STATUS.IN_PROGRESS, STATUS.END, STATUS.CANCELLED].includes(issue.status);
    let candidatesBlock = '';

    if (issue.status === STATUS.ACAD_ACCEPT && !issue.matching?.assigned_academic_id) {
      const candidates = (issue.matching?.candidates || [])
      .filter(c => academicMap.has(c.academic_id));
      const inner = candidates.length
        ? candidates.map(c => {
            const ac = academicMap.get(c.academic_id);
            const score = (typeof c.score === 'number') ? c.score : (c.score ?? '-');
            const expertise = Array.isArray(ac.expertise) && ac.expertise.length
              ? ac.expertise.map(e => e.field).join(', ')
              : 'Bilgi yok';
            return `
              <article class="academic-card" data-issue="${issue._id}" data-acid="${c.academic_id}">
                <div class="academic-info">
                  <p><strong>${ac.full_name}</strong></p>
                  <p>${ac.affiliation?.university || ''} / ${ac.affiliation?.department || ''}</p>
                  <p>Uzmanlık: ${expertise}</p>
                  <p><strong>Skor:</strong> ${score}</p>
                </div>
                <div class="button-group">
                  <button class="btn-primary" onclick="inspectCandidate(this)">İncele</button>
                </div>
              </article>`;
          }).join('')
        : '<p>Listelenecek aday bulunamadı.</p>';

      candidatesBlock = `
        <div id="cand-${issue._id}" style="display:none; margin-top:.5rem;">
          <h4>Akademisyen Seç</h4>
          <div class="academic-list">${inner}</div>
        </div>`;
    }

    listActive.insertAdjacentHTML('beforeend', `
      <article class="card" data-issue-id="${issue._id}">
        <h3>${issue.issue_title}</h3>
        <p>${issue.issue_description}</p>
        <div class="button-group" style="justify-content:flex-start">
          <button class="btn-primary" onclick="toggleIssueDetails('${issue._id}')">İncele</button>
          <button class="btn-secondary" onclick="openEditModal('${issue._id}')">Düzenle</button>
          <button class="btn-secondary" style="border-color:#ef4444;color:#ef4444"
                  ${cancellable ? `onclick="openCancelConfirm('${issue._id}')"` : 'disabled'}>
            İptal Et
          </button>
        </div>
        ${candidatesBlock}
      </article>`);
  });
}

function renderOngoing(issues) {
  listOngoing.innerHTML = issues.length
    ? issues.map(i => `
      <article class="card">
        <h3>${i.issue_title}</h3>
        <p>${i.issue_description}</p>
        <p><strong>Durum:</strong> Süreç Devam Ediyor 🚧</p>
      </article>`).join('')
    : '<p>Devam eden süreç bulunmamaktadır.</p>';
}

function renderPast(issues) {
  listPast.innerHTML = issues.length
    ? issues.map(issue => {
        const label = issue.status === STATUS.END ? 'Tamamlandı ✅'
                    : issue.status === STATUS.CANCELLED ? 'İptal Edildi ❌'
                    : `Durum: ${issue.status}`;
        return `
          <article class="card">
            <h3>${issue.issue_title}</h3>
            <p>${issue.issue_description}</p>
            <p><strong>${label}</strong></p>
          </article>`;
      }).join('')
    : '<p>Geçmişte bir sorun yayınlamadınız.</p>';
}

// Modal akışı
window.inspectCandidate = function(btn){
  const card    = btn.closest('[data-acid][data-issue]');
  const issueId = card?.dataset.issue;
  const acId    = card?.dataset.acid;

  const issue = state.issues.find(i => i._id === issueId);
  const cand  = issue?.matching?.candidates?.find(c => c.academic_id === acId);
  const ac    = academicMap.get(acId);

  const score     = cand?.score ?? '-';
  const rationale = Array.isArray(cand?.reason) ? cand.reason : [];
  const keywords  = cand?.criteria?.keywords_matched || [];

  openAcademicModal(ac, score, rationale, keywords, issueId);
};

function openAcademicModal(ac, score, rationale, keywords, issueId) {
  state.selectedAcademicId = ac.academics_id;
  state.selectedIssueId    = issueId;

  $('academic-name').textContent = ac.full_name || 'Akademisyen Bilgisi';

  const avatar = ac.avatar_url || '../assets/img/avatar-placeholder.png';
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

  $('academic-details').innerHTML = `
    <article class="profile-card grid-two">
      <!-- SOL BLOK: Kimlik -->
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

      <!-- SAĞ BLOK: Eşleşme Detayları -->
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
          <button class="btn-primary" onclick="confirmAcademic()">Atamayı Onayla</button>
          <button class="btn-secondary" onclick="closeAcademicModal()">Kapat</button>
        </div>
      </section>
    </article>
  `;

  $('academic-modal').style.display = 'flex';
}

window.closeAcademicModal = function(){ $('academic-modal').style.display = 'none'; };
window.confirmAcademic = function(){
  if (!state.selectedIssueId || !state.selectedAcademicId) return;
  const issue = state.issues.find(i => i._id === state.selectedIssueId);
  if (!issue) return;
  issue.matching = issue.matching || {};
  issue.matching.assigned_academic_id = state.selectedAcademicId;
  issue.status = STATUS.IN_PROGRESS;
  closeAcademicModal();
  renderAll();
};

// Edit/Cancel
let editWorkingId = null;
window.openEditModal = function(issueId){
  const issue = state.issues.find(i => i._id === issueId); if (!issue) return;
  editWorkingId = issueId;
  $('edit-title').value = issue.issue_title || '';
  $('edit-desc').value  = issue.issue_description || '';
  $('edit-sev').value   = issue.severity ?? 3;
  $('edit-modal').style.display = 'flex';
};
window.closeEditModal = function(){ editWorkingId = null; $('edit-modal').style.display = 'none'; };
window.saveEdit = function(){
  if (!editWorkingId) return;
  const issue = state.issues.find(i => i._id === editWorkingId); if (!issue) return;
  const title = $('edit-title').value.trim();
  const desc  = $('edit-desc').value.trim();
  const sev   = Number($('edit-sev').value);
  if (title) issue.issue_title = title;
  if (desc)  issue.issue_description = desc;
  if (!Number.isNaN(sev) && sev>=1 && sev<=5) issue.severity = sev;
  issue.updated_at = new Date().toISOString();
  closeEditModal();
  renderAll();
};
window.openCancelConfirm = function(issueId){
  const ok = confirm('Bu sorunu iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.');
  if (ok) {
    const issue = state.issues.find(i => i._id === issueId);
    if (!issue) return;
    if ([STATUS.IN_PROGRESS, STATUS.END, STATUS.CANCELLED].includes(issue.status)) {
      alert('Bu süreç iptal edilemez.');
      return;
    }
    issue.status = STATUS.CANCELLED;
    issue.updated_at = new Date().toISOString();
    renderAll();
  }
};

// Toggles / Accordion
window.toggleIssueDetails = function(issueId){
  const el = $(`cand-${issueId}`);
  if (!el) return;
  const show = el.style.display === 'none';
  el.style.display = show ? 'block' : 'none';
  if (show) el.scrollIntoView({ behavior:'smooth', block:'start' });
};

function setExpanded(sectionKey, expand){
  const body = $(`${sectionKey}-body`);
  const wrap = $(`${sectionKey}-section`);
  if (!body || !wrap) return;
  wrap.classList.toggle('expanded', expand);
  body.style.maxHeight = expand ? body.scrollHeight + 'px' : '0px';
}
window.toggleSection = function(sectionKey){
  const wrap = $(`${sectionKey}-section`); if (!wrap) return;
  setExpanded(sectionKey, !wrap.classList.contains('expanded'));
};
function refreshAccordionHeights(){
  ['ongoing','past'].forEach(k => {
    const wrap = $(`${k}-section`), body = $(`${k}-body`);
    if (wrap?.classList.contains('expanded') && body) body.style.maxHeight = body.scrollHeight + 'px';
  });
}
document.addEventListener('DOMContentLoaded', () => { setExpanded('ongoing', false); setExpanded('past', false); });
$('edit-modal')?.addEventListener('click', (e) => { if (e.target.id === 'edit-modal') closeEditModal(); });
$('academic-modal')?.addEventListener('click', (e) => { if (e.target.id === 'academic-modal') closeAcademicModal(); });
