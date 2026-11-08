/* === Attacks & Defenses Interactives === */
(function() {
  'use strict';

  window.renderPasswordStrength = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin:1rem 0">
        <label>Type a password to analyze</label>
        <input type="text" id="pw-in-${mountId}" placeholder="password" autocomplete="off">
        <div id="pw-meter-${mountId}" style="margin-top:0.75rem;height:4px;background:var(--border);border-radius:2px;overflow:hidden"><div style="height:100%;width:0%;background:var(--error);transition:width 0.2s"></div></div>
        <p id="pw-label-${mountId}" style="margin-top:0.5rem;font-size:0.875rem"></p>
        <div style="margin-top:0.75rem;font-size:0.8125rem;color:var(--text-muted)">
          <div>Length bonus: +1 per char over 8</div>
          <div>Mix bonus: uppercase, numbers, symbols</div>
          <div>Penalty: dictionary words</div>
        </div>
      </div>
    `;
    const meter = mount.querySelector(`#pw-meter-${mountId} > div`);
    const label = document.getElementById(`pw-label-${mountId}`);
    const common = ['password','123456','qwerty','letmein','welcome','admin','monkey'];
    document.getElementById(`pw-in-${mountId}`).addEventListener('input', (e) => {
      const val = e.target.value;
      let score = 0;
      if (val.length > 8) score += (val.length - 8);
      if (/[A-Z]/.test(val)) score += 2;
      if (/[0-9]/.test(val)) score += 2;
      if (/[^A-Za-z0-9]/.test(val)) score += 3;
      if (common.includes(val.toLowerCase())) score = 0;
      const pct = Math.min(100, score * 6);
      meter.style.width = pct + '%';
      meter.style.background = pct < 40 ? 'var(--error)' : pct < 75 ? 'var(--warning)' : 'var(--success)';
      label.textContent = pct < 20 ? 'Very weak' : pct < 40 ? 'Weak' : pct < 60 ? 'Fair' : pct < 80 ? 'Good' : 'Strong';
      label.style.color = pct < 40 ? 'var(--error)' : pct < 75 ? 'var(--warning)' : 'var(--success)';
    });
  };

  window.renderPhishSpotter = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    const scenarios = [
      { text: 'Email from amazon.com: "Your order #12345 has shipped. Track it here."', phish: false },
      { text: 'Email from amaz0n-security.com: "Urgent: Verify your account now or it will be suspended."', phish: true, reason: 'Domain uses zero instead of o' },
      { text: 'Text message: "Your package is delayed. Click to reschedule delivery." from unknown number.', phish: true, reason: 'Unexpected link from unknown sender' }
    ];
    let idx = 0;
    function render() {
      const s = scenarios[idx];
      mount.innerHTML = `
        <div class="card" style="margin:1rem 0">
          <p style="font-weight:500">Scenario ${idx+1}/${scenarios.length}</p>
          <div style="border:1px solid var(--border);border-radius:var(--radius);padding:1rem;margin:0.75rem 0;background:var(--surface)">
            ${s.text}
          </div>
          <div class="btn-group">
            <button class="btn btn-sm" id="phish-legit-${mountId}">Legitimate</button>
            <button class="btn btn-sm btn-secondary" id="phish-phish-${mountId}">Phishing</button>
          </div>
          <div id="phish-res-${mountId}" style="margin-top:0.75rem"></div>
        </div>
      `;
      document.getElementById(`phish-legit-${mountId}`).addEventListener('click', () => check(false));
      document.getElementById(`phish-phish-${mountId}`).addEventListener('click', () => check(true));
    }
    function check(guess) {
      const s = scenarios[idx];
      const res = document.getElementById(`phish-res-${mountId}`);
      if (guess === s.phish) {
        res.innerHTML = `<div class="answer-feedback correct">Correct! ${s.reason || 'This appears legitimate.'}</div>`;
      } else {
        res.innerHTML = `<div class="answer-feedback wrong">Not quite. ${s.reason || 'Look closer at the sender and urgency.'}</div>`;
      }
      idx++;
      if (idx < scenarios.length) {
        setTimeout(render, 1500);
      }
    }
    render();
  };
})();
