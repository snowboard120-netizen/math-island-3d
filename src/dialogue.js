  // =========================================================================
  // 3. RPG DIALOGUE
  // =========================================================================
  let dialogueQueue = [], dialogueOnDone = null;
  const uiDlgBox=document.getElementById('dialogue-box'), uiDlgAv=document.getElementById('dlg-avatar'),
        uiDlgName=document.getElementById('dlg-name'), uiDlgText=document.getElementById('dlg-text');
  function playDialogue(lines, onDone = null) { dialogueQueue = lines.slice(); dialogueOnDone = onDone; advanceDialogue(); }
  function advanceDialogue() {
    if (dialogueQueue.length === 0) { uiDlgBox.classList.remove('show'); if (dialogueOnDone) { const cb=dialogueOnDone; dialogueOnDone=null; cb(); } return; }
    const line = dialogueQueue.shift();
    uiDlgAv.textContent = line.avatar;
    uiDlgName.textContent = isEN() ? line.nameEn : line.nameZh;
    uiDlgText.textContent = isEN() ? line.en : line.zh;
    document.getElementById('dlg-next').textContent = L('繼續 ▶', 'Next ▶');
    uiDlgBox.classList.add('show'); sfx.tone(620, 0.07, 'sine', 0.08);
  }
  document.getElementById('dlg-next').onclick = advanceDialogue;

