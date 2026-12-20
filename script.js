/* ==========================================================================
   BALAJI G (CYBERDEMON121) — PORTFOLIO INTERACTIVITY
   ========================================================================== */

(() => {
  'use strict';

  const GITHUB_USERNAME = 'CYBERDEMON121';
  const CONTACT_EMAIL = 'balajigpro121@gmail.com';

  /* ── YEAR ── */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ── MOBILE NAVIGATION & SCROLL SPY ── */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIconSvg = '<svg class="svg-icon svg-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
  const closeIconSvg = '<svg class="svg-icon svg-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.innerHTML = isOpen ? closeIconSvg : menuIconSvg;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.innerHTML = menuIconSvg;
      });
    });
  }

  const navAnchors = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));
  const observedSections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navAnchors.forEach((a) => {
              a.classList.toggle('active', a.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => spy.observe(sec));
  }

  /* ── CAPABILITY RADAR & LEGEND ── */
  const radarSkills = [
    { name: 'Adversary Sim', fullName: 'Adversary Simulation & Red Teaming', pct: 95, color: '#ff2e88' },
    { name: 'Malware Research', fullName: 'Malware & Payload Research (C / DLL)', pct: 88, color: '#ff6b4a' },
    { name: 'Reverse Eng', fullName: 'Reverse Engineering & Binary Triage', pct: 85, color: '#ffaa00' },
    { name: 'Python / C', fullName: 'Python, C/C++ & Go Tooling', pct: 92, color: '#ddff1a' },
    { name: 'Network / PCAP', fullName: 'Network Security & PCAP Forensics', pct: 90, color: '#00e5ff' },
    { name: 'SOC / Detection', fullName: 'Purple Team & Detection Engineering', pct: 86, color: '#3b82f6' },
    { name: 'DevSecOps', fullName: 'Docker, CI/CD & SAST/DAST Pipelines', pct: 82, color: '#b366ff' },
    { name: 'AI SecOps', fullName: 'LLM Security Automation & Guardrails', pct: 84, color: '#00f59b' },
  ];

  const legendContainer = document.getElementById('radarLegend');
  if (legendContainer) {
    legendContainer.innerHTML = radarSkills
      .map(
        (sk) => `
        <div class="radar-legend-item">
          <div class="radar-item-top">
            <span class="radar-name-wrap">
              <span class="radar-dot" style="background:${sk.color};"></span>
              <span>${sk.fullName}</span>
            </span>
            <span class="radar-pct">${sk.pct}%</span>
          </div>
          <div class="radar-track">
            <div class="radar-fill" data-width="${sk.pct}" style="background:${sk.color};"></div>
          </div>
        </div>`
      )
      .join('');
  }

  const radarCanvas = document.getElementById('radarCanvas');
  if (radarCanvas && radarCanvas.getContext) {
    const ctx = radarCanvas.getContext('2d');
    const count = radarSkills.length;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = reducedMotion ? 1 : 0;
    let animated = reducedMotion;

    function getCanvasSize() {
      return window.innerWidth <= 420 ? 250 : 320;
    }

    function drawRadar(t) {
      const cssSize = getCanvasSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (radarCanvas.width !== cssSize * dpr) {
        radarCanvas.width = cssSize * dpr;
        radarCanvas.height = cssSize * dpr;
        radarCanvas.style.width = cssSize + 'px';
        radarCanvas.style.height = cssSize + 'px';
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssSize, cssSize);

      const cx = cssSize / 2;
      const cy = cssSize / 2;
      const radius = cssSize * 0.34;
      const angles = radarSkills.map((_, i) => (i / count) * Math.PI * 2 - Math.PI / 2);

      // Concentric web rings
      for (let ring = 1; ring <= 5; ring++) {
        const frac = ring / 5;
        ctx.beginPath();
        angles.forEach((angle, idx) => {
          const x = cx + Math.cos(angle) * radius * frac;
          const y = cy + Math.sin(angle) * radius * frac;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = ring === 5 ? 'rgba(0, 229, 255, 0.32)' : 'rgba(0, 229, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Axis lines
      angles.forEach((angle) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Skill polygon
      ctx.beginPath();
      radarSkills.forEach((sk, i) => {
        const ratio = (sk.pct / 100) * t;
        const x = cx + Math.cos(angles[i]) * radius * ratio;
        const y = cy + Math.sin(angles[i]) * radius * ratio;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();

      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0.32)');
      grad.addColorStop(1, 'rgba(255, 46, 136, 0.12)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(0, 229, 255, 0.65)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Vertex nodes & labels
      const labelDist = radius + (cssSize <= 260 ? 22 : 26);
      const fontSize = cssSize <= 260 ? 9 : 10;
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      radarSkills.forEach((sk, i) => {
        const ratio = (sk.pct / 100) * t;
        const px = cx + Math.cos(angles[i]) * radius * ratio;
        const py = cy + Math.sin(angles[i]) * radius * ratio;

        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = sk.color;
        ctx.fill();
        ctx.strokeStyle = '#07090f';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const lx = cx + Math.cos(angles[i]) * labelDist;
        const ly = cy + Math.sin(angles[i]) * labelDist;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(sk.name, lx, ly);
      });

      ctx.restore();
    }

    function animateRadar() {
      if (progress < 1) {
        progress = Math.min(progress + 0.04, 1);
        drawRadar(progress);
        requestAnimationFrame(animateRadar);
      } else {
        drawRadar(1);
      }
    }

    function triggerRadarAndBars() {
      document.querySelectorAll('.radar-fill').forEach((bar) => {
        bar.style.width = bar.dataset.width + '%';
      });
      if (!animated) {
        animated = true;
        animateRadar();
      }
    }

    if (reducedMotion || !('IntersectionObserver' in window)) {
      drawRadar(1);
      triggerRadarAndBars();
    } else {
      drawRadar(0);
      const radarEl = document.getElementById('radar');
      const radarObs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            triggerRadarAndBars();
            radarObs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      if (radarEl) radarObs.observe(radarEl);
    }

    window.addEventListener('resize', () => drawRadar(animated ? 1 : progress));
  }

  /* ── GITHUB REPOSITORY EXPLORER ── */
  const fallbackRepos = [
    {
      name: 'CYBERDEMONC2-V3-WITH-AI-INTEGRATION',
      description: 'AI-integrated C2 control plane exposing Flask REST APIs to a guardrailed LLM planner.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/CYBERDEMONC2-V3-WITH-AI-INTEGRATION',
    },
    {
      name: 'demons-reveshell',
      description: 'Cross-platform Python reverse shell utility for Windows, Linux, macOS, Android, and iOS labs.',
      language: 'Python',
      stargazers_count: 2,
      forks_count: 1,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/demons-reveshell',
    },
    {
      name: 'Dll-windows-RAT',
      description: 'Low-level Windows C socket implant and DLL payload execution research artifact.',
      language: 'C',
      stargazers_count: 1,
      forks_count: 1,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/Dll-windows-RAT',
    },
    {
      name: 'exe-rce-for-windows-with-av-by-pass',
      description: 'C++ Windows execution and defense-evasion lab research project.',
      language: 'C++',
      stargazers_count: 1,
      forks_count: 1,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/exe-rce-for-windows-with-av-by-pass',
    },
    {
      name: 'DEMONS-DOMAIN',
      description: 'Go-based deception honeypot service for capturing reconnaissance and probe telemetry.',
      language: 'Go',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/DEMONS-DOMAIN',
    },
    {
      name: 'demons_firewall-gui',
      description: 'Python network firewall console with web UI, packet filtering, and traffic monitoring.',
      language: 'HTML',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/demons_firewall-gui',
    },
    {
      name: 'networksniffer-and-firewall',
      description: 'Python packet sniffer paired with configurable host firewall controls.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/networksniffer-and-firewall',
    },
    {
      name: 'oninoo-live-api-call-analys-tor',
      description: 'Live Tor Onionoo relay API collector and network reconnaissance analyzer.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/oninoo-live-api-call-analys-tor',
    },
    {
      name: 'zap-project',
      description: 'Automated DAST workflow tooling built around OWASP ZAP.',
      language: 'Python',
      stargazers_count: 1,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/zap-project',
    },
    {
      name: 'CYBERDEMONS-CTF',
      description: 'Capture The Flag challenges, utilities, and exploitation practice scripts.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/CYBERDEMONS-CTF',
    },
    {
      name: 'blueducky-with-gui',
      description: 'GUI wrapper for Bluetooth HID security testing in controlled lab assessments.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/blueducky-with-gui',
    },
    {
      name: 'ai-with-ollama',
      description: 'Local LLM experimentation and automated security assistant workflows via Ollama.',
      language: 'HTML',
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      html_url: 'https://github.com/CYBERDEMON121/ai-with-ollama',
    },
  ];

  // Supplemental descriptions for known public repos that lack GitHub description metadata
  const knownDescriptions = new Map(fallbackRepos.map((r) => [r.name, r.description]));
  Object.assign(knownDescriptions, {});
  const extraDescriptions = {
    'payload-gen': 'Python payload generation toolkit for authorized security testing.',
    'ctf-tool': 'Automated CTF helper scripts and reconnaissance utilities.',
    'CYBERDEMONC2-v2': 'Second-generation web-based C2 interface and session manager.',
    'CYBERDEMONC2_ANDROID': 'Android implant orchestration module for lab adversary simulation.',
    'demon-s_network_firewall': 'Python-based network packet filter and firewall rule engine.',
    'demon-s_rev_Clang': 'Minimal reverse shell implementation written in C.',
    'tor-middle-realy-maker': 'Shell automation for provisioning and configuring Tor middle relays.',
    'tor-onionoo_api_data_extractor': 'Web interface for inspecting Tor Onionoo relay metadata.',
    'cookie-extrator-L': 'Linux browser session and cookie forensics extraction research script.',
    'juli-ai': 'Python AI assistant prototype for automated task workflows.',
    'hand-mouse-python': 'Computer-vision gesture mouse controller built in Python.',
    'aisec': 'AI-SEC Chennai conference presentation assets and technical diagrams.',
    'Demonjokerwarrior.github.io': 'Personal cybersecurity engineering portfolio and interactive security workbench.',
  };

  function classifyRepo(repo) {
    const text = `${repo.name} ${repo.description || ''}`.toLowerCase();
    const cats = ['all'];
    if (/(c2|rat|rev|shell|payload|ctf|av-by-pass|rce|blueducky|zap|exploit|cookie|malware|aisec|cyberdemon)/.test(text)) {
      cats.push('security');
    }
    if (/(firewall|sniffer|tor|onion|honeypot|domain|network|proxy|relay)/.test(text)) {
      cats.push('network');
    }
    if (/(ai|ollama|llm|juli|agrisense|hand-mouse|sign-lang|predictor|automation)/.test(text)) {
      cats.push('ai');
    }
    return cats;
  }

  function escapeHtml(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  let allRepos = fallbackRepos;
  let activeFilter = 'security';
  let searchQuery = '';

  const repoGrid = document.getElementById('repoGrid');
  const repoStatus = document.getElementById('repoStatus');
  const repoSearch = document.getElementById('repoSearch');
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));

  function renderRepos() {
    if (!repoGrid) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = allRepos.filter((repo) => {
      if (repo.name === 'test-git') return false;
      const cats = classifyRepo(repo);
      const matchesCat = activeFilter === 'all' ? true : cats.includes(activeFilter);
      if (!matchesCat) return false;
      if (!q) return true;
      const desc = repo.description || extraDescriptions[repo.name] || knownDescriptions.get(repo.name) || '';
      return (
        repo.name.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        (repo.language || '').toLowerCase().includes(q)
      );
    });

    // Prioritize repos with stars/descriptions in non-"all" views
    const sorted = [...filtered].sort((a, b) => {
      const scoreA = (a.stargazers_count || 0) * 10 + (a.description || extraDescriptions[a.name] ? 3 : 0) + (a.fork ? -5 : 0);
      const scoreB = (b.stargazers_count || 0) * 10 + (b.description || extraDescriptions[b.name] ? 3 : 0) + (b.fork ? -5 : 0);
      return scoreB - scoreA;
    });

    const visible = sorted.slice(0, activeFilter === 'all' && !q ? 12 : 9);

    if (!visible.length) {
      repoGrid.innerHTML =
        '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-muted);">No matching repositories found for that filter.</div>';
      return;
    }

    repoGrid.innerHTML = visible
      .map((repo) => {
        const desc =
          repo.description ||
          extraDescriptions[repo.name] ||
          knownDescriptions.get(repo.name) ||
          'Security & engineering repository on GitHub.';
        const lang = repo.language || 'Code';
        return `
          <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener" class="repo-card">
            <div>
              <div class="repo-title">${escapeHtml(repo.name)}</div>
              <p class="repo-desc" style="margin-top:6px;">${escapeHtml(desc)}</p>
            </div>
            <div class="repo-meta">
              <span class="repo-lang"><span class="radar-dot" style="width:7px;height:7px;background:var(--cyan);"></span> ${escapeHtml(lang)}</span>
              <span>★ ${repo.stargazers_count || 0} &nbsp;·&nbsp; Forks: ${repo.forks_count || 0}</span>
            </div>
          </a>`;
      })
      .join('');
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'security';
      filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderRepos();
    });
  });

  if (repoSearch) {
    repoSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderRepos();
    });
  }

  async function syncGitHubRepos() {
    renderRepos();
    try {
      const resp = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        allRepos = data;
        renderRepos();
        if (repoStatus) {
          repoStatus.textContent = `Live synced ${data.length} public repositories from github.com/${GITHUB_USERNAME}`;
        }
      }
    } catch (_) {
      if (repoStatus) {
        repoStatus.textContent = `Showing curated repositories from github.com/${GITHUB_USERNAME}`;
      }
    }
  }
  syncGitHubRepos();

  /* ── CERTIFICATE LIGHTBOX ── */
  const certModal = document.getElementById('certModal');
  const certModalImg = document.getElementById('certModalImg');
  const certModalTitle = document.getElementById('certModalTitle');
  const closeCertModal = document.getElementById('closeCertModal');

  function openCert(src, title) {
    if (!certModal || !certModalImg) return;
    certModalImg.src = src;
    certModalImg.alt = title || 'Certificate Preview';
    if (certModalTitle) certModalTitle.textContent = title || 'Certificate Preview';
    certModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCert() {
    if (!certModal) return;
    certModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-cert-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCert(btn.dataset.certSrc, btn.dataset.certTitle);
    });
  });

  if (closeCertModal) closeCertModal.addEventListener('click', closeCert);
  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) closeCert();
    });
  }

  /* ── LIVE TRYHACKME BADGE ENHANCEMENT (SAFE FALLBACK) ── */
  const thmSlot = document.getElementById('thmBadgeSlot');
  if (thmSlot && navigator.onLine) {
    const thmUrl = 'https://tryhackme.com/api/v2/badges/public-profile?userPublicId=3252070';
    fetch(thmUrl, { mode: 'no-cors' })
      .then(() => {
        const iframe = document.createElement('iframe');
        iframe.src = thmUrl;
        iframe.title = 'TryHackMe Public Profile Badge for Demonwarrior121';
        iframe.className = 'thm-badge-iframe';
        iframe.loading = 'lazy';
        thmSlot.innerHTML = '';
        thmSlot.appendChild(iframe);
      })
      .catch(() => {
        // Keep clean dark verified profile fallback pill
      });
  }

  /* ── COPY BUTTONS & CONTACT FORM ── */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const original = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = '✓ Copied';
      } catch (_) {
        btn.textContent = '✓ Ready';
      }
      setTimeout(() => {
        btn.innerHTML = original;
      }, 1800);
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const message = document.getElementById('contactMessage').value.trim();

      const subject = encodeURIComponent(`[Portfolio] ${topic} — ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nTopic: ${topic}\n\n${message}`);
      const mailto = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

      try {
        await navigator.clipboard.writeText(`To: ${CONTACT_EMAIL}\nSubject: [Portfolio] ${topic} — ${name}\nFrom: ${email}\n\n${message}`);
      } catch (_) {
        // Ignore clipboard errors if blocked by browser policy
      }

      if (formStatus) {
        formStatus.textContent = 'Opening email client (message also copied to clipboard).';
      }
      window.location.href = mailto;
    });
  }

  /* ── INTERACTIVE PORTFOLIO CLI MODAL (Ctrl+K) ── */
  const cliModal = document.getElementById('cliModal');
  const cliOutput = document.getElementById('cliOutput');
  const cliForm = document.getElementById('cliForm');
  const cliInput = document.getElementById('cliInput');
  const openCliBtn = document.getElementById('openCliBtn');
  const openCliMobile = document.getElementById('openCliMobile');
  const closeCliBtn = document.getElementById('closeCliBtn');

  function appendCliLine(text, cls = '') {
    if (!cliOutput) return;
    const div = document.createElement('div');
    div.className = 'line ' + cls;
    div.textContent = text;
    cliOutput.appendChild(div);
    cliOutput.scrollTop = cliOutput.scrollHeight;
  }

  function initCliBanner() {
    if (!cliOutput || cliOutput.dataset.init) return;
    cliOutput.dataset.init = '1';
    appendCliLine('Balaji G (CYBERDEMON121) — Security Engineering Portfolio CLI', 'ok');
    appendCliLine('Type "help" for available commands or "exit" to close.');
  }

  function openCli() {
    if (!cliModal) return;
    initCliBanner();
    cliModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (mobileMenu) mobileMenu.classList.remove('open');
    setTimeout(() => cliInput && cliInput.focus(), 40);
  }

  function closeCli() {
    if (!cliModal) return;
    cliModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (openCliBtn) openCliBtn.addEventListener('click', openCli);
  if (openCliMobile) openCliMobile.addEventListener('click', openCli);
  if (closeCliBtn) closeCliBtn.addEventListener('click', closeCli);
  if (cliModal) {
    cliModal.addEventListener('click', (e) => {
      if (e.target === cliModal) closeCli();
    });
  }

  const cliTargets = {
    owasp: 'owasp-hunting.html',
    red: 'pay.html',
    blue: 'paywinblue.html',
    cybpher: 'cybpher.html',
    ctf: 'ctf-final-with-dragon.html',
    slides: 'aisec.html',
    tracker: 'progress.html',
    writeups: 'gal.html',
    mcp: 'mcp-transport-simulation.html',
    bsftpdf: 'mcp-bsft-architecture-brief.pdf',
    old: 'https://cyberdemon121.github.io/portfolio/',
    resume: 'resume.pdf',
  };

  function runCliCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    appendCliLine(`guest@cyberdemon:~$ ${input}`, 'cmd');

    const [cmd, arg] = input.toLowerCase().split(/\s+/, 2);
    switch (cmd) {
      case 'help':
        appendCliLine('Commands: whoami | skills | certs | projects | speaking | contact | open <tool> | clear | exit');
        appendCliLine('Tools for open: owasp, red, blue, cybpher, ctf, mcp, bsftpdf, old, slides, tracker, writeups, resume');
        break;
      case 'whoami':
        appendCliLine('Balaji G (@CYBERDEMON121) — Red Team & Purple Team Specialist | Coimbatore, India');
        appendCliLine('B.Sc. Computer Science with Cyber Security (2026) | CompTIA Security+');
        break;
      case 'skills':
        appendCliLine('Languages: C, C++, Python (Flask, SocketIO), Go, JS/TS, Bash, PowerShell');
        appendCliLine('Security: Red Teaming, Windows Internals, PCAP Forensics, YARA, DevSecOps, LLM Guardrails');
        break;
      case 'certs':
        appendCliLine('[✓] CompTIA Security+');
        appendCliLine('[✓] Certified Cyber Security Educator Professional (RedTeam Leaders)');
        appendCliLine('[✓] Certified Ethical Hacker & Bug Bounty Hunter (Cyfotec)');
        appendCliLine('[✓] TryHackMe: Jr Pentester (THM-7QKM9ZZXOY), Offensive Pentesting (THM-MFSHBSYQNM), Red Teaming (THM-YMU9ENHFEB)');
        appendCliLine('[✓] Honors: 3rd Place Int\'l CTF · Top 10 TN Police Hackathon 2025 · Top 100 OffSec Art of Hacking');
        break;
      case 'projects':
        appendCliLine('1. CYBERDEMONC2-V3-WITH-AI-INTEGRATION (Python / Flask / MinGW / Guardrailed LLM)');
        appendCliLine('2. demons_firewall-gui (Python / Bootstrap Packet Filtering Console)');
        appendCliLine('3. Dll-windows-RAT (C / Win32 Socket & Payload Research)');
        appendCliLine('4. DEMONS-DOMAIN (Go / Deception Honeypot)');
        appendCliLine('5. demons-reveshell (Python / Cross-Platform Reverse Shell Suite)');
        break;
      case 'speaking':
        appendCliLine('Speaker — AI-SEC Community Chennai Chapter (Oct 2026)');
        appendCliLine('Topic: Autonomous AI Agents in Offensive Security / Modular LLM Security Automation');
        appendCliLine('Run "open slides" to view aisec.html.');
        break;
      case 'contact':
        appendCliLine(`Email: ${CONTACT_EMAIL} | Phone: +91 76048 44121`);
        appendCliLine('GitHub: https://github.com/CYBERDEMON121/ | LinkedIn: /in/cyber-demon-4313932b7');
        break;
      case 'open':
        if (arg && cliTargets[arg]) {
          appendCliLine(`Opening ${cliTargets[arg]}...`, 'ok');
          window.location.href = cliTargets[arg];
        } else {
          appendCliLine('Usage: open <owasp|red|blue|cybpher|ctf|mcp|bsftpdf|old|slides|tracker|writeups|resume>');
        }
        break;
      case 'clear':
        cliOutput.innerHTML = '';
        break;
      case 'exit':
      case 'quit':
        closeCli();
        break;
      default:
        appendCliLine(`Unknown command: "${input}". Type "help" for commands.`);
    }
  }

  if (cliForm) {
    cliForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cliInput) return;
      runCliCommand(cliInput.value);
      cliInput.value = '';
    });
  }

  /* ── GLOBAL KEYBOARD SHORTCUTS (Ctrl+K, ESC, Konami) ── */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIdx = 0;

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cliModal && cliModal.classList.contains('open')) closeCli();
      else openCli();
      return;
    }

    if (e.key === 'Escape') {
      closeCert();
      closeCli();
      return;
    }

    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      return;
    }

    const expected = KONAMI[konamiIdx];
    if (e.key === expected || e.key.toLowerCase() === expected) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        openCli();
        appendCliLine('--- KONAMI OVERRIDE DETECTED ---', 'ok');
        appendCliLine('flag{c0ns0l3_w4rr10r_f0und_m3}', 'ok');
      }
    } else {
      konamiIdx = 0;
    }
  });
})();
