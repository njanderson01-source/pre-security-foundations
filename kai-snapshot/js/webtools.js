/* === Web Tools Interactives === */
(function() {
  'use strict';

  window.renderDNSLookup = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin:1rem 0">
        <label>Domain</label>
        <input type="text" id="dns-domain-${mountId}" placeholder="example.com" value="example.com">
        <label style="margin-top:0.75rem">Record Type</label>
        <select id="dns-type-${mountId}">
          <option value="A">A</option>
          <option value="AAAA">AAAA</option>
          <option value="MX">MX</option>
          <option value="TXT">TXT</option>
          <option value="NS">NS</option>
        </select>
        <button class="btn" style="margin-top:0.75rem" id="dns-btn-${mountId}">Query (DoH)</button>
        <pre id="dns-res-${mountId}" style="margin-top:0.75rem;display:none"></pre>
      </div>
    `;
    document.getElementById(`dns-btn-${mountId}`).addEventListener('click', async () => {
      const domain = document.getElementById(`dns-domain-${mountId}`).value.trim();
      const type = document.getElementById(`dns-type-${mountId}`).value;
      const resEl = document.getElementById(`dns-res-${mountId}`);
      resEl.style.display = 'block';
      resEl.textContent = 'Querying...';
      try {
        const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`;
        const r = await fetch(url, { headers: { Accept: 'application/dns-json' } });
        const data = await r.json();
        const answers = (data.Answer || []).map(a => `${a.type === 1 ? 'A' : a.type === 28 ? 'AAAA' : a.type === 15 ? 'MX' : a.type === 16 ? 'TXT' : a.type}: ${a.data}`).join('\n');
        resEl.textContent = answers || 'No records found.';
      } catch (e) {
        resEl.textContent = 'Error: ' + e.message + '\n\nNote: DNS-over-HTTPS may be blocked by some networks. This is a real, read-only query.';
      }
    });
  };

  window.renderHTTPBuilder = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin:1rem 0">
        <label>Method</label>
        <select id="http-method-${mountId}">
          <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
        </select>
        <label style="margin-top:0.75rem">Path</label>
        <input type="text" id="http-path-${mountId}" value="/index.html">
        <label style="margin-top:0.75rem">Host</label>
        <input type="text" id="http-host-${mountId}" value="example.com">
        <label style="margin-top:0.75rem">Extra Header (optional)</label>
        <input type="text" id="http-header-${mountId}" placeholder="User-Agent: Mozilla/5.0">
        <button class="btn" style="margin-top:0.75rem" id="http-btn-${mountId}">Build Request</button>
        <pre id="http-res-${mountId}" style="margin-top:0.75rem;display:none"></pre>
      </div>
    `;
    document.getElementById(`http-btn-${mountId}`).addEventListener('click', () => {
      const method = document.getElementById(`http-method-${mountId}`).value;
      const path = document.getElementById(`http-path-${mountId}`).value;
      const host = document.getElementById(`http-host-${mountId}`).value;
      const header = document.getElementById(`http-header-${mountId}`).value.trim();
      let req = `${method} ${path} HTTP/1.1\nHost: ${host}`;
      if (header) req += `\n${header}`;
      req += `\n\n`;
      const resEl = document.getElementById(`http-res-${mountId}`);
      resEl.style.display = 'block';
      resEl.textContent = req;
    });
  };
})();
