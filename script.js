// Sistema de Votación UGEL Churcampa
// Persistencia via localStorage (sitio estático GitHub Pages)

const CONFIG = {
  pinDefault: 'UGEL2026',
  voterIdPrefix: 'voter_',
  voteKey: 'uvc_votes',
  candidatesKey: 'uvc_candidates'
};

let currentVoter = null;      // { dni, name }
let selectedCandidateId = null;

function loadCandidates() {
  return JSON.parse(localStorage.getItem(CONFIG.candidatesKey) || '[]');
}

function saveData(candidates) {
  localStorage.setItem(CONFIG.candidatesKey, JSON.stringify(candidates));
}

function getVotes() {
  return JSON.parse(localStorage.getItem(CONFIG.voteKey) || '{}');
}

function voterKeyFromDni(dni) {
  return `dni_${String(dni || '').trim()}`;
}

function hasVotedByDni(dni) {
  const votes = getVotes();
  return votes[voterKeyFromDni(dni)] !== undefined;
}

function recordVote(voterId, candidateId, candidateData) {
  const votes = getVotes();
  votes[voterId] = {
    candidateId: candidateId,
    candidateName: [candidateData.name, candidateData.surname].filter(Boolean).join(' ').trim(),
    district: candidateData.district,
    institution: candidateData.institution,
    voterDni: currentVoter ? currentVoter.dni : '',
    voterName: currentVoter ? currentVoter.name : '',
    timestamp: new Date().toISOString()
  };
  localStorage.setItem(CONFIG.voteKey, JSON.stringify(votes));
}

function getResults(candidates) {
  const votes = getVotes();
  const results = {};

  candidates.forEach(c => {
    results[c.id] = {
      votes: 0,
      name: [c.name, c.surname].filter(Boolean).join(' '),
      district: c.district,
      institution: c.institution
    };
  });

  let blankVotes = 0;
  Object.values(votes).forEach(v => {
    if (v.candidateId === 'blank') {
      blankVotes++;
    } else if (results[v.candidateId]) {
      results[v.candidateId].votes++;
    }
  });

  const totalVotes = Object.values(votes).length;
  Object.values(results).forEach(r => {
    r.percent = totalVotes > 0 ? (r.votes / totalVotes * 100).toFixed(2) : 0;
  });
  const blankPercent = totalVotes > 0 ? (blankVotes / totalVotes * 100).toFixed(2) : 0;

  return {
    totalVotes,
    blankVotes,
    blankPercent,
    results,
    percentageChart: calculatePercentages(results, totalVotes)
  };
}

function calculatePercentages(results, totalVotes) {
  const percentages = {};
  Object.keys(results).forEach(key => {
    percentages[key] = totalVotes > 0 ? results[key].votes / totalVotes * 100 : 0;
  });
  return percentages;
}

function normalizeCandidates(data) {
  const list = Array.isArray(data) ? data : (data && Array.isArray(data.candidates) ? data.candidates : []);
  return list;
}

function findVoterByDni(dni) {
  const needle = String(dni || '').trim();
  if (!needle) return null;
  const candidates = loadCandidates();
  return candidates.find(c => String(c.dni || '').trim() === needle) || null;
}

function showLoginMsg(msg, type = 'error') {
  const el = document.getElementById('login-msg');
  if (!el) return;
  el.textContent = msg;
  el.className = `message ${type}`;
  el.style.display = 'block';
}

function clearLoginMsg() {
  const el = document.getElementById('login-msg');
  if (el) { el.style.display = 'none'; el.textContent = ''; }
}

function showVotingMessage(kind, msg) {
  const success = document.getElementById('success-msg');
  const error = document.getElementById('error-msg');
  const dup = document.getElementById('duplicate-msg');
  if (success) success.style.display = kind === 'success' ? 'block' : 'none';
  if (error) { error.style.display = kind === 'error' ? 'block' : 'none'; if (kind === 'error') error.textContent = msg || 'Error'; }
  if (dup) { dup.style.display = kind === 'duplicate' ? 'block' : 'none'; if (kind === 'duplicate' && msg) dup.textContent = msg; }
  if (kind === 'success' && msg && success) success.textContent = msg;
}

function renderCandidates(candidates) {
  const root = document.getElementById('candidates-root');
  if (!root) return;

  let html = '';
  const districts = [...new Set(candidates.map(c => c.district))];

  districts.forEach(district => {
    const districtCandidates = candidates.filter(c => c.district === district);
    html += `
      <div class="district-card">
        <h2>Distrito: ${district} <span class="district-code">#${districts.indexOf(district) + 1}</span></h2>
    `;
    districtCandidates.forEach(candidate => {
      const n = (candidate.name || '').trim();
      const s = (candidate.surname || '').trim();
      const fullName = [n, s].filter(Boolean).join(' ');
      const parts = fullName.split(/\s+/).filter(Boolean);
      const avatarInitials = ((parts[0]?.[0] || '?') + (parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] || ''))).toUpperCase();
      html += `
        <div class="candidate-card" data-id="${candidate.id}" onclick="selectCandidate(${candidate.id})">
          <div class="candidate-avatar">${avatarInitials}</div>
          <div class="candidate-info">
            <h3>${fullName}</h3>
            <p>${candidate.institution || ''}</p>
            <p>Distrito: ${candidate.district || ''}</p>
          </div>
          <span class="vote-badge">Seleccionar</span>
        </div>
      `;
    });
    html += `</div>`;
  });

  html += `
    <div class="district-card">
      <h2>Opción especial</h2>
      <div class="candidate-card" data-id="blank" onclick="selectCandidate('blank')">
        <div class="candidate-avatar" style="background:#6b7280;color:#fff;">VB</div>
        <div class="candidate-info">
          <h3>Voto en blanco</h3>
          <p>Registra tu voto sin seleccionar un candidato</p>
        </div>
        <span class="vote-badge">Seleccionar</span>
      </div>
    </div>
  `;

  root.innerHTML = html;
}

function clearInlineConfirms() {
  document.querySelectorAll('.inline-confirm-btn').forEach(b => b.remove());
  document.querySelectorAll('.candidate-card .vote-badge').forEach(b => { b.style.display = ''; });
}

function selectCandidate(candidateId) {
  if (!currentVoter) {
    showVotingMessage('error', 'Debe ingresar su DNI antes de votar.');
    return;
  }
  if (hasVotedByDni(currentVoter.dni)) {
    showVotingMessage('duplicate', 'Este DNI ya registró su voto.');
    return;
  }

  selectedCandidateId = candidateId;
  document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('voted'));
  clearInlineConfirms();

  const card = document.querySelector(`.candidate-card[data-id="${candidateId}"]`);
  if (card) {
    card.classList.add('voted');
    const badge = card.querySelector('.vote-badge');
    if (badge) badge.style.display = 'none';
    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'btn btn-primary inline-confirm-btn';
    confirmBtn.textContent = 'Confirmar voto';
    confirmBtn.onclick = (e) => { e.stopPropagation(); confirmVote(); };
    card.appendChild(confirmBtn);
    confirmBtn.focus({ preventScroll: true });
  }

  const btn = document.getElementById('vote-btn');
  if (btn) btn.disabled = false;
  showVotingMessage(null);
}

function getSelectedCandidate() {
  const candidates = loadCandidates();
  if (selectedCandidateId === 'blank') {
    return { id: 'blank', name: 'Voto en blanco', surname: '', district: '-', institution: 'Voto en blanco', list: '' };
  }
  return candidates.find(c => c.id === selectedCandidateId) || null;
}

function confirmVote() {
  if (!currentVoter) {
    showVotingMessage('error', 'Debe ingresar su DNI antes de votar.');
    return;
  }
  if (hasVotedByDni(currentVoter.dni)) {
    showVotingMessage('duplicate', 'Este DNI ya registró su voto.');
    return;
  }
  const candidate = getSelectedCandidate();
  if (!candidate) {
    showVotingMessage('error', 'Seleccione un candidato o voto en blanco antes de confirmar.');
    return;
  }

  recordVote(voterKeyFromDni(currentVoter.dni), selectedCandidateId, candidate);

  clearInlineConfirms();
  document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('voted'));
  const votedCard = document.querySelector(`.candidate-card[data-id="${selectedCandidateId}"]`);
  if (votedCard) votedCard.classList.add('voted');
  const btn = document.getElementById('vote-btn');
  if (btn) btn.disabled = true;

  showPostVoteScreen();
}

function showPostVoteScreen() {
  const voting = document.getElementById('voting-section');
  const wait = document.getElementById('wait-section');
  const waitMsg = document.getElementById('wait-msg');
  if (voting) voting.style.display = 'none';
  if (wait) wait.style.display = 'block';
  if (waitMsg) waitMsg.textContent = `Voto registrado correctamente para DNI ${currentVoter ? currentVoter.dni : ''}.`;

  setTimeout(() => {
    // Only auto-reset if still on wait screen
    const waitEl = document.getElementById('wait-section');
    if (waitEl && waitEl.style.display !== 'none') resetToLogin();
  }, 3000);
}

function resetToLogin() {
  currentVoter = null;
  selectedCandidateId = null;

  const login = document.getElementById('login-section');
  const voting = document.getElementById('voting-section');
  const wait = document.getElementById('wait-section');
  if (login) login.style.display = 'block';
  if (voting) voting.style.display = 'none';
  if (wait) wait.style.display = 'none';

  const dniInput = document.getElementById('dni-input');
  if (dniInput) { dniInput.value = ''; dniInput.focus(); }
  clearLoginMsg();
  showVotingMessage(null);

  clearInlineConfirms();
  document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('voted'));
  const btn = document.getElementById('vote-btn');
  if (btn) btn.disabled = true;
}

function loginByDni() {
  const input = document.getElementById('dni-input');
  const dni = String(input ? input.value : '').trim();
  clearLoginMsg();

  if (!dni) {
    showLoginMsg('Ingrese su DNI.');
    return;
  }
  if (!/^\d{6,12}$/.test(dni)) {
    showLoginMsg('El DNI debe contener solo números (6 a 12 dígitos).');
    return;
  }

  const person = findVoterByDni(dni);
  if (!person) {
    showLoginMsg('El DNI ingresado no está registrado en el padrón de votantes.');
    return;
  }
  if (hasVotedByDni(dni)) {
    showLoginMsg('Este DNI ya registró su voto.');
    return;
  }

  currentVoter = {
    dni,
    name: [person.name, person.surname].filter(Boolean).join(' ').trim()
  };
  selectedCandidateId = null;

  document.getElementById('login-section').style.display = 'none';
  document.getElementById('wait-section').style.display = 'none';
  document.getElementById('voting-section').style.display = 'block';

  const info = document.getElementById('voter-info');
  if (info) {
    info.style.display = 'block';
    info.textContent = `Votante: ${currentVoter.name} (DNI: ${currentVoter.dni})`;
  }

  showVotingMessage(null);
  clearInlineConfirms();
  document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('voted'));
  const btn = document.getElementById('vote-btn');
  if (btn) btn.disabled = true;
}

document.addEventListener('DOMContentLoaded', function () {
  fetch('data/candidates.json')
    .then(res => res.json())
    .then(data => {
      const candidates = normalizeCandidates(data);
      saveData(candidates);
      renderCandidates(candidates);
    })
    .catch(err => {
      console.error('Error cargando candidatos:', err);
      renderCandidates(loadCandidates());
    });

  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) loginBtn.addEventListener('click', loginByDni);

  const dniInput = document.getElementById('dni-input');
  if (dniInput) {
    dniInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); loginByDni(); }
    });
  }

  const voteBtn = document.getElementById('vote-btn');
  if (voteBtn) voteBtn.addEventListener('click', confirmVote);

  const cancelBtn = document.getElementById('cancel-btn');
  if (cancelBtn) cancelBtn.addEventListener('click', resetToLogin);

  const nextBtn = document.getElementById('next-voter-btn');
  if (nextBtn) nextBtn.addEventListener('click', resetToLogin);

  resetToLogin();
});
