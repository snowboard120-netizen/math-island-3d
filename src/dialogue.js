  // =========================================================================
  // 3. RPG DIALOGUE & SVG PORTRAITS
  // =========================================================================
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }

  const NPC_PORTRAITS = {
    eirin: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-eirin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-eirin)"/>
      <circle cx="52" cy="14" r="2" fill="#fef08a" opacity="0.9"/>
      <circle cx="12" cy="18" r="1.5" fill="#bae6fd" opacity="0.8"/>
      <path d="M13 44 C13 24 20 12 32 12 C44 12 51 24 51 44 L48 56 L16 56 Z" fill="#1e3a8a"/>
      <path d="M16 64 C17 50 23 46 32 46 C41 46 47 50 48 64 Z" fill="#1e40af"/>
      <path d="M24 46 L32 55 L40 46" fill="#fef08a" opacity="0.9"/>
      <ellipse cx="32" cy="34" rx="14" ry="13.5" fill="#ffe6d5"/>
      <path d="M18 32 C19 19 25 14 32 14 C39 14 45 19 46 32 C43 26 39 24 36 27 C33 23 29 22 26 27 C23 24 20 26 18 32 Z" fill="#312e81"/>
      <path d="M24 29 C25 27 28 27 29 29" stroke="#312e81" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M35 29 C36 27 39 27 40 29" stroke="#312e81" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="26.5" cy="34.5" rx="3" ry="3.4" fill="#1e3a8a"/>
      <ellipse cx="37.5" cy="34.5" rx="3" ry="3.4" fill="#1e3a8a"/>
      <circle cx="25.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="27.8" cy="35.6" r="0.6" fill="#7dd3fc"/>
      <circle cx="38.8" cy="35.6" r="0.6" fill="#7dd3fc"/>
      <ellipse cx="22.2" cy="38.8" rx="2.6" ry="1.3" fill="#fda4af" opacity="0.58"/>
      <ellipse cx="41.8" cy="38.8" rx="2.6" ry="1.3" fill="#fda4af" opacity="0.58"/>
      <path d="M29.2 40.2 Q32 42.6 34.8 40.2" stroke="#b45309" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <polygon points="44,18 45.6,22.2 50,22.6 46.6,25.4 47.6,29.6 44,27.2 40.4,29.6 41.4,25.4 38,22.6 42.4,22.2" fill="#fde047" stroke="#f59e0b" stroke-width="0.9"/>
    </svg>`,
    zixuan: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-zixuan" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-zixuan)"/>
      <path d="M14 42 C14 23 21 13 32 13 C43 13 50 23 50 42 L48 54 L16 54 Z" fill="#451a03"/>
      <path d="M15 64 C17 50 23 46 32 46 C41 46 47 50 49 64 Z" fill="#d97706"/>
      <path d="M19 49 Q32 56 45 49 L45 56 Q32 62 19 56 Z" fill="#fef3c7"/>
      <ellipse cx="32" cy="34" rx="13.8" ry="13.2" fill="#f9d8c0"/>
      <path d="M18 30 C19 18 25 14 32 14 C39 14 45 18 46 30 C43 24 38 24 35 28 C32 23 27 23 24 28 C21 25 19 26 18 30 Z" fill="#78350f"/>
      <path d="M20 22 Q32 17 44 22" stroke="#fde047" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <polygon points="32,16.5 34.4,20.2 32,23.8 29.6,20.2" fill="#38bdf8" stroke="#fef08a" stroke-width="1"/>
      <ellipse cx="26.5" cy="34.5" rx="2.9" ry="3.2" fill="#451a03"/>
      <ellipse cx="37.5" cy="34.5" rx="2.9" ry="3.2" fill="#451a03"/>
      <circle cx="25.5" cy="33.3" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.3" r="1.1" fill="#fff"/>
      <ellipse cx="22.3" cy="38.5" rx="2.5" ry="1.2" fill="#fb7185" opacity="0.45"/>
      <ellipse cx="41.7" cy="38.5" rx="2.5" ry="1.2" fill="#fb7185" opacity="0.45"/>
      <path d="M28.8 40 Q32 42.8 35.2 40" stroke="#92400e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>`,
    qingxue: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-qingxue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-qingxue)"/>
      <circle cx="14" cy="14" r="1.8" fill="#e0f2fe" opacity="0.9"/>
      <circle cx="50" cy="18" r="1.4" fill="#fff" opacity="0.85"/>
      <path d="M12 48 C12 22 20 11 32 11 C44 11 52 22 52 48 L48 58 L16 58 Z" fill="#bae6fd"/>
      <path d="M16 64 C18 50 23 46 32 46 C41 46 46 50 48 64 Z" fill="#0369a1"/>
      <path d="M24 47 L32 54 L40 47" fill="#e0f2fe"/>
      <ellipse cx="32" cy="34" rx="13.8" ry="13.2" fill="#fff1ec"/>
      <path d="M18 32 C18 18 24 13 32 13 C40 13 46 18 46 32 C42 25 38 24 34 27 C31 22 27 23 23 27 C20 26 19 28 18 32 Z" fill="#e0f2fe"/>
      <path d="M20 19 L25 22 L20 25 Z" fill="#38bdf8"/>
      <path d="M26 19 L21 22 L26 25 Z" fill="#7dd3fc"/>
      <circle cx="23" cy="22" r="1.6" fill="#fff"/>
      <ellipse cx="26.5" cy="34.5" rx="3" ry="3.3" fill="#0284c7"/>
      <ellipse cx="37.5" cy="34.5" rx="3" ry="3.3" fill="#0284c7"/>
      <circle cx="25.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="27.6" cy="35.6" r="0.6" fill="#bae6fd"/>
      <circle cx="38.6" cy="35.6" r="0.6" fill="#bae6fd"/>
      <ellipse cx="22" cy="38.6" rx="2.6" ry="1.3" fill="#f9a8d4" opacity="0.58"/>
      <ellipse cx="42" cy="38.6" rx="2.6" ry="1.3" fill="#f9a8d4" opacity="0.58"/>
      <path d="M29.4 40.3 Q32 42.1 34.6 40.3" stroke="#be123c" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    </svg>`,
    yaoxing: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-yaoxing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-yaoxing)"/>
      <path d="M13 43 C13 23 21 13 32 13 C43 13 51 23 51 43 L48 54 L16 54 Z" fill="#9a3412"/>
      <path d="M15 64 C17 50 23 46 32 46 C41 46 47 50 49 64 Z" fill="#292524"/>
      <path d="M26 47 L32 54 L38 47" fill="#f59e0b"/>
      <ellipse cx="32" cy="34.5" rx="13.8" ry="13.2" fill="#ffe1cd"/>
      <path d="M18 32 C18 19 25 14 32 14 C39 14 46 19 46 32 C43 27 38 25 35 28 C32 23 27 24 24 28 C21 25 19 27 18 32 Z" fill="#c2410c"/>
      <rect x="19" y="20" width="26" height="4" rx="2" fill="#78350f"/>
      <circle cx="26" cy="22" r="5" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>
      <circle cx="38" cy="22" r="5" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>
      <circle cx="26" cy="22" r="3" fill="#38bdf8"/>
      <circle cx="38" cy="22" r="3" fill="#38bdf8"/>
      <circle cx="24.8" cy="20.9" r="1" fill="#fff"/>
      <circle cx="36.8" cy="20.9" r="1" fill="#fff"/>
      <ellipse cx="26.5" cy="35" rx="2.9" ry="3.2" fill="#431407"/>
      <ellipse cx="37.5" cy="35" rx="2.9" ry="3.2" fill="#431407"/>
      <circle cx="25.5" cy="33.8" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.8" r="1.1" fill="#fff"/>
      <ellipse cx="22.3" cy="39" rx="2.5" ry="1.2" fill="#fb7185" opacity="0.48"/>
      <ellipse cx="41.7" cy="39" rx="2.5" ry="1.2" fill="#fb7185" opacity="0.48"/>
      <path d="M28.5 40.5 Q32 43.4 35.5 40.5" stroke="#9a3412" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>`,
    hailan: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-hailan" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-hailan)"/>
      <circle cx="50" cy="14" r="2.2" fill="#cffafe" opacity="0.6"/>
      <circle cx="15" cy="22" r="1.4" fill="#cffafe" opacity="0.5"/>
      <path d="M12 48 C12 22 20 12 32 12 C44 12 52 22 52 48 L48 58 L16 58 Z" fill="#0891b2"/>
      <path d="M15 64 C17 50 23 46 32 46 C41 46 47 50 49 64 Z" fill="#f8fafc"/>
      <path d="M19 49 L32 58 L45 49 L41 46 L32 53 L23 46 Z" fill="#0284c7"/>
      <ellipse cx="32" cy="34" rx="13.8" ry="13.2" fill="#ffece0"/>
      <path d="M18 31 C18 18 25 13 32 13 C39 13 46 18 46 31 C42 25 38 23 35 27 C31 22 27 23 24 27 C21 24 19 27 18 31 Z" fill="#155e75"/>
      <circle cx="42" cy="24" r="3" fill="#fef9c3" stroke="#f472b6" stroke-width="1"/>
      <circle cx="41.2" cy="23.2" r="0.9" fill="#fff"/>
      <ellipse cx="26.5" cy="34.5" rx="3" ry="3.3" fill="#0e7490"/>
      <ellipse cx="37.5" cy="34.5" rx="3" ry="3.3" fill="#0e7490"/>
      <circle cx="25.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.2" r="1.1" fill="#fff"/>
      <ellipse cx="22.1" cy="38.7" rx="2.6" ry="1.3" fill="#fda4af" opacity="0.56"/>
      <ellipse cx="41.9" cy="38.7" rx="2.6" ry="1.3" fill="#fda4af" opacity="0.56"/>
      <path d="M29 40.2 Q32 42.6 35 40.2" stroke="#be123c" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    </svg>`,
    yuchen: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-yuchen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b0764"/><stop offset="100%" stop-color="#6366f1"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-yuchen)"/>
      <circle cx="14" cy="14" r="1.5" fill="#fde047"/>
      <circle cx="50" cy="16" r="1.8" fill="#e9d5ff"/>
      <path d="M13 46 C13 22 21 12 32 12 C43 12 51 22 51 46 L48 56 L16 56 Z" fill="#4c1d95"/>
      <path d="M16 64 C18 50 23 46 32 46 C41 46 46 50 48 64 Z" fill="#312e81"/>
      <circle cx="32" cy="51.5" r="3" fill="#fde047"/>
      <ellipse cx="32" cy="34" rx="13.8" ry="13.2" fill="#feeae0"/>
      <path d="M18 32 C18 18 24 13 32 13 C40 13 46 18 46 32 C42 26 38 24 35 28 C31 22 27 23 23 28 C20 25 19 27 18 32 Z" fill="#ddd6fe"/>
      <path d="M29 17 A5 5 0 1 0 36 17 A4 4 0 1 1 29 17 Z" fill="#fde047"/>
      <ellipse cx="26.5" cy="34.5" rx="3" ry="3.3" fill="#5b21b6"/>
      <ellipse cx="37.5" cy="34.5" rx="3" ry="3.3" fill="#5b21b6"/>
      <circle cx="25.5" cy="33.2" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="33.2" r="1.1" fill="#fff"/>
      <ellipse cx="22.1" cy="38.6" rx="2.5" ry="1.2" fill="#f9a8d4" opacity="0.52"/>
      <ellipse cx="41.9" cy="38.6" rx="2.5" ry="1.2" fill="#f9a8d4" opacity="0.52"/>
      <path d="M29.4 40.3 Q32 42.1 34.6 40.3" stroke="#7e22ce" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    </svg>`,
    fairy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-fairy" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#ec4899"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-fairy)"/>
      <ellipse cx="14" cy="36" rx="9" ry="13" transform="rotate(-24 14 36)" fill="#e0f2fe" opacity="0.72"/>
      <ellipse cx="50" cy="36" rx="9" ry="13" transform="rotate(24 50 36)" fill="#e0f2fe" opacity="0.72"/>
      <path d="M16 64 C18 51 24 47 32 47 C40 47 46 51 48 64 Z" fill="#f472b6"/>
      <ellipse cx="32" cy="34" rx="13.5" ry="12.8" fill="#fff1e8"/>
      <path d="M18 31 C19 18 25 13 32 13 C39 13 45 18 46 31 C42 25 38 24 34 27 C31 22 27 23 23 27 C20 24 19 27 18 31 Z" fill="#fde047"/>
      <circle cx="32" cy="14" r="2.2" fill="#fff"/>
      <ellipse cx="26.5" cy="34.2" rx="3" ry="3.4" fill="#0284c7"/>
      <ellipse cx="37.5" cy="34.2" rx="3" ry="3.4" fill="#0284c7"/>
      <circle cx="25.5" cy="33" r="1.15" fill="#fff"/>
      <circle cx="36.5" cy="33" r="1.15" fill="#fff"/>
      <ellipse cx="22.1" cy="38.2" rx="2.7" ry="1.35" fill="#fb7185" opacity="0.62"/>
      <ellipse cx="41.9" cy="38.2" rx="2.7" ry="1.35" fill="#fb7185" opacity="0.62"/>
      <path d="M29 39.8 Q32 42.6 35 39.8" stroke="#be185d" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <polygon points="50,14 51.3,17.2 54.6,17.5 52,19.6 52.8,22.8 50,21 47.2,22.8 48,19.6 45.4,17.5 48.7,17.2" fill="#fef08a"/>
    </svg>`,
    mage: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-mage" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bg-mage)"/>
      <path d="M16 64 C18 50 23 46 32 46 C41 46 46 50 48 64 Z" fill="#1d4ed8"/>
      <path d="M24 47 L32 54 L40 47" fill="#fde047"/>
      <ellipse cx="32" cy="36" rx="13.5" ry="12.6" fill="#ffe6d5"/>
      <path d="M19 32 C20 26 24 23 32 23 C40 23 44 26 45 32" fill="#1e293b"/>
      <ellipse cx="32" cy="24" rx="22" ry="5.2" fill="#1d4ed8" stroke="#fde047" stroke-width="1.4"/>
      <path d="M17 24 L32 4 L46 24 Z" fill="#1e40af"/>
      <polygon points="32,12 33.4,15.6 37.2,15.8 34.2,18 35.2,21.6 32,19.6 28.8,21.6 29.8,18 26.8,15.8 30.6,15.6" fill="#fde047"/>
      <ellipse cx="26.5" cy="36" rx="2.9" ry="3.2" fill="#0f172a"/>
      <ellipse cx="37.5" cy="36" rx="2.9" ry="3.2" fill="#0f172a"/>
      <circle cx="25.5" cy="34.8" r="1.1" fill="#fff"/>
      <circle cx="36.5" cy="34.8" r="1.1" fill="#fff"/>
      <ellipse cx="22.3" cy="39.8" rx="2.5" ry="1.2" fill="#fda4af" opacity="0.55"/>
      <ellipse cx="41.7" cy="39.8" rx="2.5" ry="1.2" fill="#fda4af" opacity="0.55"/>
      <path d="M29 41.3 Q32 43.8 35 41.3" stroke="#92400e" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`
  };

  let dialogueQueue = [], dialogueOnDone = null;
  const uiDlgBox=document.getElementById('dialogue-box'), uiDlgAv=document.getElementById('dlg-avatar'),
        uiDlgName=document.getElementById('dlg-name'), uiDlgText=document.getElementById('dlg-text');
  function playDialogue(lines, onDone = null) { dialogueQueue = lines.slice(); dialogueOnDone = onDone; advanceDialogue(); }
  function advanceDialogue() {
    if (dialogueQueue.length === 0) { uiDlgBox.classList.remove('show'); if (dialogueOnDone) { const cb=dialogueOnDone; dialogueOnDone=null; cb(); } return; }
    const line = dialogueQueue.shift();
    const pName = typeof getPlayerName === 'function' ? getPlayerName() : L('小魔法師', 'Young Mage');
    const rawText = isEN() ? (line.en || line.zh || '') : (line.zh || line.en || '');
    uiDlgAv.innerHTML = (line.portraitId && NPC_PORTRAITS[line.portraitId]) ? NPC_PORTRAITS[line.portraitId] : escapeHtml(line.avatar || '✨');
    uiDlgBox.style.setProperty('--dlg-accent', line.accent || '#fde047');
    uiDlgName.textContent = isEN() ? (line.nameEn || line.nameZh || '') : (line.nameZh || line.nameEn || '');
    uiDlgText.textContent = rawText.replace(/\{player\}/g, pName);
    document.getElementById('dlg-next').textContent = L('繼續 ▶', 'Next ▶');
    uiDlgBox.classList.remove('show');
    void uiDlgBox.offsetWidth;
    uiDlgBox.classList.add('show');
    if (typeof sfx.talk === 'function') sfx.talk(line.pitch || 600);
    else sfx.tone(620, 0.07, 'sine', 0.08);
  }
  document.getElementById('dlg-next').onclick = advanceDialogue;
