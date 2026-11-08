/* === Pre-Security Foundations — App Engine === */
(function() {
  'use strict';

  const DB_NAME = 'PreSecurityDB';
  const DB_VERSION = 1;
  const STORE = 'state';

  let db = null;
  let state = {
    currentModule: null,
    currentRoom: null,
    currentTask: null,
    answers: {}, // key: questionId -> { attempts, correct, hintsUsed, revealed }
    mastery: {}, // key: conceptId -> 0-5
    reviewQueue: [],
    streak: 0,
    lastStudyDate: null,
    settings: { theme: 'dark', reducedMotion: false, notifications: false },
    diagnosticDone: false,
    completedTasks: new Set(),
    completedRooms: new Set(),
    completedModules: new Set()
  };

  // --- IndexedDB ---
  function openDB() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, DB_VERSION);
      r.onerror = () => rej(r.error);
      r.onsuccess = () => res(r.result);
      r.onupgradeneeded = (e) => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
      };
    });
  }

  async function loadState() {
    if (!db) db = await openDB();
    return new Promise((res) => {
      const tx = db.transaction(STORE, 'readonly');
      const store = tx.objectStore(STORE);
      const get = store.get('main');
      get.onsuccess = () => {
        if (get.result) {
          state = { ...state, ...get.result };
          state.completedTasks = new Set(state.completedTasks || []);
          state.completedRooms = new Set(state.completedRooms || []);
          state.completedModules = new Set(state.completedModules || []);
        }
        res();
      };
      get.onerror = () => res();
    });
  }

  async function saveState() {
    if (!db) db = await openDB();
    const payload = {
      ...state,
      completedTasks: Array.from(state.completedTasks),
      completedRooms: Array.from(state.completedRooms),
      completedModules: Array.from(state.completedModules)
    };
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const put = store.put(payload, 'main');
      put.onsuccess = () => res();
      put.onerror = () => rej(put.error);
    });
  }

  // --- Glossary ---
  const glossary = [];
  function buildGlossary() {
    const terms = new Map();
    CURRICULUM.modules.forEach(mod => {
      mod.rooms.forEach(room => {
        room.tasks.forEach(task => {
          const html = task.content || '';
          const re = /<strong>(.*?)<\/strong>\s*\((.*?)\)|<strong>(.*?)<\/strong>.*?—\s*(.*?)(?:<|$)/gi;
          let m;
          while ((m = re.exec(html)) !== null) {
            const term = (m[1] || m[3] || '').trim();
            const def = (m[2] || m[4] || '').trim().replace(/<[^>]+>/g, '');
            if (term && def && !terms.has(term.toLowerCase())) terms.set(term.toLowerCase(), { term, def, module: mod.title });
          }
          // Also pick up <code> definitions
          const codeRe = /<code>(.*?)<\/code>\s*—\s*(.*?)(?:<|$)/gi;
          while ((m = codeRe.exec(html)) !== null) {
            const term = m[1].trim();
            const def = m[2].trim().replace(/<[^>]+>/g, '');
            if (term && def && !terms.has(term.toLowerCase())) terms.set(term.toLowerCase(), { term, def, module: mod.title });
          }
        });
      });
    });
    // Hardcoded fallback glossary for key terms
    const hardcoded = [
      { term: 'Cyber Security', def: 'The practice of protecting systems, networks, and data from digital attacks.', module: 'Introduction' },
      { term: 'OSI Model', def: 'A 7-layer conceptual framework for network communication.', module: 'Networking' },
      { term: 'TCP/IP', def: 'The practical protocol suite that powers the internet.', module: 'Networking' },
      { term: 'Packet', def: 'A unit of data routed between an origin and a destination on the internet.', module: 'Networking' },
      { term: 'IP Address', def: 'A unique numerical label assigned to each device connected to a computer network.', module: 'Networking' },
      { term: 'DNS', def: 'The phonebook of the internet; translates domain names to IP addresses.', module: 'Web' },
      { term: 'HTTP', def: 'The protocol used for transferring web pages on the internet.', module: 'Web' },
      { term: 'TLS/SSL', def: 'Cryptographic protocols designed to provide communications security over a computer network.', module: 'Web' },
      { term: 'CPU', def: 'Central Processing Unit; the primary component of a computer that performs most of the processing.', module: 'Computer Fundamentals' },
      { term: 'RAM', def: 'Random Access Memory; fast, volatile memory used as a workspace.', module: 'Computer Fundamentals' },
      { term: 'Virtual Machine', def: 'A software emulation of a physical computer.', module: 'Computer Fundamentals' },
      { term: 'Hypervisor', def: 'Software that creates and runs virtual machines.', module: 'Computer Fundamentals' },
      { term: 'Cloud Computing', def: 'Delivering computing services over the internet.', module: 'Computer Fundamentals' },
      { term: 'Linux', def: 'An open-source operating system modeled on Unix.', module: 'Operating Systems' },
      { term: 'Windows', def: 'A proprietary operating system developed by Microsoft.', module: 'Operating Systems' },
      { term: 'Command Line', def: 'A text-based interface used to run programs and manage files.', module: 'Operating Systems' },
      { term: 'Malware', def: 'Software designed to disrupt, damage, or gain unauthorized access to systems.', module: 'Attacks and Defenses' },
      { term: 'Phishing', def: 'A social engineering attack to steal user data by disguising as a trustworthy entity.', module: 'Attacks and Defenses' },
      { term: 'CIA Triad', def: 'Confidentiality, Integrity, and Availability — the three pillars of information security.', module: 'Attacks and Defenses' },
      { term: 'MFA', def: 'Multi-Factor Authentication; requires two or more verification factors.', module: 'Attacks and Defenses' },
      { term: 'Firewall', def: 'A network security device that monitors and filters incoming and outgoing network traffic.', module: 'Introduction' },
      { term: 'Encryption', def: 'The process of encoding information so that only authorized parties can access it.', module: 'Attacks and Defenses' },
      { term: 'Subnet Mask', def: 'A 32-bit number that divides an IP address into network and host portions.', module: 'Networking' },
      { term: 'Port', def: 'A virtual point where network connections start and end.', module: 'Networking' },
      { term: 'ARP', def: 'Address Resolution Protocol; maps IP addresses to MAC addresses.', module: 'Networking' },
      { term: 'NAT', def: 'Network Address Translation; lets private networks use one public IP.', module: 'Networking' },
      { term: 'Cookie', def: 'A small piece of data sent from a website and stored on the user\'s computer.', module: 'Web' },
      { term: 'API', def: 'Application Programming Interface; allows two applications to talk to each other.', module: 'Web' },
      { term: 'Container', def: 'A lightweight, standalone, executable package of software.', module: 'Computer Fundamentals' },
      { term: 'IaaS', def: 'Infrastructure as a Service; rent VMs, storage, networks.', module: 'Computer Fundamentals' },
      { term: 'PaaS', def: 'Platform as a Service; rent a platform to run code.', module: 'Computer Fundamentals' },
      { term: 'SaaS', def: 'Software as a Service; rent fully working software.', module: 'Computer Fundamentals' },
      { term: 'Permission', def: 'A rule that defines access to files and directories.', module: 'Operating Systems' },
      { term: 'Root', def: 'The superuser account in Linux with full system access.', module: 'Operating Systems' },
      { term: 'Patch', def: 'An update that fixes bugs or security holes.', module: 'Software Basics' },
      { term: 'Zero-Day', def: 'A vulnerability unknown to the vendor with no available patch.', module: 'Software Basics' },
      { term: 'DDoS', def: 'Distributed Denial of Service; overwhelms a target with traffic from many sources.', module: 'Attacks and Defenses' },
      { term: 'Social Engineering', def: 'Psychological manipulation of people into performing actions or divulging confidential information.', module: 'Attacks and Defenses' }
    ];
    hardcoded.forEach(h => { if (!terms.has(h.term.toLowerCase())) terms.set(h.term.toLowerCase(), h); });
    glossary.push(...Array.from(terms.values()).sort((a,b) => a.term.localeCompare(b.term)));
  }

  // --- Routing ---
  function parseHash() {
    const h = location.hash.slice(1) || 'dashboard';
    const parts = h.split('/');
    return { route: parts[0], parts };
  }

  function router() {
    const { route, parts } = parseHash();
    const main = document.getElementById('main-content');
    document.querySelectorAll('.bottom-link').forEach(l => l.classList.toggle('active', l.dataset.route === route));
    window.scrollTo(0,0);

    switch (route) {
      case 'dashboard': renderDashboard(main); break;
      case 'path': renderPath(main); break;
      case 'room': renderRoom(main, parts[1], parts[2]); break;
      case 'task': renderTask(main, parts[1], parts[2], parts[3]); break;
      case 'glossary': renderGlossary(main); break;
      case 'settings': renderSettings(main); break;
      case 'diagnostic': renderDiagnostic(main); break;
      default: renderDashboard(main);
    }
  }

  // --- Renderers ---
  function renderDashboard(el) {
    const modCount = CURRICULUM.modules.length;
    const completedMods = state.completedModules.size;
    const completedRooms = state.completedRooms.size;
    const totalRooms = CURRICULUM.modules.reduce((a,m) => a + m.rooms.length, 0);
    const totalTasks = CURRICULUM.modules.reduce((a,m) => a + m.rooms.reduce((b,r) => b + r.tasks.length, 0), 0);
    const completedTasks = state.completedTasks.size;
    const progress = totalTasks ? Math.round((completedTasks/totalTasks)*100) : 0;

    let review = state.reviewQueue.slice(0,3);
    let nextRoom = findNextRoom();

    el.innerHTML = `
      <div class="container">
        <h1 style="margin-bottom:0.5rem">Dashboard</h1>
        <p class="text-muted" style="margin-bottom:1.5rem">Welcome back, NJ. Here's where you stand.</p>

        <div class="stat-grid">
          <div class="stat-card"><div class="stat-value">${progress}%</div><div class="stat-label">Overall Progress</div></div>
          <div class="stat-card"><div class="stat-value">${completedRooms}/${totalRooms}</div><div class="stat-label">Rooms Done</div></div>
          <div class="stat-card"><div class="stat-value">${state.streak}</div><div class="stat-label">Day Streak</div></div>
          <div class="stat-card"><div class="stat-value">${completedMods}</div><div class="stat-label">Modules Done</div></div>
        </div>

        ${!state.diagnosticDone ? `
          <div class="card" style="border-color:var(--warn)">
            <h3 style="margin-top:0">Start Here</h3>
            <p>Take a quick diagnostic to get a personalized recommendation.</p>
            <a href="#diagnostic" class="btn">Take Diagnostic</a>
          </div>
        ` : nextRoom ? `
          <div class="card">
            <h3 style="margin-top:0">Continue Learning</h3>
            <p><strong>${nextRoom.room.title}</strong> — ${nextRoom.module.title}</p>
            <p class="text-muted">${nextRoom.room.intro.substring(0,120)}...</p>
            <a href="#room/${nextRoom.module.id}/${nextRoom.room.id}" class="btn">Resume</a>
          </div>
        ` : `
          <div class="card">
            <h3 style="margin-top:0">All Done!</h3>
            <p>You have completed the Pre-Security Foundations path.</p>
            <a href="#path" class="btn">Review Path</a>
          </div>
        `}

        ${review.length ? `
          <h2>Review Queue</h2>
          ${review.map(r => `<div class="card"><strong>${r.term}</strong><p class="text-muted">${r.def}</p><a href="#glossary?search=${encodeURIComponent(r.term)}" class="btn btn-sm btn-secondary">Open Glossary</a></div>`).join('')}
        ` : ''}

        <h2>Modules</h2>
        ${CURRICULUM.modules.map((mod, i) => {
          const modRooms = mod.rooms.length;
          const doneRooms = mod.rooms.filter(r => state.completedRooms.has(r.id)).length;
          const pct = Math.round((doneRooms/modRooms)*100);
          return `
            <div class="module-row">
              <button class="module-row-header" onclick="this.nextElementSibling.classList.toggle('open')">
                <span>${i+1}. ${mod.title}</span>
                <span class="module-progress">${doneRooms}/${modRooms} rooms (${pct}%)</span>
              </button>
              <div class="room-list">
                ${mod.rooms.map(r => `
                  <a href="#room/${mod.id}/${r.id}" class="room-item">
                    <span>${r.title}</span>
                    <span class="room-status">${state.completedRooms.has(r.id) ? 'Done' : r.estimatedMinutes + ' min'}</span>
                  </a>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function findNextRoom() {
    for (let mod of CURRICULUM.modules) {
      for (let room of mod.rooms) {
        if (!state.completedRooms.has(room.id)) return { module: mod, room };
      }
    }
    return null;
  }

  function renderPath(el) {
    el.innerHTML = `
      <div class="container">
        <h1>Learning Path</h1>
        <p class="text-muted" style="margin-bottom:1.5rem">${CURRICULUM.title} — ${CURRICULUM.modules.length} modules</p>
        ${CURRICULUM.modules.map((mod, mi) => `
          <div class="module-row">
            <button class="module-row-header" onclick="this.nextElementSibling.classList.toggle('open')">
              <span>Module ${mi+1}: ${mod.title}</span>
              <span class="module-progress">${mod.rooms.length} rooms</span>
            </button>
            <div class="room-list">
              ${mod.rooms.map(r => `
                <a href="#room/${mod.id}/${r.id}" class="room-item">
                  <span>${r.title}</span>
                  <span class="room-status">${state.completedRooms.has(r.id) ? 'Done' : r.estimatedMinutes + ' min'}</span>
                </a>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function getModuleRoomTask(modId, roomId, taskId) {
    const mod = CURRICULUM.modules.find(m => m.id === modId);
    if (!mod) return null;
    const room = mod.rooms.find(r => r.id === roomId);
    if (!room) return null;
    const task = room.tasks.find(t => t.id === taskId);
    return { mod, room, task };
  }

  function renderRoom(el, modId, roomId) {
    const mod = CURRICULUM.modules.find(m => m.id === modId);
    const room = mod ? mod.rooms.find(r => r.id === roomId) : null;
    if (!mod || !room) { el.innerHTML = '<div class="container"><p>Room not found.</p></div>'; return; }

    const allDone = room.tasks.every(t => state.completedTasks.has(`${room.id}-${t.id}`));

    el.innerHTML = `
      <div class="container">
        <p class="text-muted" style="font-size:0.875rem"><a href="#path">Path</a> / <a href="#room/${modId}/${roomId}">${mod.title}</a></p>
        <h1 style="margin-bottom:0.5rem">${room.title}</h1>
        <p>${room.intro}</p>
        <div class="btn-group" style="margin:1rem 0">
          ${room.objectives.map(o => `<span class="badge">${o}</span>`).join('')}
          <span class="badge">~${room.estimatedMinutes} min</span>
        </div>
        <hr>
        <h2>Tasks</h2>
        ${room.tasks.map((t, i) => {
          const done = state.completedTasks.has(`${room.id}-${t.id}`);
          return `
            <a href="#task/${modId}/${roomId}/${t.id}" class="room-item" style="padding:1rem;border:1px solid var(--border);border-radius:var(--radius);margin-bottom:0.75rem;text-decoration:none;display:block">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span><strong>Task ${i+1}:</strong> ${t.title}</span>
                <span class="badge" style="${done ? 'background:rgba(74,222,128,0.15);color:var(--correct);border-color:rgba(74,222,128,0.3)' : ''}">${done ? 'Completed' : 'Start'}</span>
              </div>
            </a>
          `;
        }).join('')}
        ${allDone ? `
          <div class="card" style="border-color:var(--correct)">
            <h3 style="margin-top:0">Room Complete</h3>
            <p>You have completed all tasks in this room.</p>
            ${room.id.endsWith('r6') || room.id.endsWith('recap') ? `<a href="#dashboard" class="btn">Back to Dashboard</a>` : `
              <a href="#room/${modId}/${getNextRoom(mod, room).id}" class="btn">Next Room</a>
            `}
          </div>
        ` : ''}
      </div>
    `;
  }

  function getNextRoom(mod, currentRoom) {
    const idx = mod.rooms.findIndex(r => r.id === currentRoom.id);
    return mod.rooms[idx+1] || mod.rooms[0];
  }

  function renderTask(el, modId, roomId, taskId) {
    const obj = getModuleRoomTask(modId, roomId, taskId);
    if (!obj) { el.innerHTML = '<div class="container"><p>Task not found.</p></div>'; return; }
    const { mod, room, task } = obj;

    el.innerHTML = `
      <div class="container">
        <p class="text-muted" style="font-size:0.875rem">
          <a href="#path">Path</a> / <a href="#room/${modId}/${roomId}">${room.title}</a> / Task
        </p>
        <h1 style="margin-bottom:0.5rem">${task.title}</h1>
        <div class="task-content">${task.content}</div>
        ${task.interactive ? `<div id="${task.interactive}"></div>` : ''}
        <hr>
        <h2>Questions</h2>
        <div id="questions"></div>
        <div style="margin-top:2rem;display:flex;gap:0.75rem;flex-wrap:wrap">
          <a href="#room/${modId}/${roomId}" class="btn btn-secondary">Back to Room</a>
          ${task.questions.every(q => isQuestionCorrect(room.id, task.id, q.id)) ? `
            <a href="#room/${modId}/${roomId}" class="btn">Finish Task</a>
          ` : ''}
        </div>
      </div>
    `;

    // Render interactives
    if (task.interactive) {
      setTimeout(() => {
        if (task.interactive === 'practice-terminal' && window.PracticeTerminal) new window.PracticeTerminal(task.interactive);
        if (task.interactive === 'osi-builder' && window.renderOSIBuilder) window.renderOSIBuilder(task.interactive);
        if (task.interactive === 'subnet-calc' && window.renderSubnetCalc) window.renderSubnetCalc(task.interactive);
        if (task.interactive === 'dns-lookup' && window.renderDNSLookup) window.renderDNSLookup(task.interactive);
        if (task.interactive === 'http-builder' && window.renderHTTPBuilder) window.renderHTTPBuilder(task.interactive);
        if (task.interactive === 'component-match' && window.renderComponentMatch) window.renderComponentMatch(task.interactive);
        if (task.interactive === 'client-server-sim' && window.renderClientServerSim) window.renderClientServerSim(task.interactive);
        if (task.interactive === 'windows-walkthrough' && window.renderWindowsWalkthrough) window.renderWindowsWalkthrough(task.interactive);
        if (task.interactive === 'password-strength' && window.renderPasswordStrength) window.renderPasswordStrength(task.interactive);
        if (task.interactive === 'phish-spotter' && window.renderPhishSpotter) window.renderPhishSpotter(task.interactive);
      }, 0);
    }

    // Render questions
    const qContainer = el.querySelector('#questions');
    task.questions.forEach((q, idx) => {
      const qid = `${room.id}-${task.id}-${q.id}`;
      const rec = state.answers[qid] || { attempts: 0, correct: false, hintsUsed: 0, revealed: false };
      const qel = document.createElement('div');
      qel.className = 'question-box' + (rec.correct ? ' correct' : rec.attempts > 0 ? ' wrong' : '');
      qel.id = `qbox-${idx}`;

      let inputHtml = '';
      if (q.type === 'text') {
        inputHtml = `<input type="text" id="q-in-${idx}" placeholder="Type your answer" aria-label="Answer" ${rec.correct ? 'disabled' : ''} value="${rec.lastAnswer || ''}">`;
      } else if (q.type === 'mc') {
        inputHtml = `<div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.75rem">
          ${q.options.map((opt, oi) => `
            <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;padding:0.5rem;border:1px solid var(--border);border-radius:var(--radius)">
              <input type="radio" name="q-in-${idx}" value="${oi}" ${rec.correct ? 'disabled' : ''} ${rec.lastAnswer == oi ? 'checked' : ''}>
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>`;
      }

      let hintHtml = '';
      if (!rec.correct && q.hint) {
        if (rec.hintsUsed > 0) {
          hintHtml = `<div class="hint-box"><strong>Hint:</strong> ${q.hint}</div>`;
        }
        if (!rec.revealed) {
          hintHtml += `<button class="btn btn-sm btn-secondary" id="hint-btn-${idx}" style="margin-top:0.5rem">Show Hint</button>`;
        }
      }

      let feedbackHtml = '';
      if (rec.correct) {
        feedbackHtml = `<div class="answer-feedback correct"><strong>Correct.</strong> ${q.explanation || ''} ${q.securityNote ? '<br><em>Security note: ' + q.securityNote + '</em>' : ''}</div>`;
      } else if (rec.attempts > 0 && rec.lastAnswer !== undefined) {
        feedbackHtml = `<div class="answer-feedback wrong"><strong>Not quite.</strong> ${q.explanation || 'Try again.'}</div>`;
      }

      qel.innerHTML = `
        <p style="font-weight:500;margin-bottom:0.75rem">${idx+1}. ${q.prompt}</p>
        ${inputHtml}
        ${!rec.correct ? `<button class="btn" style="margin-top:0.75rem" id="check-btn-${idx}">Check Answer</button>` : ''}
        ${hintHtml}
        ${feedbackHtml}
        <div style="margin-top:0.75rem">
          <button class="btn btn-sm btn-secondary" onclick="app.askAI('${modId}','${roomId}','${taskId}','${q.id}','grok')">Ask Grok</button>
          <button class="btn btn-sm btn-secondary" onclick="app.askAI('${modId}','${roomId}','${taskId}','${q.id}','kimi')">Ask Kimi</button>
        </div>
      `;
      qContainer.appendChild(qel);

      if (!rec.correct) {
        const checkBtn = qel.querySelector(`#check-btn-${idx}`);
        checkBtn.addEventListener('click', () => checkAnswer(mod, room, task, q, idx, qid));
        const hintBtn = qel.querySelector(`#hint-btn-${idx}`);
        if (hintBtn) hintBtn.addEventListener('click', () => {
          rec.hintsUsed++;
          saveState();
          renderTask(el, modId, roomId, taskId);
        });
      }
    });
  }

  function isQuestionCorrect(roomId, taskId, qid) {
    const rec = state.answers[`${roomId}-${taskId}-${qid}`];
    return rec && rec.correct;
  }

  function checkAnswer(mod, room, task, q, idx, qid) {
    const rec = state.answers[qid] || { attempts: 0, correct: false, hintsUsed: 0, revealed: false };
    let val = '';
    if (q.type === 'text') {
      val = document.getElementById(`q-in-${idx}`).value.trim();
    } else if (q.type === 'mc') {
      const checked = document.querySelector(`input[name="q-in-${idx}"]:checked`);
      val = checked ? parseInt(checked.value) : -1;
    }
    rec.lastAnswer = val;
    rec.attempts++;

    let correct = false;
    if (q.type === 'text') {
      const norm = val.toLowerCase().replace(/\s+/g, ' ').trim();
      correct = q.accepted.some(a => a.toLowerCase().replace(/\s+/g, ' ').trim() === norm);
    } else if (q.type === 'mc') {
      correct = val === q.correctIndex;
    }

    rec.correct = correct;
    state.answers[qid] = rec;

    // Update mastery
    const concept = mod.id;
    state.mastery[concept] = state.mastery[concept] || 0;
    if (correct) state.mastery[concept] = Math.min(5, state.mastery[concept] + 1);
    else state.mastery[concept] = Math.max(0, state.mastery[concept] - 0.5);

    // Update task/room completion
    const taskKey = `${room.id}-${task.id}`;
    if (task.questions.every(qq => state.answers[`${room.id}-${task.id}-${qq.id}`]?.correct)) {
      state.completedTasks.add(taskKey);
      if (room.tasks.every(t => state.completedTasks.has(`${room.id}-${t.id}`))) {
        state.completedRooms.add(room.id);
        if (mod.rooms.every(r => state.completedRooms.has(r.id))) {
          state.completedModules.add(mod.id);
        }
      }
    }

    saveState().then(() => {
      const qel = document.getElementById(`qbox-${idx}`);
      qel.classList.remove('correct', 'wrong');
      qel.classList.add(correct ? 'correct' : 'wrong');
      // Re-render just this question area or whole task for simplicity
      const main = document.getElementById('main-content');
      renderTask(main, mod.id, room.id, task.id);
    });
  }

  function renderGlossary(el) {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const search = params.get('search') || '';
    el.innerHTML = `
      <div class="container">
        <h1>Glossary</h1>
        <input type="text" id="gloss-search" placeholder="Search terms..." value="${search}" style="margin:1rem 0">
        <div id="gloss-list"></div>
      </div>
    `;
    const list = el.querySelector('#gloss-list');
    const input = el.querySelector('#gloss-search');

    function filter(term) {
      const t = term.toLowerCase();
      const filtered = glossary.filter(g => g.term.toLowerCase().includes(t) || g.def.toLowerCase().includes(t));
      list.innerHTML = filtered.map(g => `
        <div class="glossary-term">
          <h4>${g.term}</h4>
          <p>${g.def}</p>
          <span class="badge">${g.module}</span>
        </div>
      `).join('') || '<p class="text-muted">No terms found.</p>';
    }
    input.addEventListener('input', (e) => filter(e.target.value));
    filter(search);
  }

  function renderSettings(el) {
    el.innerHTML = `
      <div class="container">
        <h1>Settings</h1>
        <div class="setting-row">
          <label>Theme</label>
          <select id="set-theme">
            <option value="dark" ${state.settings.theme==='dark'?'selected':''}>Dark</option>
            <option value="light" ${state.settings.theme==='light'?'selected':''}>Light</option>
          </select>
        </div>
        <div class="setting-row">
          <label>Reduce Motion</label>
          <input type="checkbox" id="set-motion" ${state.settings.reducedMotion?'checked':''}>
        </div>
        <hr>
        <h2>Data</h2>
        <div class="setting-row">
          <label>Backup Progress</label>
          <button class="btn btn-sm" onclick="app.backup()">Download JSON</button>
        </div>
        <div class="setting-row">
          <label>Restore Progress</label>
          <input type="file" id="restore-file" accept=".json" style="max-width:200px">
        </div>
        <div class="setting-row">
          <label>Reset All Progress</label>
          <button class="btn btn-sm btn-secondary" onclick="app.reset()" style="border-color:var(--wrong);color:var(--wrong)">Reset</button>
        </div>
        <hr>
        <p class="text-muted" style="font-size:0.8125rem">Pre-Security Foundations. Topic outline based on TryHackMe Pre Security path. All content original.</p>
      </div>
    `;
    document.getElementById('set-theme').addEventListener('change', (e) => {
      state.settings.theme = e.target.value;
      document.documentElement.setAttribute('data-theme', e.target.value);
      saveState();
    });
    document.getElementById('set-motion').addEventListener('change', (e) => {
      state.settings.reducedMotion = e.target.checked;
      document.documentElement.style.setProperty('transition-duration', e.target.checked ? '0.01ms' : '');
      saveState();
    });
    document.getElementById('restore-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { alert('File too large (max 2MB)'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data.answers || !data.mastery) throw new Error('Invalid backup');
          state = { ...state, ...data, completedTasks: new Set(data.completedTasks || []), completedRooms: new Set(data.completedRooms || []), completedModules: new Set(data.completedModules || []) };
          saveState().then(() => { alert('Progress restored!'); router(); });
        } catch (err) { alert('Invalid backup file: ' + err.message); }
      };
      reader.readAsText(file);
    });
  }

  function renderDiagnostic(el) {
    // Pick one question from first task of each module
    const questions = [];
    CURRICULUM.modules.forEach(mod => {
      const room = mod.rooms[0];
      const task = room.tasks[0];
      const q = task.questions[0];
      if (q) questions.push({ mod, room, task, q });
    });

    let current = 0;
    const results = [];

    function renderQ() {
      const item = questions[current];
      const q = item.q;
      let input = '';
      if (q.type === 'text') input = `<input type="text" id="d-ans" placeholder="Your answer">`;
      else if (q.type === 'mc') input = `<div style="display:flex;flex-direction:column;gap:0.5rem">${q.options.map((o,i) => `<label><input type="radio" name="d-ans" value="${i}"> ${o}</label>`).join('')}</div>`;

      el.innerHTML = `
        <div class="container">
          <h1>Diagnostic</h1>
          <p class="text-muted">Question ${current+1} of ${questions.length}</p>
          <div class="question-box">
            <p style="font-weight:500">${q.prompt}</p>
            ${input}
            <button class="btn" style="margin-top:1rem" id="d-btn">Next</button>
          </div>
        </div>
      `;
      document.getElementById('d-btn').addEventListener('click', () => {
        let val = '';
        if (q.type === 'text') val = document.getElementById('d-ans').value.trim();
        else { const c = document.querySelector('input[name="d-ans"]:checked'); val = c ? parseInt(c.value) : -1; }
        const norm = typeof val === 'string' ? val.toLowerCase().replace(/\s+/g,' ').trim() : val;
        const correct = q.type === 'text' ? q.accepted.some(a => a.toLowerCase().replace(/\s+/g,' ').trim() === norm) : val === q.correctIndex;
        results.push({ mod: item.mod, correct });
        current++;
        if (current < questions.length) renderQ();
        else finish();
      });
    }

    function finish() {
      const wrong = results.filter(r => !r.correct);
      const suggestion = wrong.length > 0 ? wrong[0].mod : CURRICULUM.modules[0];
      state.diagnosticDone = true;
      saveState();
      el.innerHTML = `
        <div class="container">
          <h1>Diagnostic Complete</h1>
          <p>You got ${results.length - wrong.length}/${results.length} correct.</p>
          ${wrong.length > 0 ? `<p>We recommend starting with <strong>${suggestion.title}</strong> to strengthen your foundation.</p><a href="#room/${suggestion.id}/${suggestion.rooms[0].id}" class="btn">Start ${suggestion.title}</a>` : `<p>Great foundation! You can start anywhere.</p><a href="#path" class="btn">Browse Path</a>`}
        </div>
      `;
    }

    renderQ();
  }

  // --- AI Helpers ---
  function askAI(modId, roomId, taskId, qid, assistant) {
    const obj = getModuleRoomTask(modId, roomId, taskId);
    if (!obj) return;
    const { mod, room, task } = obj;
    const q = task.questions.find(qq => qq.id === qid);
    if (!q) return;
    const rec = state.answers[`${room.id}-${task.id}-${q.id}`] || {};
    const prompt = `I am learning cybersecurity from a module called "${mod.title}" in the room "${room.title}".

Task: ${task.title}
Question: ${q.prompt}
My last answer: ${rec.lastAnswer || '(none)'}
Hints used: ${rec.hintsUsed || 0}

Please do NOT give me the answer directly. Instead, tutor me Socratically: guide me to reason through the question by asking me follow-up questions. Help me understand the underlying concept so I can figure it out myself.`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(prompt).then(() => {
        const url = assistant === 'grok' ? 'https://grok.com/?q=' + encodeURIComponent(prompt) : 'https://kimi.moonshot.cn/?q=' + encodeURIComponent(prompt);
        window.open(url, '_blank');
      }).catch(() => showCopyFallback(prompt));
    } else {
      showCopyFallback(prompt);
    }
  }

  function showCopyFallback(text) {
    const main = document.getElementById('main-content');
    const el = document.createElement('div');
    el.className = 'container';
    el.innerHTML = `
      <div class="card">
        <h3>Copy this prompt</h3>
        <textarea readonly style="width:100%;min-height:120px;font-family:monospace;font-size:0.8125rem">${text.replace(/</g,'&lt;')}</textarea>
        <button class="btn btn-sm" onclick="this.previousElementSibling.select();document.execCommand('copy');this.textContent='Copied!'">Select All & Copy</button>
      </div>
    `;
    main.appendChild(el);
    window.scrollTo(0, document.body.scrollHeight);
  }

  // --- Backup / Reset ---
  function backup() {
    const payload = {
      ...state,
      completedTasks: Array.from(state.completedTasks),
      completedRooms: Array.from(state.completedRooms),
      completedModules: Array.from(state.completedModules),
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'pre-security-backup.json';
    a.click(); URL.revokeObjectURL(url);
  }

  function reset() {
    if (!confirm('Reset all progress? This cannot be undone.')) return;
    state = {
      currentModule: null, currentRoom: null, currentTask: null,
      answers: {}, mastery: {}, reviewQueue: [], streak: 0, lastStudyDate: null,
      settings: state.settings, diagnosticDone: false,
      completedTasks: new Set(), completedRooms: new Set(), completedModules: new Set()
    };
    saveState().then(() => router());
  }

  // --- Menu ---
  function toggleMenu() {
    const btn = document.getElementById('menu-btn');
    const menu = document.getElementById('mobile-menu');
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  }

  // --- Init ---
  async function init() {
    buildGlossary();
    await loadState();
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'dark');
    if (state.settings.reducedMotion) document.documentElement.style.setProperty('transition-duration', '0.01ms');
    router();
    window.addEventListener('hashchange', router);

    // Offline banner
    const banner = document.createElement('div');
    banner.className = 'offline-banner';
    banner.id = 'offline-banner';
    banner.textContent = 'You are offline. Progress is saved locally.';
    document.body.appendChild(banner);
    window.addEventListener('online', () => banner.classList.remove('show'));
    window.addEventListener('offline', () => banner.classList.add('show'));
    if (!navigator.onLine) banner.classList.add('show');

    // Register SW
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // Request persistent storage
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }

  window.app = { router, toggleMenu, askAI, backup, reset };
  init();
})();
