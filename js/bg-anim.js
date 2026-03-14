/* =============================================
   bg-anim.js — 귀여운 동물 배경 Canvas 애니메이션
   ============================================= */

(function () {
  'use strict';

  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  /* ── 캔버스 크기 동기화 ── */
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── Canvas 기본 스타일 ── */
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0', left: '0',
    width: '100%', height: '100%',
    zIndex: '0',
    pointerEvents: 'none',
  });

  /* ── 동물 종류 정의 ──
     각 동물은 draw(ctx, x, y, size, phase) 함수를 가짐
     phase: 0~2π 애니메이션 위상 (귀·꼬리 흔들기용)
  ── */

  // 공통 helper
  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  /* 고양이 🐱 */
  function drawCat(ctx, x, y, s, phase) {
    const earWag = Math.sin(phase) * 0.08;
    ctx.save();
    ctx.translate(x, y);

    // 몸통
    ellipse(ctx, 0, s * 0.6, s * 0.55, s * 0.42, '#ffd6a5');
    // 머리
    circle(ctx, 0, 0, s * 0.48, '#ffd6a5', null);
    // 귀 (좌)
    ctx.save();
    ctx.rotate(-0.3 + earWag);
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.32);
    ctx.lineTo(-s * 0.55, -s * 0.72);
    ctx.lineTo(-s * 0.12, -s * 0.52);
    ctx.closePath();
    ctx.fillStyle = '#ffd6a5'; ctx.fill();
    // 귀 안쪽
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.33);
    ctx.lineTo(-s * 0.5,  -s * 0.66);
    ctx.lineTo(-s * 0.17, -s * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#ffb3c6'; ctx.fill();
    ctx.restore();
    // 귀 (우)
    ctx.save();
    ctx.rotate(0.3 - earWag);
    ctx.beginPath();
    ctx.moveTo(s * 0.35, -s * 0.32);
    ctx.lineTo(s * 0.55, -s * 0.72);
    ctx.lineTo(s * 0.12, -s * 0.52);
    ctx.closePath();
    ctx.fillStyle = '#ffd6a5'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.35, -s * 0.33);
    ctx.lineTo(s * 0.5,  -s * 0.66);
    ctx.lineTo(s * 0.17, -s * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#ffb3c6'; ctx.fill();
    ctx.restore();
    // 눈
    circle(ctx, -s * 0.17, -s * 0.08, s * 0.1, '#5c3a1e', null);
    circle(ctx,  s * 0.17, -s * 0.08, s * 0.1, '#5c3a1e', null);
    circle(ctx, -s * 0.13, -s * 0.11, s * 0.04, '#fff', null);
    circle(ctx,  s * 0.13, -s * 0.11, s * 0.04, '#fff', null);
    // 코
    ctx.beginPath();
    ctx.moveTo(0, s * 0.07);
    ctx.lineTo(-s * 0.07, s * 0.0);
    ctx.lineTo(s * 0.07, s * 0.0);
    ctx.closePath();
    ctx.fillStyle = '#ffb3c6'; ctx.fill();
    // 수염
    ctx.strokeStyle = '#aaa'; ctx.lineWidth = s * 0.025;
    ctx.beginPath(); ctx.moveTo(-s * 0.08, s * 0.08); ctx.lineTo(-s * 0.48, s * 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.08, s * 0.12); ctx.lineTo(-s * 0.48, s * 0.16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( s * 0.08, s * 0.08); ctx.lineTo( s * 0.48, s * 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( s * 0.08, s * 0.12); ctx.lineTo( s * 0.48, s * 0.16); ctx.stroke();
    // 꼬리
    ctx.strokeStyle = '#ffd6a5'; ctx.lineWidth = s * 0.12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.7);
    ctx.quadraticCurveTo(s * 1.1 + Math.sin(phase) * s * 0.15, s * 0.4, s * 0.9, s * 0.1);
    ctx.stroke();

    ctx.restore();
  }

  /* 토끼 🐰 */
  function drawRabbit(ctx, x, y, s, phase) {
    const earBob = Math.sin(phase * 1.5) * s * 0.04;
    ctx.save();
    ctx.translate(x, y);

    // 몸통
    ellipse(ctx, 0, s * 0.65, s * 0.5, s * 0.45, '#f8f8f8');
    // 머리
    circle(ctx, 0, 0, s * 0.44, '#f8f8f8', null);
    // 귀 (좌)
    ellipse(ctx, -s * 0.22, -s * 0.85 + earBob, s * 0.11, s * 0.38, '#f8f8f8');
    ellipse(ctx, -s * 0.22, -s * 0.85 + earBob, s * 0.06, s * 0.28, '#ffb3c6');
    // 귀 (우)
    ellipse(ctx,  s * 0.22, -s * 0.85 + earBob, s * 0.11, s * 0.38, '#f8f8f8');
    ellipse(ctx,  s * 0.22, -s * 0.85 + earBob, s * 0.06, s * 0.28, '#ffb3c6');
    // 눈
    circle(ctx, -s * 0.15, -s * 0.1, s * 0.09, '#f48fb1', null);
    circle(ctx,  s * 0.15, -s * 0.1, s * 0.09, '#f48fb1', null);
    circle(ctx, -s * 0.12, -s * 0.13, s * 0.035, '#fff', null);
    circle(ctx,  s * 0.12, -s * 0.13, s * 0.035, '#fff', null);
    // 코
    circle(ctx, 0, s * 0.06, s * 0.06, '#ffb3c6', null);
    // 볼
    ctx.globalAlpha = 0.35;
    circle(ctx, -s * 0.28, s * 0.07, s * 0.12, '#ffb3c6', null);
    circle(ctx,  s * 0.28, s * 0.07, s * 0.12, '#ffb3c6', null);
    ctx.globalAlpha = 1;
    // 꼬리 (뽀글뽀글)
    circle(ctx, -s * 0.44, s * 0.7, s * 0.14, '#f0f0f0', null);

    ctx.restore();
  }

  /* 강아지 🐶 */
  function drawDog(ctx, x, y, s, phase) {
    const tailWag = Math.sin(phase * 2) * 0.35;
    ctx.save();
    ctx.translate(x, y);

    // 꼬리 먼저 (뒤에 그려지도록)
    ctx.save();
    ctx.translate(s * 0.48, s * 0.45);
    ctx.rotate(tailWag);
    ctx.strokeStyle = '#d4a96a'; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.3, s * 0.5, -s * 0.5);
    ctx.stroke();
    ctx.restore();

    // 몸통
    ellipse(ctx, 0, s * 0.62, s * 0.52, s * 0.43, '#e8c490');
    // 머리
    circle(ctx, 0, 0, s * 0.46, '#e8c490', null);
    // 귀 (처진 귀)
    ctx.beginPath();
    ctx.ellipse(-s * 0.42, s * 0.12, s * 0.16, s * 0.32, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a96a'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse( s * 0.42, s * 0.12, s * 0.16, s * 0.32, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a96a'; ctx.fill();
    // 머리 재드로우 (귀 위에)
    circle(ctx, 0, 0, s * 0.42, '#e8c490', null);
    // 눈
    circle(ctx, -s * 0.16, -s * 0.1, s * 0.09, '#4a3728', null);
    circle(ctx,  s * 0.16, -s * 0.1, s * 0.09, '#4a3728', null);
    circle(ctx, -s * 0.12, -s * 0.14, s * 0.035, '#fff', null);
    circle(ctx,  s * 0.12, -s * 0.14, s * 0.035, '#fff', null);
    // 코
    ellipse(ctx, 0, s * 0.06, s * 0.1, s * 0.07, '#4a3728');
    circle(ctx, -s * 0.04, s * 0.04, s * 0.025, '#fff', null);
    // 볼
    ctx.globalAlpha = 0.3;
    circle(ctx, -s * 0.3, s * 0.1, s * 0.12, '#ff9999', null);
    circle(ctx,  s * 0.3, s * 0.1, s * 0.12, '#ff9999', null);
    ctx.globalAlpha = 1;
    // 혀
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.09, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff8fa3'; ctx.fill();

    ctx.restore();
  }

  /* 곰 🐻 */
  function drawBear(ctx, x, y, s, phase) {
    const headBob = Math.sin(phase * 0.7) * s * 0.03;
    ctx.save();
    ctx.translate(x, y + headBob);

    // 몸통
    ellipse(ctx, 0, s * 0.65, s * 0.53, s * 0.45, '#c8a882');
    // 귀
    circle(ctx, -s * 0.38, -s * 0.38, s * 0.18, '#c8a882', null);
    circle(ctx,  s * 0.38, -s * 0.38, s * 0.18, '#c8a882', null);
    circle(ctx, -s * 0.38, -s * 0.38, s * 0.1,  '#a08060', null);
    circle(ctx,  s * 0.38, -s * 0.38, s * 0.1,  '#a08060', null);
    // 머리
    circle(ctx, 0, 0, s * 0.46, '#c8a882', null);
    // 코 패치
    ellipse(ctx, 0, s * 0.1, s * 0.22, s * 0.17, '#b09070');
    // 눈
    circle(ctx, -s * 0.17, -s * 0.12, s * 0.08, '#3a2a1a', null);
    circle(ctx,  s * 0.17, -s * 0.12, s * 0.08, '#3a2a1a', null);
    circle(ctx, -s * 0.13, -s * 0.16, s * 0.03, '#fff', null);
    circle(ctx,  s * 0.13, -s * 0.16, s * 0.03, '#fff', null);
    // 코
    ellipse(ctx, 0, s * 0.06, s * 0.09, s * 0.065, '#3a2a1a');
    // 볼
    ctx.globalAlpha = 0.3;
    circle(ctx, -s * 0.3, s * 0.08, s * 0.12, '#ffaa88', null);
    circle(ctx,  s * 0.3, s * 0.08, s * 0.12, '#ffaa88', null);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  /* 오리 🐥 */
  function drawChick(ctx, x, y, s, phase) {
    const wingFlap = Math.sin(phase * 2) * 0.25;
    ctx.save();
    ctx.translate(x, y);

    // 몸통
    circle(ctx, 0, s * 0.52, s * 0.46, '#ffe066', null);
    // 날개 (좌)
    ctx.save();
    ctx.translate(-s * 0.42, s * 0.5);
    ctx.rotate(-0.3 - wingFlap);
    ellipse(ctx, 0, 0, s * 0.14, s * 0.3, '#ffd000');
    ctx.restore();
    // 날개 (우)
    ctx.save();
    ctx.translate(s * 0.42, s * 0.5);
    ctx.rotate(0.3 + wingFlap);
    ellipse(ctx, 0, 0, s * 0.14, s * 0.3, '#ffd000');
    ctx.restore();
    // 머리
    circle(ctx, 0, 0, s * 0.38, '#ffe066', null);
    // 볼
    ctx.globalAlpha = 0.4;
    circle(ctx, -s * 0.22, s * 0.06, s * 0.1, '#ff9999', null);
    circle(ctx,  s * 0.22, s * 0.06, s * 0.1, '#ff9999', null);
    ctx.globalAlpha = 1;
    // 눈
    circle(ctx, -s * 0.13, -s * 0.1, s * 0.08, '#3a2a1a', null);
    circle(ctx,  s * 0.13, -s * 0.1, s * 0.08, '#3a2a1a', null);
    circle(ctx, -s * 0.1,  -s * 0.13, s * 0.03, '#fff', null);
    circle(ctx,  s * 0.1,  -s * 0.13, s * 0.03, '#fff', null);
    // 부리
    ctx.beginPath();
    ctx.moveTo(-s * 0.07, s * 0.04);
    ctx.lineTo( s * 0.07, s * 0.04);
    ctx.lineTo( 0,        s * 0.15);
    ctx.closePath();
    ctx.fillStyle = '#ff9900'; ctx.fill();
    // 머리 볏
    circle(ctx, 0, -s * 0.35, s * 0.09, '#ff6644', null);
    circle(ctx, -s * 0.09, -s * 0.3, s * 0.07, '#ff6644', null);
    circle(ctx,  s * 0.09, -s * 0.3, s * 0.07, '#ff6644', null);

    ctx.restore();
  }

  /* 별 ⭐ (보조 장식) */
  function drawStar(ctx, x, y, s, phase) {
    const spin = phase * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const r = i === 0 ? s * 0.5 : s * 0.22;
      if (i === 0) ctx.moveTo(Math.cos(-Math.PI / 2) * s * 0.5, Math.sin(-Math.PI / 2) * s * 0.5);
      const outer = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const inner = outer + (2 * Math.PI) / 10;
      ctx.lineTo(Math.cos(outer) * s * 0.5, Math.sin(outer) * s * 0.5);
      ctx.lineTo(Math.cos(inner) * s * 0.22, Math.sin(inner) * s * 0.22);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(255, 220, 50, 0.55)`;
    ctx.fill();
    ctx.restore();
  }

  /* 하트 ♥ (보조 장식) */
  function drawHeart(ctx, x, y, s, phase) {
    const pulse = 1 + Math.sin(phase * 1.5) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.2);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.3, -s * 1.0, s * 0.1, 0, s * 0.7);
    ctx.bezierCurveTo( s * 1.0, s * 0.1,  s * 0.6, -s * 0.3, 0, s * 0.2);
    ctx.fillStyle = 'rgba(255, 100, 140, 0.45)';
    ctx.fill();
    ctx.restore();
  }

  /* ── 파티클 정의 ── */
  const DRAWERS = [drawCat, drawRabbit, drawDog, drawBear, drawChick, drawStar, drawHeart];

  class Animal {
    constructor() {
      this.reset(true);
    }
    reset(initial = false) {
      this.x     = Math.random() * canvas.width;
      this.y     = initial ? Math.random() * canvas.height : canvas.height + 80;
      this.size  = 22 + Math.random() * 26;          // 22 ~ 48px
      this.vx    = (Math.random() - 0.5) * 0.45;     // 좌우 유랑
      this.vy    = -(0.28 + Math.random() * 0.38);   // 위로 올라가는 속도
      this.phase = Math.random() * Math.PI * 2;       // 애니메이션 위상
      this.phaseSpeed = 0.018 + Math.random() * 0.025;
      this.alpha = 0.12 + Math.random() * 0.18;       // 반투명 (0.12 ~ 0.30)
      this.draw  = DRAWERS[Math.floor(Math.random() * DRAWERS.length)];
      this.wobble = (Math.random() - 0.5) * 0.008;   // 좌우 흔들림 가속도
    }
    update() {
      this.vx   += this.wobble;
      if (Math.abs(this.vx) > 0.7) this.wobble *= -1;  // 방향 반전
      this.x    += this.vx;
      this.y    += this.vy;
      this.phase += this.phaseSpeed;
      // 화면 벗어나면 아래에서 다시 시작
      if (this.y < -100) this.reset();
      // 양옆 벽 반사
      if (this.x < -60) this.x = canvas.width + 60;
      if (this.x > canvas.width + 60) this.x = -60;
    }
    render(ctx) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      this.draw(ctx, this.x, this.y, this.size, this.phase);
      ctx.restore();
    }
  }

  /* ── 파티클 풀 생성 ── */
  const COUNT = 28;
  const animals = Array.from({ length: COUNT }, () => new Animal());

  /* ── 메인 루프 ── */
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    animals.forEach(a => { a.update(); a.render(ctx); });
    requestAnimationFrame(loop);
  }
  loop();

})();
