/* === Computer Fundamentals Interactives === */
(function() {
  'use strict';

  window.renderComponentMatch = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    const pairs = [
      { item: 'CPU', desc: 'Executes instructions' },
      { item: 'RAM', desc: 'Temporary fast workspace' },
      { item: 'SSD', desc: 'Permanent flash storage' },
      { item: 'Motherboard', desc: 'Connects all components' },
      { item: 'PSU', desc: 'Supplies power' }
    ];
    let shuffled = [...pairs].sort(() => Math.random() - 0.5);
    mount.innerHTML = `
      <div style="margin-bottom:1rem;font-size:0.875rem;color:var(--text-secondary)">Match each component to its description.</div>
      <div id="cm-items-${mountId}" style="display:flex;flex-direction:column;gap:0.5rem;margin-bottom:1rem"></div>
      <div id="cm-targets-${mountId}" style="display:flex;flex-direction:column;gap:0.5rem"></div>
      <div id="cm-res-${mountId}" style="margin-top:1rem"></div>
    `;
    const itemsDiv = document.getElementById(`cm-items-${mountId}`);
    const targetsDiv = document.getElementById(`cm-targets-${mountId}`);
    const resDiv = document.getElementById(`cm-res-${mountId}`);

    shuffled.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'drag-item'; el.textContent = p.item; el.dataset.item = p.item;
      el.draggable = true;
      el.addEventListener('dragstart', e => { el.classList.add('dragging'); e.dataTransfer.setData('text/plain', p.item); });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
      itemsDiv.appendChild(el);
    });

    pairs.forEach(p => {
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid var(--border);border-radius:var(--radius);padding:0.5rem 0.75rem;min-height:44px;display:flex;align-items:center;gap:0.5rem';
      row.innerHTML = `<span style="color:var(--text-muted);font-size:0.75rem;width:140px">${p.desc}</span><div class="cm-dropzone" style="flex:1;min-height:36px;border:1px dashed var(--border-strong);border-radius:var(--radius);display:flex;align-items:center;padding:0 0.5rem" data-desc="${p.desc}" data-item="${p.item}"></div>`;
      targetsDiv.appendChild(row);
    });

    function allow(e) { e.preventDefault(); e.currentTarget.classList.add('drop-target'); }
    function leave(e) { e.currentTarget.classList.remove('drop-target'); }
    function drop(e) {
      e.preventDefault(); e.currentTarget.classList.remove('drop-target');
      const name = e.dataTransfer.getData('text/plain');
      const dragged = Array.from(document.querySelectorAll(`#${mountId} .drag-item`)).find(x => x.dataset.item === name);
      if (dragged) e.currentTarget.appendChild(dragged);
      check();
    }
    mount.querySelectorAll('.cm-dropzone').forEach(dz => { dz.addEventListener('dragover', allow); dz.addEventListener('dragleave', leave); dz.addEventListener('drop', drop); });

    function check() {
      let all = true;
      mount.querySelectorAll('.cm-dropzone').forEach(dz => {
        const child = dz.querySelector('.drag-item');
        if (!child || child.dataset.item !== dz.dataset.item) all = false;
      });
      if (all && itemsDiv.querySelectorAll('.drag-item').length === 0) {
        resDiv.innerHTML = '<div class="answer-feedback correct">All matched correctly!</div>';
      }
    }
  };

  window.renderClientServerSim = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin:1rem 0">
        <div style="display:flex;gap:1rem;align-items:flex-start;flex-wrap:wrap">
          <div style="flex:1;min-width:200px">
            <h4 style="margin-top:0">Client</h4>
            <button class="btn btn-sm" id="cs-req-${mountId}" style="margin-bottom:0.5rem">Send Request</button>
            <pre id="cs-client-${mountId}" style="font-size:0.75rem;min-height:120px">Waiting...</pre>
          </div>
          <div style="flex:1;min-width:200px">
            <h4 style="margin-top:0">Server</h4>
            <pre id="cs-server-${mountId}" style="font-size:0.75rem;min-height:120px">Listening on port 80...</pre>
          </div>
        </div>
      </div>
    `;
    document.getElementById(`cs-req-${mountId}`).addEventListener('click', () => {
      const client = document.getElementById(`cs-client-${mountId}`);
      const server = document.getElementById(`cs-server-${mountId}`);
      client.textContent = 'GET /index.html HTTP/1.1\nHost: example.com\n\n(Sending...)';
      setTimeout(() => {
        server.textContent = 'Received: GET /index.html HTTP/1.1\nProcessing...\n\nHTTP/1.1 200 OK\nContent-Type: text/html\n\n<html>Hello World</html>';
        setTimeout(() => {
          client.textContent += '\n\nReceived response:\nHTTP/1.1 200 OK\nContent-Type: text/html\n\n<html>Hello World</html>';
        }, 600);
      }, 800);
    });
  };
})();
