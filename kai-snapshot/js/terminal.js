/* === In-Browser Practice Terminal === */
/* Real virtual filesystem. Supports: ls, cd, pwd, cat, mkdir, touch, rm, cp, mv, grep, find, chmod, whoami */

(function() {
  'use strict';

  const DEFAULT_FS = {
    type: 'dir',
    children: {
      home: {
        type: 'dir',
        children: {
          learner: {
            type: 'dir',
            children: {
              'notes.txt': { type: 'file', content: 'Welcome to the practice terminal.\nTry commands like ls, pwd, mkdir, touch, cat, cd, rm, cp, mv, grep, find, chmod, and whoami.\n' },
              'readme.md': { type: 'file', content: '# Practice Shell\nThis is a safe environment to learn Linux commands.\n' }
            }
          }
        }
      },
      etc: {
        type: 'dir',
        children: {
          'hostname': { type: 'file', content: 'practice-box\n' },
          'os-release': { type: 'file', content: 'NAME="PracticeOS"\nVERSION="1.0"\n' }
        }
      },
      var: {
        type: 'dir',
        children: {
          log: {
            type: 'dir',
            children: {
              'syslog': { type: 'file', content: 'Jan 01 00:00:01 practice-box kernel: Practice terminal started\nJan 01 00:00:02 practice-box cron: Daily job ran\nJan 01 00:01:15 practice-box sshd: Accepted password for learner\n' }
            }
          }
        }
      },
      tmp: { type: 'dir', children: {} }
    }
  };

  class VirtualFS {
    constructor() {
      this.root = JSON.parse(JSON.stringify(DEFAULT_FS));
      this.cwd = ['/home', 'learner'];
    }

    _resolve(path) {
      if (!path || path === '~') return ['/home', 'learner'];
      let parts = path.startsWith('/') ? path.slice(1).split('/').filter(Boolean) : [...this.cwd, ...path.split('/').filter(Boolean)];
      let resolved = [];
      for (let p of parts) {
        if (p === '..') { if (resolved.length) resolved.pop(); }
        else if (p !== '.') { resolved.push(p); }
      }
      return resolved;
    }

    _getNode(parts, parent = false) {
      let node = this.root;
      for (let i = 0; i < (parent ? parts.length - 1 : parts.length); i++) {
        if (node.type !== 'dir' || !node.children[parts[i]]) return null;
        node = node.children[parts[i]];
      }
      return node;
    }

    _getName(parts) { return parts[parts.length - 1] || ''; }

    pwd() { return '/' + this.cwd.join('/'); }

    ls(path = '.', flags = '') {
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `ls: cannot access '${path}': No such file or directory`;
      if (node.type === 'file') return this._getName(parts);
      let showAll = flags.includes('a');
      let long = flags.includes('l');
      let entries = Object.keys(node.children).sort();
      if (!showAll) entries = entries.filter(e => !e.startsWith('.'));
      if (entries.length === 0) return '';
      if (!long) return entries.join('  ');
      return entries.map(e => {
        let child = node.children[e];
        let perms = child.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--';
        let size = child.type === 'file' ? (child.content || '').length : 0;
        return `${perms} 1 learner learner ${size.toString().padStart(4)} Jan 01 00:00 ${e}`;
      }).join('\n');
    }

    cd(path) {
      if (!path) path = '/home/learner';
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `cd: no such file or directory: ${path}`;
      if (node.type !== 'dir') return `cd: not a directory: ${path}`;
      this.cwd = parts;
      return '';
    }

    cat(path) {
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `cat: ${path}: No such file or directory`;
      if (node.type === 'dir') return `cat: ${path}: Is a directory`;
      return node.content || '';
    }

    mkdir(path) {
      let parts = this._resolve(path);
      let parent = this._getNode(parts, true);
      let name = this._getName(parts);
      if (!parent) return `mkdir: cannot create directory '${path}': No such file or directory`;
      if (parent.type !== 'dir') return `mkdir: cannot create directory '${path}': Not a directory`;
      if (parent.children[name]) return `mkdir: cannot create directory '${path}': File exists`;
      parent.children[name] = { type: 'dir', children: {} };
      return '';
    }

    touch(path) {
      let parts = this._resolve(path);
      let parent = this._getNode(parts, true);
      let name = this._getName(parts);
      if (!parent) return `touch: cannot touch '${path}': No such file or directory`;
      if (parent.type !== 'dir') return `touch: cannot touch '${path}': Not a directory`;
      if (!parent.children[name]) parent.children[name] = { type: 'file', content: '' };
      return '';
    }

    rm(path, recursive = false) {
      let parts = this._resolve(path);
      let parent = this._getNode(parts, true);
      let name = this._getName(parts);
      if (!parent || !parent.children[name]) return `rm: cannot remove '${path}': No such file or directory`;
      let node = parent.children[name];
      if (node.type === 'dir' && !recursive) return `rm: cannot remove '${path}': Is a directory`;
      delete parent.children[name];
      return '';
    }

    cp(src, dest) {
      let sp = this._resolve(src);
      let dp = this._resolve(dest);
      let snode = this._getNode(sp);
      if (!snode) return `cp: cannot stat '${src}': No such file or directory`;
      let dparent = this._getNode(dp, true);
      let dname = this._getName(dp);
      let dnode = this._getNode(dp);
      if (dnode && dnode.type === 'dir') {
        dparent = dnode; dname = this._getName(sp);
      }
      if (!dparent) return `cp: cannot create regular file '${dest}': No such file or directory`;
      dparent.children[dname] = JSON.parse(JSON.stringify(snode));
      return '';
    }

    mv(src, dest) {
      let r = this.cp(src, dest);
      if (r) return r;
      return this.rm(src, true);
    }

    grep(pattern, path) {
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `grep: ${path}: No such file or directory`;
      if (node.type === 'file') {
        let lines = (node.content || '').split('\n');
        return lines.filter((l, i) => l.includes(pattern)).map(l => `${path}:${i+1}:${l}`).join('\n');
      }
      // recursive grep on directory
      let results = [];
      const walk = (n, p) => {
        for (let [k, v] of Object.entries(n.children || {})) {
          let np = p + '/' + k;
          if (v.type === 'file') {
            let lines = (v.content || '').split('\n');
            lines.forEach((l, i) => { if (l.includes(pattern)) results.push(`${np}:${i+1}:${l}`); });
          } else if (v.type === 'dir') walk(v, np);
        }
      };
      walk(node, path.replace(/\/$/, ''));
      return results.join('\n') || '';
    }

    find(path, namePattern) {
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `find: '${path}': No such file or directory`;
      let results = [];
      const walk = (n, p) => {
        for (let [k, v] of Object.entries(n.children || {})) {
          let np = p + '/' + k;
          if (!namePattern || k.includes(namePattern.replace(/\*/g, ''))) results.push(np);
          if (v.type === 'dir') walk(v, np);
        }
      };
      walk(node, '/' + parts.join('/'));
      return results.join('\n') || '';
    }

    chmod(path, mode) {
      // Simplified: just acknowledge
      let parts = this._resolve(path);
      let node = this._getNode(parts);
      if (!node) return `chmod: cannot access '${path}': No such file or directory`;
      return '';
    }

    whoami() { return 'learner'; }
  }

  window.PracticeTerminal = class PracticeTerminal {
    constructor(mountId) {
      this.mount = document.getElementById(mountId);
      this.fs = new VirtualFS();
      this.history = [];
      this.historyIndex = 0;
      this.render();
    }

    render() {
      this.mount.innerHTML = `
        <div class="terminal">
          <div class="terminal-header">
            <div class="terminal-dot" style="border-color:#f87171"></div>
            <div class="terminal-dot" style="border-color:#fbbf24"></div>
            <div class="terminal-dot" style="border-color:#4ade80"></div>
            <div class="terminal-title">learner@practice-box: ~</div>
          </div>
          <div class="terminal-body" id="term-body-${this.mount.id}"></div>
        </div>
      `;
      this.body = document.getElementById(`term-body-${this.mount.id}`);
      this.print('Practice Terminal — type commands below. Try: ls, pwd, cd, cat, mkdir, touch, rm, cp, mv, grep, find, chmod, whoami');
      this.print('');
      this.prompt();
    }

    print(text) {
      let line = document.createElement('div');
      line.className = 'terminal-line';
      line.textContent = text;
      this.body.appendChild(line);
      this.body.scrollTop = this.body.scrollHeight;
    }

    prompt() {
      let wrap = document.createElement('div');
      wrap.className = 'terminal-line';
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.gap = '0.5rem';

      let promptSpan = document.createElement('span');
      promptSpan.className = 'terminal-prompt';
      promptSpan.textContent = `learner@practice-box:${this.fs.pwd()}$`;

      let input = document.createElement('input');
      input.type = 'text';
      input.className = 'terminal-input';
      input.spellcheck = false;
      input.autocomplete = 'off';
      input.autocapitalize = 'off';

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          let cmd = input.value.trim();
          input.disabled = true;
          this.run(cmd);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (this.historyIndex > 0) { this.historyIndex--; input.value = this.history[this.historyIndex]; }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (this.historyIndex < this.history.length - 1) { this.historyIndex++; input.value = this.history[this.historyIndex]; }
          else { this.historyIndex = this.history.length; input.value = ''; }
        }
      });

      wrap.appendChild(promptSpan);
      wrap.appendChild(input);
      this.body.appendChild(wrap);
      this.body.scrollTop = this.body.scrollHeight;
      setTimeout(() => input.focus(), 0);
    }

    run(cmd) {
      if (cmd) { this.history.push(cmd); this.historyIndex = this.history.length; }
      let parts = cmd.split(/\s+/).filter(Boolean);
      let output = '';
      if (parts.length === 0) { this.prompt(); return; }
      let c = parts[0];
      try {
        switch (c) {
          case 'ls': output = this.fs.ls(parts[1] || '.', parts[1] && parts[1].startsWith('-') ? parts[1] : (parts[2] && parts[2].startsWith('-') ? parts[2] : '')); break;
          case 'pwd': output = this.fs.pwd(); break;
          case 'cd': output = this.fs.cd(parts[1] || ''); break;
          case 'cat': output = parts[1] ? this.fs.cat(parts[1]) : 'cat: missing file operand'; break;
          case 'mkdir': output = parts[1] ? this.fs.mkdir(parts[1]) : 'mkdir: missing operand'; break;
          case 'touch': output = parts[1] ? this.fs.touch(parts[1]) : 'touch: missing file operand'; break;
          case 'rm': { let r = false, path = ''; for (let i=1;i<parts.length;i++) if (parts[i]==='-r' || parts[i]==='-rf') r=true; else path=parts[i]; output = path ? this.fs.rm(path, r) : 'rm: missing operand'; break; }
          case 'cp': output = (parts[1] && parts[2]) ? this.fs.cp(parts[1], parts[2]) : 'cp: missing file operand'; break;
          case 'mv': output = (parts[1] && parts[2]) ? this.fs.mv(parts[1], parts[2]) : 'mv: missing file operand'; break;
          case 'grep': output = (parts[1] && parts[2]) ? this.fs.grep(parts[1], parts[2]) : 'grep: missing pattern or file'; break;
          case 'find': output = this.fs.find(parts[1] || '.', parts[3] && parts[2] === '-name' ? parts[3] : null); break;
          case 'chmod': output = (parts[1] && parts[2]) ? this.fs.chmod(parts[2], parts[1]) : 'chmod: missing operand'; break;
          case 'whoami': output = this.fs.whoami(); break;
          case 'clear': this.body.innerHTML = ''; this.prompt(); return;
          case 'help': output = 'Available commands: ls, cd, pwd, cat, mkdir, touch, rm, cp, mv, grep, find, chmod, whoami, clear, help'; break;
          default: output = `${c}: command not found`;
        }
      } catch (e) { output = `Error: ${e.message}`; }
      if (output) this.print(output);
      this.prompt();
    }
  };
})();
