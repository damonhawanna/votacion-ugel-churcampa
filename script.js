// Sistema de Votación UGEL Churcampa - Lógica Principal
// Persistencia via localStorage (sitio estático GitHub Pages)

// Configuración
const CONFIG = {
  pinDefault: 'UGEL2026',
  voterIdPrefix: 'voter_',
  voteKey: 'uvc_votes',
  candidatesKey: 'uvc_candidates'
};

// Cargar datos desde localStorage o usar JSON por defecto
function loadData() {
  const storedCandidates = localStorage.getItem(CONFIG.candidatesKey);
  if (storedCandidates) {
    return JSON.parse(storedCandidates);
  }
  // Usar datos iniciales del JSON del servidor
  return null; // Se cargarán desde el servidor
}

// Guardar datos en localStorage
function saveData(candidates) {
  localStorage.setItem(CONFIG.candidatesKey, JSON.stringify(candidates));
}

// Generar ID único para votante (basado en hash simple del nombre del usuario + timestamp)
function generateVoterId() {
  const now = Date.now().toString(36) + Math.random().toString(36).substr(2);
  return CONFIG.voterIdPrefix + now.substr(0, 12);
}

// Verificar si ya votó este votante
function hasVoted(voterId) {
  const votes = JSON.parse(localStorage.getItem(CONFIG.voteKey) || '{}');
  return votes[voterId] !== undefined;
}

// Registrar voto
function recordVote(voterId, candidateId, candidateData) {
  const votes = JSON.parse(localStorage.getItem(CONFIG.voteKey) || '{}');
  votes[voterId] = {
    candidateId: candidateId,
    candidateName: [candidateData.name, candidateData.surname].filter(Boolean).join(' ').trim(),
    district: candidateData.district,
    institution: candidateData.institution,
    timestamp: new Date().toISOString()
  };
  localStorage.setItem(CONFIG.voteKey, JSON.stringify(votes));
}

// Obtener todos los votos
function getVotes() {
  return JSON.parse(localStorage.getItem(CONFIG.voteKey) || '{}');
}

// Obtener resultados consolidados
function getResults(candidates) {
  const votes = getVotes();
  const results = {};

  // Inicializar todos los candidatos con 0
  candidates.forEach(c => {
    results[c.id] = {
      votes: 0,
      name: [c.name,c.surname].filter(Boolean).join(' '),
      district: c.district,
      institution: c.institution
    };
  });

  // Contar votos
  let blankVotes = 0;
  Object.values(votes).forEach(v => {
    if (v.candidateId === 'blank') {
      blankVotes++;
    } else if (results[v.candidateId]) {
      results[v.candidateId].votes++;
    }
  });

  // Calcular porcentajes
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
    percentages[key] = results[key].votes / totalVotes * 100;
  });
  return percentages;
}

// Renderizar candidatos en la interfaz de votación
function renderCandidates(candidates) {
  const root = document.getElementById('candidates-root');
  if (!root) return;

  let html = '';

  // Agrupar por distrito
  const districts = [...new Set(candidates.map(c => c.district))];

  districts.forEach(district => {
    const districtCandidates = candidates.filter(c => c.district === district);
    
    html += `
      <div class="district-card">
        <h2>Distrito: ${district} <span class="district-code">#${districts.indexOf(district) + 1}</span></h2>
    `;

    districtCandidates.forEach(candidate => {
      const n = (candidate.name||'').trim();
      const s = (candidate.surname||'').trim();
      const fullName = [n,s].filter(Boolean).join(' ');
      const parts = fullName.split(/\s+/).filter(Boolean);
      const avatarInitials = ((parts[0]?.[0]||'?') + (parts.length>1 ? parts[parts.length-1][0] : (parts[0]?.[1]||''))).toUpperCase();
      html += `
        <div class="candidate-card" data-id="${candidate.id}" onclick="selectCandidate(${candidate.id})">
          <div class="candidate-avatar">${avatarInitials}</div>
          <div class="candidate-info">
            <h3>${fullName}</h3>
            <p>${candidate.institution||''}</p>
            <p>Distrito: ${candidate.district||''}</p>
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

// Seleccionar candidato y registrar voto
function selectCandidate(candidateId) {
  const voterId = generateVoterId();
  const candidates = JSON.parse(localStorage.getItem(CONFIG.candidatesKey) || '[]');
  let candidate = candidates.find(c => c.id === candidateId);

  if (candidateId === 'blank') {
    candidate = { id: 'blank', name: 'Voto en blanco', surname: '', district: '-', institution: 'Voto en blanco', list: '' };
  }

  if (!candidate) {
    showError('Candidato no encontrado');
    return;
  }

  // Verificar si ya votó
  if (hasVoted(voterId)) {
    showDuplicateMessage();
    return;
  }

  // Registrar voto
  recordVote(voterId, candidateId, candidate);

  // Marcar como votado en la UI
  document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('voted'));
  const votedCard = document.querySelector(`.candidate-card[data-id="${candidateId}"]`);
  if (votedCard) {
    votedCard.classList.add('voted');
  }

  // Habilitar botón y mostrar mensaje
  document.getElementById('vote-btn').disabled = false;
  showSuccessMessage();

  // Auto-enviar después de breve delay o mantener habilitado para que el usuario presione
  // document.getElementById('vote-btn').onclick = () => {
  //   window.location.href = 'resultados.html?show=myvote';
  // };
}

// Mostrar mensaje de éxito
function showSuccessMessage() {
  const successMsg = document.getElementById('success-msg');
  const errorMsg = document.getElementById('error-msg');
  const duplicateMsg = document.getElementById('duplicate-msg');
  
  successMsg.style.display = 'block';
  errorMsg.style.display = 'none';
  duplicateMsg.style.display = 'none';
}

// Mostrar mensaje de voto duplicado
function showDuplicateMessage() {
  const successMsg = document.getElementById('success-msg');
  const errorMsg = document.getElementById('error-msg');
  const duplicateMsg = document.getElementById('duplicate-msg');
  
  successMsg.style.display = 'none';
  errorMsg.style.display = 'none';
  duplicateMsg.style.display = 'block';
}

// Mostrar error
function showError(msg) {
  const successMsg = document.getElementById('success-msg');
  const errorMsg = document.getElementById('error-msg');
  const duplicateMsg = document.getElementById('duplicate-msg');
  
  successMsg.style.display = 'none';
  errorMsg.innerHTML = '<strong>Error:</strong> ' + msg;
  errorMsg.style.display = 'block';
  duplicateMsg.style.display = 'none';
}

// Inicializar la página cuando se carga
document.addEventListener('DOMContentLoaded', function() {
  // Cargar datos de candidatos
  function normalizeCandidates(data) {
    const list = Array.isArray(data) ? data : (data && Array.isArray(data.candidates) ? data.candidates : []);
    return list;
  }

  fetch('data/candidates.json')
    .then(res => res.json())
    .then(data => {
      const candidates = normalizeCandidates(data);
      saveData(candidates); // Guardar en localStorage
      renderCandidates(candidates);
    })
    .catch(err => {
      console.error('Error cargando candidatos:', err);
      renderCandidates([]);
    });

  // Manejar botón de voto
  document.getElementById('vote-btn').addEventListener('click', function() {
    // El voto se registra al seleccionar el candidato
    // Este botón sirve como confirmación final
    if (!this.disabled) {
      // Generar reporte rápido
      const results = getResults(
        JSON.parse(localStorage.getItem(CONFIG.candidatesKey) || '[]')
      );
      const lines = Object.entries(results.results)
        .filter(([k, r]) => r.votes > 0)
        .map(([k, r]) => `${r.name}: ${r.votes} votos (${r.percent}%)`);
      if (results.blankVotes > 0) lines.push(`Voto en blanco: ${results.blankVotes} votos (${results.blankPercent}%)`);
      alert(`Total de votos emitidos: ${results.totalVotes}\n\nResultado preliminar:\n${lines.join('\n')}`);
    }
  });
});