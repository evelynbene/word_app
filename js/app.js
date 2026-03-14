/* =============================================
   FlashCard App — Main Logic (js/app.js)
   ============================================= */

'use strict';

// ─── 전역 상태 ───────────────────────────────
const STATE = {
  words: [],          // { word, meaning }[]
  session: {
    queue: [],        // 현재 회차의 10개 단어
    current: 0,       // 현재 문제 인덱스
    score: 0,         // 현재 점수
    choices: [],      // 현재 보기 4개
    answered: false,  // 답변 완료 여부
    wrongWords: [],   // 틀린 단어 목록
    history: [],      // 각 문제의 풀이 상태 스냅샷 저장
  },
};

const QUIZ_SIZE   = 10;   // 회차당 문제 수
const CHOICE_CNT  = 4;    // 선택지 개수
const LS_SCORES   = 'flashcard_scores_v1';
const LS_WORDS    = 'flashcard_words_v1';

let scoreChart = null;

// ─── 초기화 ───────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  loadWordsFromStorage();
  renderWordTable();
  updateWordStats();
  renderScoresPage();
  // 기본 내장 단어 불러오기 (단어가 없을 때만)
  if (STATE.words.length === 0) {
    fetchDefaultWords();
  }
});

// ─── 페이지 전환 ──────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.getElementById('nav-' + name).classList.add('active');

  if (name === 'scores') {
    renderScoresPage();
  }
  if (name === 'words') {
    renderWordTable();
    updateWordStats();
  }
}

function showScreen(name) {
  document.querySelectorAll('#page-study .screen').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  const el = document.getElementById('screen-' + name);
  el.classList.remove('hidden');
  el.classList.add('active');
}

// ─── 기본 단어 파일 로드 ──────────────────────
async function fetchDefaultWords() {
  try {
    const res = await fetch('data/words.csv');
    if (!res.ok) return;
    const text = await res.text();
    parseAndSetWords(text);
    saveWordsToStorage();
    renderWordTable();
    updateWordStats();
  } catch (e) {
    console.warn('기본 단어 로드 실패:', e);
  }
}

// ─── 파일 불러오기 ────────────────────────────
function loadWordFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const text = e.target.result;
    parseAndSetWords(text);
    saveWordsToStorage();
    renderWordTable();
    updateWordStats();
    showToast(`✅ ${STATE.words.length}개의 단어를 불러왔습니다!`);
    // 현재 단어 관리 페이지가 아닌 학습 페이지에서 불러온 경우 시작화면 업데이트
    showPage('study');
    showScreen('start');
  };
  reader.readAsText(file, 'UTF-8');
  // input 초기화 (같은 파일 재선택 가능하도록)
  event.target.value = '';
}

function parseAndSetWords(text) {
  const lines = text.split(/\r?\n/);
  const parsed = [];
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) return;
    const word    = trimmed.slice(0, commaIdx).trim();
    const meaning = trimmed.slice(commaIdx + 1).trim();
    if (word && meaning) {
      parsed.push({ word, meaning });
    }
  });
  STATE.words = parsed;
}

// ─── 단어 직접 추가 ───────────────────────────
function addWordManually() {
  const wordEl    = document.getElementById('input-word');
  const meaningEl = document.getElementById('input-meaning');
  const word    = wordEl.value.trim();
  const meaning = meaningEl.value.trim();
  if (!word || !meaning) {
    showToast('⚠️ 단어와 의미를 모두 입력하세요.', 'warn');
    return;
  }
  // 중복 확인
  const dup = STATE.words.find(w => w.word.toLowerCase() === word.toLowerCase());
  if (dup) {
    showToast(`⚠️ "${word}"은(는) 이미 등록된 단어입니다.`, 'warn');
    return;
  }
  STATE.words.push({ word, meaning });
  saveWordsToStorage();
  renderWordTable();
  updateWordStats();
  wordEl.value = '';
  meaningEl.value = '';
  wordEl.focus();
  showToast(`✅ "${word}" 단어가 추가되었습니다!`);
}

function deleteWord(index) {
  const w = STATE.words[index];
  if (!confirm(`"${w.word}" 단어를 삭제할까요?`)) return;
  STATE.words.splice(index, 1);
  saveWordsToStorage();
  renderWordTable();
  updateWordStats();
}

// ─── 학습 시작 ────────────────────────────────
function startStudy() {
  if (STATE.words.length < CHOICE_CNT) {
    showToast(`⚠️ 학습하려면 최소 ${CHOICE_CNT}개의 단어가 필요합니다.`, 'warn');
    return;
  }

  // 10개 랜덤 선택 (Fisher-Yates 셔플 후 앞에서 slice → 중복 없음 보장)
  const shuffled = shuffleArray([...STATE.words]);
  const queue = shuffled.slice(0, Math.min(QUIZ_SIZE, shuffled.length));
  // 디버그 로그: 콘솔에서 선택된 단어 순서 확인 가능
  console.log('[FlashCard] 이번 회차 단어 순서:', queue.map(w => w.word));

  STATE.session = {
    queue,
    current: 0,
    score: 0,
    answered: false,
    wrongWords: [],
    history: [],      // { choices, answeredIdx, isCorrect, scoreBefore } 저장
  };

  showPage('study');
  showScreen('quiz');
  renderQuestion();
}

function renderQuestion() {
  const s = STATE.session;
  const item = s.queue[s.current];

  // 진행 바
  const progress = ((s.current + 1) / s.queue.length) * 100;
  document.getElementById('progress-bar').style.width = progress + '%';
  document.getElementById('progress-count').textContent = `${s.current + 1} / ${s.queue.length}`;
  document.getElementById('live-score').textContent = s.score;

  // 단어 카드
  document.getElementById('card-word').textContent = item.word;
  document.getElementById('card-word').classList.add('bounce-in');
  setTimeout(() => document.getElementById('card-word').classList.remove('bounce-in'), 400);

  // 보기 생성 (정답 1개 + 오답 3개)
  const choices = generateChoices(item);
  s.choices = choices;
  s.answered = false;

  choices.forEach((c, i) => {
    const btn = document.getElementById('choice-' + i);
    btn.textContent = `${i + 1}. ${c.meaning}`;
    btn.className = 'choice-btn';
    btn.disabled = false;
  });

  // 피드백 / 이전·다음 버튼 상태 업데이트
  const feedback = document.getElementById('feedback');
  feedback.className = 'feedback hidden';
  document.getElementById('btn-next').style.display = 'none';

  // 이전 버튼: 첫 문제이거나 아직 답변 전이면 숨김
  const btnPrev = document.getElementById('btn-prev');
  btnPrev.style.display = s.current > 0 ? 'inline-flex' : 'none';
}

function generateChoices(correctItem) {
  // 오답 풀: 정답 제외
  const pool = STATE.words.filter(w => w.word !== correctItem.word);
  const distractors = shuffleArray(pool).slice(0, CHOICE_CNT - 1);
  const all = shuffleArray([correctItem, ...distractors]);
  return all;
}

function selectChoice(index) {
  const s = STATE.session;
  if (s.answered) return;
  s.answered = true;

  const selected = s.choices[index];
  const correct  = s.queue[s.current];
  const isCorrect = selected.meaning === correct.meaning;

  // 버튼 상태
  document.querySelectorAll('.choice-btn').forEach((btn, i) => {
    btn.disabled = true;
    if (s.choices[i].meaning === correct.meaning) {
      btn.classList.add('correct');
    } else if (i === index && !isCorrect) {
      btn.classList.add('wrong');
    }
  });

  // 피드백
  const feedback = document.getElementById('feedback');
  const fbIcon   = document.getElementById('feedback-icon');
  const fbText   = document.getElementById('feedback-text');

  if (isCorrect) {
    s.score++;
    document.getElementById('live-score').textContent = s.score;
    feedback.className = 'feedback correct';
    fbIcon.textContent = '🎉';
    fbText.textContent = `정답입니다!  "${correct.word}" = ${correct.meaning}`;
    document.getElementById('card-word').parentElement.classList.add('bounce-in');
  } else {
    feedback.className = 'feedback wrong';
    fbIcon.textContent = '😢';
    fbText.textContent = `틀렸습니다. 정답은: ${correct.meaning}`;
    s.wrongWords.push(correct);
    document.querySelector('.flashcard').classList.add('shake');
    setTimeout(() => document.querySelector('.flashcard').classList.remove('shake'), 400);
  }

  // 현재 문제 풀이 상태를 히스토리에 저장 (이전 버튼 복원용)
  // history[s.current] 에 덮어쓰기 (재방문 시 갱신)
  s.history[s.current] = {
    choices:      [...s.choices],
    answeredIdx:  index,
    isCorrect,
    scoreBefore:  isCorrect ? s.score - 1 : s.score,  // 이 문제 답하기 직전 점수
  };

  // 이전 버튼 표시 (항상)
  document.getElementById('btn-prev').style.display = 'inline-flex';

  // 다음 버튼
  const btnNext = document.getElementById('btn-next');
  const isLast  = s.current === s.queue.length - 1;
  btnNext.innerHTML = isLast
    ? '결과 보기 <i class="fas fa-flag-checkered"></i>'
    : '다음 <i class="fas fa-arrow-right"></i>';
  btnNext.style.display = 'inline-flex';
}

function nextQuestion() {
  const s = STATE.session;
  s.current++;
  if (s.current >= s.queue.length) {
    endStudy();
  } else {
    renderQuestion();
  }
}

// ─── 이전 문제로 돌아가기 ────────────────────────
function prevQuestion() {
  const s = STATE.session;
  if (s.current <= 0) return;

  // 이 문제에서 바뀐 점수·오답 목록을 되돌린다
  const snap = s.history[s.current];
  if (snap) {
    // 현재 문제가 이미 답변된 상태라면 효과 취소
    if (snap.isCorrect) {
      s.score--;  // 정답이었으면 점수 차감
    } else {
      // 오답이었으면 wrongWords 에서 제거
      const idx = s.wrongWords.findIndex(w => w.word === s.queue[s.current].word);
      if (idx !== -1) s.wrongWords.splice(idx, 1);
    }
    // 히스토리 슬롯 초기화 (재답변 가능)
    s.history[s.current] = null;
  }

  s.current--;
  restoreQuestion();
}

// 이전 문제 상태 복원
function restoreQuestion() {
  const s    = STATE.session;
  const item = s.queue[s.current];
  const snap = s.history[s.current] || null;

  // 진행 바
  const progress = ((s.current + 1) / s.queue.length) * 100;
  document.getElementById('progress-bar').style.width = progress + '%';
  document.getElementById('progress-count').textContent = `${s.current + 1} / ${s.queue.length}`;
  document.getElementById('live-score').textContent = s.score;

  // 단어 카드 (애니메이션 없이)
  document.getElementById('card-word').textContent = item.word;

  // 버튼/피드백 초기화
  const feedback = document.getElementById('feedback');
  feedback.className = 'feedback hidden';
  document.getElementById('btn-next').style.display = 'none';
  document.getElementById('btn-prev').style.display = s.current > 0 ? 'inline-flex' : 'none';

  if (snap) {
    // ── 이미 풀었던 문제: 선택 결과 복원 ──
    s.choices  = snap.choices;
    s.answered = true;

    snap.choices.forEach((c, i) => {
      const btn = document.getElementById('choice-' + i);
      btn.textContent = `${i + 1}. ${c.meaning}`;
      btn.className = 'choice-btn';
      btn.disabled  = true;
      if (c.meaning === item.meaning) {
        btn.classList.add('correct');
      } else if (i === snap.answeredIdx && !snap.isCorrect) {
        btn.classList.add('wrong');
      }
    });

    // 피드백 복원
    const fbIcon = document.getElementById('feedback-icon');
    const fbText = document.getElementById('feedback-text');
    if (snap.isCorrect) {
      feedback.className = 'feedback correct';
      fbIcon.textContent = '🎉';
      fbText.textContent = `정답입니다!  "${item.word}" = ${item.meaning}`;
    } else {
      feedback.className = 'feedback wrong';
      fbIcon.textContent = '😢';
      fbText.textContent = `틀렸습니다. 정답은: ${item.meaning}`;
    }

    // 다음 버튼 복원
    const btnNext = document.getElementById('btn-next');
    const isLast  = s.current === s.queue.length - 1;
    btnNext.innerHTML = isLast
      ? '결과 보기 <i class="fas fa-flag-checkered"></i>'
      : '다음 <i class="fas fa-arrow-right"></i>';
    btnNext.style.display = 'inline-flex';

  } else {
    // ── 아직 안 푼 문제: 새 보기 생성 ──
    const choices = generateChoices(item);
    s.choices  = choices;
    s.answered = false;

    choices.forEach((c, i) => {
      const btn = document.getElementById('choice-' + i);
      btn.textContent = `${i + 1}. ${c.meaning}`;
      btn.className   = 'choice-btn';
      btn.disabled    = false;
    });
  }
}

// ─── 학습 종료 / 결과 ─────────────────────────
function endStudy() {
  const s = STATE.session;
  const total = s.queue.length;
  const score = s.score;

  // 점수 저장
  saveScore(score, total);

  // 결과 화면
  showScreen('result');

  document.getElementById('result-score').textContent = score;
  document.getElementById('result-icon').textContent = gradeEmoji(score, total);

  const gradeEl = document.getElementById('result-grade');
  const { label, color } = gradeInfo(score, total);
  gradeEl.textContent  = label;
  gradeEl.style.color  = color;

  document.getElementById('result-summary').textContent =
    `총 ${total}문제 중 ${score}개 맞혔습니다. 정답률 ${Math.round(score / total * 100)}%`;

  // 틀린 단어
  const wrongSection = document.getElementById('wrong-words-section');
  const wrongList    = document.getElementById('wrong-list');
  if (s.wrongWords.length === 0) {
    wrongSection.style.display = 'none';
  } else {
    wrongSection.style.display = 'block';
    wrongList.innerHTML = s.wrongWords.map(w => `
      <div class="wrong-item">
        <span class="wrong-word">${escHtml(w.word)}</span>
        <span class="wrong-meaning">${escHtml(w.meaning)}</span>
      </div>
    `).join('');
  }

  // 결과 카드 애니메이션
  document.querySelector('.result-card').classList.add('bounce-in');
  setTimeout(() => document.querySelector('.result-card').classList.remove('bounce-in'), 500);
}

// ─── 점수 저장 / 불러오기 ─────────────────────
function loadScores() {
  try {
    return JSON.parse(localStorage.getItem(LS_SCORES) || '[]');
  } catch { return []; }
}

function saveScore(score, total) {
  const scores = loadScores();
  scores.push({
    id: Date.now(),
    score,
    total,
    date: new Date().toISOString(),
  });
  localStorage.setItem(LS_SCORES, JSON.stringify(scores));
}

function clearScores() {
  if (!confirm('모든 점수 기록을 삭제할까요?')) return;
  localStorage.removeItem(LS_SCORES);
  renderScoresPage();
  showToast('🗑️ 기록이 초기화되었습니다.');
}

// ─── 점수 페이지 렌더 ─────────────────────────
function renderScoresPage() {
  const scores = loadScores();

  // 통계
  const total   = scores.length;
  const avg     = total ? Math.round(scores.reduce((a, s) => a + s.score, 0) / total * 10) / 10 : 0;
  const best    = total ? Math.max(...scores.map(s => s.score)) : 0;
  const streak  = calcPerfectStreak(scores);

  document.getElementById('stat-total-sessions').textContent = total;
  document.getElementById('stat-avg-score').textContent      = avg;
  document.getElementById('stat-best-score').textContent     = best;
  document.getElementById('stat-streak').textContent         = streak;

  // 점수 목록
  const listEl = document.getElementById('score-list');
  if (scores.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-inbox"></i>
        <p>아직 학습 기록이 없습니다.</p>
      </div>`;
  } else {
    // 최신순
    const reversed = [...scores].reverse();
    listEl.innerHTML = reversed.map((s, i) => {
      const { label } = gradeInfo(s.score, s.total);
      const badgeClass = gradeBadgeClass(s.score, s.total);
      const dateStr = formatDate(new Date(s.date));
      return `
        <div class="score-item">
          <div class="score-num">${total - i}</div>
          <div class="score-info">
            <div class="score-date"><i class="fas fa-calendar"></i> ${dateStr}</div>
            <div class="score-words">총 ${s.total}문제</div>
          </div>
          <div class="score-pts">${s.score}<small style="font-size:.9rem;color:var(--text-secondary)">/${s.total}</small></div>
          <span class="score-badge ${badgeClass}">${label}</span>
        </div>`;
    }).join('');
  }

  // 차트
  renderChart(scores);
}

function calcPerfectStreak(scores) {
  let streak = 0;
  for (let i = scores.length - 1; i >= 0; i--) {
    if (scores[i].score === scores[i].total) streak++;
    else break;
  }
  return streak;
}

// ─── 차트 ─────────────────────────────────────
function renderChart(scores) {
  const ctx = document.getElementById('score-chart').getContext('2d');

  if (scoreChart) {
    scoreChart.destroy();
    scoreChart = null;
  }

  if (scores.length === 0) return;

  const recent = scores.slice(-20);
  const labels = recent.map((s, i) => `${i + 1}회차`);
  const data   = recent.map(s => s.score);
  const pct    = recent.map(s => Math.round(s.score / s.total * 100));

  scoreChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: '점수',
          data,
          backgroundColor: data.map(d => d >= 9 ? 'rgba(34,197,94,.75)' : d >= 7 ? 'rgba(99,102,241,.75)' : d >= 5 ? 'rgba(245,158,11,.75)' : 'rgba(239,68,68,.75)'),
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 10,
          ticks: { stepSize: 1, font: { size: 11 } },
          grid: { color: 'rgba(0,0,0,.05)' },
        },
        x: {
          ticks: { font: { size: 11 } },
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.parsed.y}점 (${pct[ctx.dataIndex]}%)`,
          },
        },
      },
    },
  });
}

// ─── 단어 테이블 렌더 ─────────────────────────
function renderWordTable() {
  const tbody = document.getElementById('word-table-body');
  if (STATE.words.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-row"><i class="fas fa-inbox"></i> 단어가 없습니다. 파일을 불러오거나 직접 추가하세요.</td></tr>`;
    return;
  }
  tbody.innerHTML = STATE.words.map((w, i) => `
    <tr>
      <td style="color:var(--text-muted);font-size:.85rem">${i + 1}</td>
      <td style="font-weight:600">${escHtml(w.word)}</td>
      <td>${escHtml(w.meaning)}</td>
      <td><button class="delete-btn" onclick="deleteWord(${i})"><i class="fas fa-trash"></i></button></td>
    </tr>
  `).join('');
}

function updateWordStats() {
  document.getElementById('total-words-count').textContent = STATE.words.length;
  const badge = document.getElementById('word-count-badge');
  if (badge) badge.textContent = STATE.words.length + '개';

  const btn = document.getElementById('btn-start');
  if (btn) {
    btn.disabled = STATE.words.length < CHOICE_CNT;
    btn.title    = STATE.words.length < CHOICE_CNT ? `최소 ${CHOICE_CNT}개의 단어가 필요합니다` : '';
  }
}

// ─── localStorage 단어 저장 / 불러오기 ──────────
function saveWordsToStorage() {
  localStorage.setItem(LS_WORDS, JSON.stringify(STATE.words));
}

function loadWordsFromStorage() {
  try {
    const raw = localStorage.getItem(LS_WORDS);
    if (raw) STATE.words = JSON.parse(raw);
  } catch { STATE.words = []; }
}

// ─── 유틸: 셔플 ──────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── 유틸: 등급 ──────────────────────────────
function gradeInfo(score, total) {
  const pct = score / total * 100;
  if (pct === 100) return { label: 'S 만점!',      color: '#a16207' };
  if (pct >= 80)   return { label: 'A 훌륭해요!',   color: '#15803d' };
  if (pct >= 60)   return { label: 'B 잘했어요!',   color: 'var(--primary)' };
  if (pct >= 40)   return { label: 'C 조금 더 노력을!', color: '#7c3aed' };
  return                   { label: 'D 다시 도전!', color: 'var(--danger)' };
}

function gradeEmoji(score, total) {
  const pct = score / total * 100;
  if (pct === 100) return '🏆';
  if (pct >= 80)   return '🎉';
  if (pct >= 60)   return '😊';
  if (pct >= 40)   return '😅';
  return '😓';
}

function gradeBadgeClass(score, total) {
  const pct = score / total * 100;
  if (pct === 100) return 'badge-s';
  if (pct >= 80)   return 'badge-a';
  if (pct >= 60)   return 'badge-b';
  if (pct >= 40)   return 'badge-c';
  return 'badge-d';
}

// ─── 유틸: HTML 이스케이프 ────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── 유틸: 날짜 포맷 ──────────────────────────
function formatDate(d) {
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${yy}.${mm}.${dd} ${hh}:${mi}`;
}

// ─── 유틸: 토스트 알림 ───────────────────────
function showToast(msg, type = 'success') {
  // 기존 토스트 제거
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    background: type === 'warn' ? '#92400e' : '#1e293b',
    color: '#fff',
    padding: '12px 24px',
    borderRadius: '30px',
    boxShadow: '0 6px 24px rgba(0,0,0,.2)',
    fontSize: '.9rem',
    fontWeight: '600',
    zIndex: '9999',
    opacity: '0',
    transition: 'all .3s ease',
    whiteSpace: 'nowrap',
    maxWidth: '90vw',
    textAlign: 'center',
  });
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

// ─── 모바일 스크롤 버튼 ──────────────────────
function smoothScrollBy(px) {
  window.scrollBy({ top: px, behavior: 'smooth' });
}

// ─── 키보드 단축키 ────────────────────────────
document.addEventListener('keydown', e => {
  const quizActive = document.getElementById('screen-quiz').classList.contains('active');
  if (!quizActive) return;

  const key = e.key;
  if (['1','2','3','4'].includes(key)) {
    selectChoice(Number(key) - 1);
  }
  if (key === 'Enter' || key === ' ') {
    const btn = document.getElementById('btn-next');
    if (btn.style.display !== 'none') nextQuestion();
  }
  if (key === 'ArrowLeft' || key === 'Backspace') {
    const btnPrev = document.getElementById('btn-prev');
    if (btnPrev.style.display !== 'none') prevQuestion();
  }
});
