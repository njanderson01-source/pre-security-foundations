/* === Networking Interactives === */
(function() {
  'use strict';

  window.renderOSIBuilder = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    const items = [
      { name: 'HTTP', layer: 7 }, { name: 'TCP', layer: 4 }, { name: 'IP', layer: 3 },
      { name: 'Ethernet', layer: 2 }, { name: 'SSL/TLS', layer: 6 }, { name: 'Wi-Fi signal', layer: 1 },
      { name: 'MAC address', layer: 2 }, { name: 'Port number', layer: 4 }, { name: 'Router', layer: 3 }
    ];
    let placed = {};
    mount.innerHTML = `
      <div style="margin-bottom:1rem;font-size:0.875rem;color:var(--text-secondary)">Drag each item to its correct OSI layer.</div>
      <div id="osi-pool-${mountId}" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;min-height:44px;padding:0.5rem;border:1px dashed var(--border-strong);border-radius:var(--radius)"></div>
      <div id="osi-layers-${mountId}" style="display:flex;flex-direction:column;gap:0.5rem"></div>
      <div id="osi-result-${mountId}" style="margin-top:1rem"></div>
    `;
    const pool = document.getElementById(`osi-pool-${mountId}`);
    const layers = document.getElementById(`osi-layers-${mountId}`);
    const result = document.getElementById(`osi-result-${mountId}`);

    const layerNames = ['Physical','Data Link','Network','Transport','Session','Presentation','Application'];
    for (let i = 1; i <= 7; i++) {
      let row = document.createElement('div');
      row.style.cssText = 'border:1px solid var(--border);border-radius:var(--radius);padding:0.5rem 0.75rem;min-height:44px;display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap';
      row.dataset.layer = i;
      row.innerHTML = `<span style="font-size:0.75rem;color:var(--text-muted);width:90px">Layer ${i}: ${layerNames[i-1]}</span><div class="osi-dropzone" style="flex:1;display:flex;gap:0.5rem;flex-wrap:wrap"></div>`;
      layers.appendChild(row);
    }

    function makeDraggable(el) {
      el.draggable = true;
      el.addEventListener('dragstart', (e) => { el.classList.add('dragging'); e.dataTransfer.setData('text/plain', el.dataset.name); });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
    }

    items.forEach(it => {
      let el = document.createElement('span');
      el.className = 'drag-item'; el.textContent = it.name; el.dataset.name = it.name; el.dataset.layer = it.layer;
      makeDraggable(el); pool.appendChild(el);
    });

    function allowDrop(e) { e.preventDefault(); e.currentTarget.classList.add('drop-target'); }
    function leaveDrop(e) { e.currentTarget.classList.remove('drop-target'); }
    function handleDrop(e) {
      e.preventDefault(); e.currentTarget.classList.remove('drop-target');
      let name = e.dataTransfer.getData('text/plain');
      let dragged = Array.from(document.querySelectorAll(`#${mountId} .drag-item`)).find(x => x.dataset.name === name);
      if (dragged) e.currentTarget.appendChild(dragged);
      checkAll();
    }

    function setupDropzone(dz) {
      dz.addEventListener('dragover', allowDrop);
      dz.addEventListener('dragleave', leaveDrop);
      dz.addEventListener('drop', handleDrop);
    }
    setupDropzone(pool);
    mount.querySelectorAll('.osi-dropzone').forEach(setupDropzone);

    function checkAll() {
      let allCorrect = true;
      mount.querySelectorAll('.osi-dropzone').forEach(dz => {
        let layer = parseInt(dz.closest('[data-layer]').dataset.layer);
        dz.querySelectorAll('.drag-item').forEach(el => {
          if (parseInt(el.dataset.layer) !== layer) allCorrect = false;
        });
      });
      let remaining = pool.querySelectorAll('.drag-item').length;
      if (remaining === 0 && allCorrect) {
        result.innerHTML = '<div class="answer-feedback correct">All items placed correctly!</div>';
      } else if (remaining === 0) {
        result.innerHTML = '<div class="answer-feedback wrong">Some items are in the wrong layer. Try again.</div>';
      } else {
        result.innerHTML = '';
      }
    }
  };

  window.renderSubnetCalc = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin-bottom:1rem">
        <label>IP Address</label>
        <input type="text" id="sc-ip-${mountId}" placeholder="192.168.1.10" value="192.168.1.10">
        <label style="margin-top:0.75rem">CIDR Prefix</label>
        <input type="number" id="sc-cidr-${mountId}" placeholder="24" value="24" min="0" max="32">
        <button class="btn" style="margin-top:0.75rem" onclick="window.calculateSubnet('${mountId}')">Calculate</button>
      </div>
      <div id="sc-result-${mountId}"></div>
    `;
    window.calculateSubnet = function(id) {
      const ip = document.getElementById(`sc-ip-${id}`).value.trim();
      const cidr = parseInt(document.getElementById(`sc-cidr-${id}`).value);
      const res = document.getElementById(`sc-result-${id}`);
      const parts = ip.split('.').map(Number);
      if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255) || isNaN(cidr) || cidr < 0 || cidr > 32) {
        res.innerHTML = '<div class="answer-feedback wrong">Invalid IP or CIDR.</div>'; return;
      }
      const mask = ~(0xFFFFFFFF >>> cidr) >>> 0;
      const ipInt = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
      const netInt = (ipInt & mask) >>> 0;
      const bcInt = (netInt | (~mask >>> 0)) >>> 0;
      const toIp = n => [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.');
      const hosts = Math.max(0, Math.pow(2, 32-cidr) - 2);
      res.innerHTML = `
        <div class="card">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
            <div><div class="text-muted" style="font-size:0.75rem">Network Address</div><div class="mono">${toIp(netInt)}/${cidr}</div></div>
            <div><div class="text-muted" style="font-size:0.75rem">Subnet Mask</div><div class="mono">${toIp(mask)}</div></div>
            <div><div class="text-muted" style="font-size:0.75rem">Broadcast</div><div class="mono">${toIp(bcInt)}</div></div>
            <div><div class="text-muted" style="font-size:0.75rem">Usable Hosts</div><div class="mono">${hosts}</div></div>
            <div><div class="text-muted" style="font-size:0.75rem">First Host</div><div class="mono">${toIp(netInt+1)}</div></div>
            <div><div class="text-muted" style="font-size:0.75rem">Last Host</div><div class="mono">${toIp(bcInt-1)}</div></div>
          </div>
        </div>
      `;
    };
  };
})();
