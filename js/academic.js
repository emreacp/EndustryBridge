
const $ = (id) => document.getElementById(id);

const newIssueContainer = $('new-issues-container');
const ongoingContainer  = $('ongoing-issues');

const STATUS = {
  WAITING_ACAD: 'waiting_academic',
  ACAD_ACCEPT:  'academic_accepted',
  IN_PROGRESS:  'in_progress',
  END:          'end',
  CANCELLED:    'cancelled'
};

const state = {
  issues: [],
  myAcademicId: 'ac_textile01',
  myAcademic: null,
  currentIssueId: null,
  currentIssueData: null,
  orgMap: new Map(),      
  _orgFullMap: new Map(),  
  _empMap: new Map()       
};

/* ------------------ Veri Yükleme ------------------ */
fetch('/data/mock.json')
  .then(r => r.json())
  .then(data => {
    state.orgMap     = new Map((data.Organizations || []).map(o => [o._id, o.name]));
    state._orgFullMap = new Map((data.Organizations || []).map(o => [o._id, o]));
    state._empMap     = new Map((data.Sector_Employees || []).map(e => [e._id, e]));

    state.issues     = (data.issues || []);
    state.myAcademic = (data.academics || []).find(a => a.academics_id === state.myAcademicId) || null;

    renderLists();
  })
  .catch(() => {
    if (newIssueContainer) newIssueContainer.innerHTML = '<p>Veri yüklenemedi.</p>';
  });

/* ------------------ Render ------------------ */
function renderLists() {
  
  const newIssues = state.issues.filter(i =>
    i.status === STATUS.WAITING_ACAD &&
    Array.isArray(i.matching?.candidates) &&
    i.matching.candidates.some(c => c.academic_id === state.myAcademicId)
  );
  fillList(newIssueContainer, newIssues, cardMarkupNew, true);

  
  const ongoingIssues = state.issues.filter(i =>
    i.status === STATUS.IN_PROGRESS &&
    i.matching?.assigned_academic_id === state.myAcademicId
  );
  fillList(ongoingContainer, ongoingIssues, cardMarkupOngoing, false);
}

function fillList(container, items, templateFn, bindInspect = false) {
  if (!container) return;
  container.innerHTML = '';
  const empty = container.querySelector('.empty-state');

  if (!items.length) { if (empty) empty.style.display = 'block'; return; }
  if (empty) empty.style.display = 'none';

  items.forEach(it => {
    const bar = document.createElement('div');
    bar.className     = 'issue-bar';
    bar.dataset.issid = it._id;
    bar.innerHTML     = templateFn(it);
    bindBarToggle(bar);

    if (bindInspect) {
      const btn = bar.querySelector('.btn-primary');
      if (btn) btn.addEventListener('click', (e) => {
        e.preventDefault();
        state.currentIssueId   = it._id;
        state.currentIssueData = it;
        openProfileModal(it);   // akademisyen profili + eşleşme detayları + sektör bilgisi
      });
    }
    container.appendChild(bar);
  });
}

function bindBarToggle(barEl) {
  const header = barEl.querySelector('.issue-bar-header');
  const body   = barEl.querySelector('.issue-bar-body');
  if (!header || !body) return;
  header.addEventListener('click', () => toggleBar(barEl, body));
}

/* ------------------ Kart Şablonları ------------------ */
function cardMarkupNew(issue) {
  return `
    <div class="issue-bar-header">${issue.issue_title}</div>
    <div class="issue-bar-body">
      <p class="desc">${issue.issue_description}</p>
      <p><strong>Firma:</strong> ${state.orgMap.get(issue.organization_id) || 'Firma Bilgisi Yok'}</p>
      <p><strong>Öncelik:</strong> ${issue.severity ?? '-'}</p>
      <p><strong>Tarih:</strong> ${issue.since ?? '-'}</p>
      <a href="#" class="btn-primary">İncele</a>
    </div>
  `;
}

function cardMarkupOngoing(issue) {
  return `
    <div class="issue-bar-header">${issue.issue_title}</div>
    <div class="issue-bar-body">
      <p>${issue.issue_description}</p>
      <p><strong>Firma:</strong> ${state.orgMap.get(issue.organization_id) || 'Firma Bilgisi Yok'}</p>
      <p><strong>Durum:</strong> Süreç Devam Ediyor 🚧</p>
    </div>
  `;
}

/* ------------------ Modal (Profil Kartlı + Sektör Bilgisi) ------------------ */
function openProfileModal(issue) {
  const ac = state.myAcademic || { full_name: 'Akademisyen' };

  
  const cand = issue?.matching?.candidates?.find(c => c.academic_id === state.myAcademicId) || null;
  const score = cand?.score ?? '-';
  const rationale = Array.isArray(cand?.reason) ? cand.reason : [];
  const keywords  = cand?.criteria?.keywords_matched || [];

  const avatar = ac.avatar_url || '../assets/img/avatar-placeholder.png';
  const uni    = ac.affiliation?.university || 'Bilgi yok';
  const dept   = ac.affiliation?.department || 'Bilgi yok';
  const email  = ac.contact?.email || 'Bilgi yok';
  const phone  = ac.contact?.phone || 'Bilgi yok';

  
  $('modal-title').textContent = 'Akademisyen Bilgisi';
  const t = $('modal-title-text'); if (t) t.textContent = issue.issue_title ?? '';
  const f = $('modal-firm');       if (f) f.textContent = (state.orgMap.get(issue.organization_id) || '');

  $('modal-description').innerHTML = `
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
          <div class="chips">
            ${
              Array.isArray(ac.expertise) && ac.expertise.length
                ? ac.expertise.map(e => `<span class="chip">${e.field}</span>`).join('')
                : '<span class="muted">Bilgi yok</span>'
            }
          </div>
        </div>
      </section>

      <!-- SAĞ BLOK: Eşleşme + Sektör Bilgisi + Aksiyon -->
      <section class="profile-pane">
        <div class="score-box">
          <div class="score-label">Eşleşme Skoru</div>
          <div class="score-value">${(score ?? '-')}</div>
        </div>

        <div class="match-section">
          <h4 class="modal-section-title">Eşleşme Gerekçesi</h4>
          ${
            Array.isArray(rationale) && rationale.length
              ? `<ul class="bullet-list">${rationale.map(r => `<li>${r}</li>`).join('')}</ul>`
              : '<p class="muted">Bilgi yok</p>'
          }
        </div>

        <div class="match-section">
          <h4 class="modal-section-title">Uyan Anahtar Kelimeler</h4>
          <div class="chips">${
            Array.isArray(keywords) && keywords.length
              ? keywords.map(k => `<span class="chip chip-soft">${k}</span>`).join('')
              : '<span class="muted">Yok</span>'
          }</div>
        </div>

        <!-- Sektör Bilgileri -->
        ${renderSectorInfoBlock(issue)}

        <div class="actions">
          <button class="btn-primary" onclick="approveIssue()">Atamayı Onayla</button>
          <button class="btn-secondary" onclick="closeModal()">Kapat</button>
        </div>
      </section>
    </article>
  `;

  $('issue-modal').style.display = 'flex';
}

function renderSectorInfoBlock(issue) {
  const org   = state._orgFullMap.get(issue.organization_id) || {};
  const orgNm = org.name || (state.orgMap.get(issue.organization_id) || 'Firma Bilgisi Yok');
  const c     = org.contact || {};
  return `
    <section class="match-section">
      <h4 class="modal-section-title">Sektör Bilgileri</h4>
      <p><strong>Firma:</strong> ${orgNm}</p>
      <p><strong>Sektör:</strong> ${org.sector || '-'}</p>
      <p><strong>NACE Kodları:</strong> ${(org.nace_codes || []).join(', ') || '-'}</p>
      <p><strong>Web:</strong> ${c.website || '-'}</p>
      <p><strong>Email:</strong> ${c.email || '-'}</p>
      <p><strong>Telefon:</strong> ${c.phone || '-'}</p>
      <p><strong>Adres:</strong> ${c.address || '-'}${c.city ? ', ' + c.city : ''}${c.country ? ' / ' + c.country : ''}</p>
    </section>
  `;
}

/* ------------------ Modal yardımcıları ------------------ */
function closeModal() { $('issue-modal').style.display = 'none'; }

document.addEventListener('DOMContentLoaded', () => {
  const modal = $('issue-modal');
  if (modal) modal.addEventListener('click', e => {
    if (e.target.id === 'issue-modal') closeModal();
  });
});

/* ------------------ Sadece “Atamayı Onayla” ------------------ */
function approveIssue() {
  if (!state.currentIssueId) return;

  const issue = state.issues.find(i => i._id === state.currentIssueId);
  if (issue) {
    issue.matching = issue.matching || {};
    issue.matching.assigned_academic_id = state.myAcademicId;  
    issue.status = STATUS.IN_PROGRESS;                        
    issue.updated_at = new Date().toISOString();
    state.currentIssueData = issue;
  }

  renderLists();
  closeModal();
}

/* ------------------ Accordion çekirdeği ------------------ */
function toggleBar(bar, body) {
  const willExpand = !bar.classList.contains('expanded');
  bar.classList.toggle('expanded', willExpand);
  body.style.maxHeight = willExpand ? body.scrollHeight + 'px' : '0px';
}

/* ------------------ Global ------------------ */
window.approveIssue = approveIssue;
window.closeModal   = closeModal;
