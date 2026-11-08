/* === Windows Walkthrough Interactive === */
(function() {
  'use strict';
  window.renderWindowsWalkthrough = function(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <div class="card" style="margin:1rem 0">
        <div style="display:flex;gap:0.5rem;margin-bottom:1rem;flex-wrap:wrap">
          <button class="btn btn-sm" onclick="document.getElementById('win-tab-files-${mountId}').style.display='block';document.getElementById('win-tab-users-${mountId}').style.display='none';document.getElementById('win-tab-task-${mountId}').style.display='none'">File Permissions</button>
          <button class="btn btn-sm" onclick="document.getElementById('win-tab-files-${mountId}').style.display='none';document.getElementById('win-tab-users-${mountId}').style.display='block';document.getElementById('win-tab-task-${mountId}').style.display='none'">Users</button>
          <button class="btn btn-sm" onclick="document.getElementById('win-tab-files-${mountId}').style.display='none';document.getElementById('win-tab-users-${mountId}').style.display='none';document.getElementById('win-tab-task-${mountId}').style.display='block'">Task Manager</button>
        </div>
        <div id="win-tab-files-${mountId}">
          <p class="text-muted">Simulated file properties dialog:</p>
          <div style="border:1px solid var(--border);border-radius:var(--radius);padding:1rem">
            <div style="font-weight:500;margin-bottom:0.5rem">secret.doc — Properties</div>
            <div style="display:flex;gap:1rem;font-size:0.875rem">
              <div style="flex:1">
                <div style="border-bottom:1px solid var(--border);padding:0.375rem 0"><strong>User</strong> — Read, Write</div>
                <div style="border-bottom:1px solid var(--border);padding:0.375rem 0"><strong>Administrators</strong> — Full control</div>
                <div style="padding:0.375rem 0"><strong>Everyone</strong> — Read</div>
              </div>
            </div>
            <p style="font-size:0.8125rem;margin-top:0.75rem">Which group has the most permissions here?</p>
          </div>
        </div>
        <div id="win-tab-users-${mountId}" style="display:none">
          <p class="text-muted">Local Users and Groups:</p>
          <div style="border:1px solid var(--border);border-radius:var(--radius);padding:1rem;font-size:0.875rem">
            <div style="padding:0.25rem 0">Administrator</div>
            <div style="padding:0.25rem 0">Guest (disabled)</div>
            <div style="padding:0.25rem 0">nj</div>
            <div style="padding:0.25rem 0">Backup Operators</div>
          </div>
        </div>
        <div id="win-tab-task-${mountId}" style="display:none">
          <p class="text-muted">Task Manager — Processes:</p>
          <div style="border:1px solid var(--border);border-radius:var(--radius);padding:1rem;font-size:0.875rem">
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:0.25rem 0"><span>chrome.exe</span><span>12%</span></div>
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:0.25rem 0"><span>explorer.exe</span><span>3%</span></div>
            <div style="display:flex;justify-content:space-between;padding:0.25rem 0"><span>svchost.exe</span><span>1%</span></div>
          </div>
        </div>
      </div>
    `;
  };
})();
