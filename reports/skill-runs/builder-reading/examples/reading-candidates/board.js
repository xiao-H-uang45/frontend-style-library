/* Candidate-only interactions. No persistence, network, or reward logic. */
(() => {
  'use strict';
  const BASE_PAGE = 128;
  const TOTAL = 240;
  const BASE_TODAY = 18;
  function validatePage(raw, current = BASE_PAGE) {
    if (!/^\d+$/.test(String(raw))) return { ok: false, error: '请输入整数页码。' };
    const page = Number(raw);
    if (!Number.isSafeInteger(page) || page < current || page > TOTAL) {
      return { ok: false, error: `请输入 ${current}–${TOTAL} 之间的页码。` };
    }
    return { ok: true, page, percent: Math.round(page / TOTAL * 100), today: BASE_TODAY + page - BASE_PAGE };
  }
  // Export only for local, browser-free logic checks; no dependencies.
  if (typeof module !== 'undefined' && module.exports) module.exports = { validatePage };
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-direction]').forEach(card => {
    let current = BASE_PAGE;
    const trigger = card.querySelector('.record-trigger');
    const zone = card.querySelector('.record-zone');
    const id = card.dataset.direction;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `zone-${id}`);
    zone.id = `zone-${id}`;
    function close() {
      zone.replaceChildren(); trigger.hidden = false; trigger.setAttribute('aria-expanded', 'false'); trigger.focus();
    }
    trigger.addEventListener('click', () => {
      trigger.hidden = true; trigger.setAttribute('aria-expanded', 'true');
      zone.innerHTML = `<form class="record-form"><label for="page-${id}">本次读到第几页？</label><input id="page-${id}" name="page" type="number" min="${current}" max="${TOTAL}" step="1" value="${current}" required aria-describedby="status-${id}"><div class="record-actions"><button class="save" type="submit">保存演示</button><button class="cancel" type="button">取消</button></div><p class="record-status" id="status-${id}" role="status">当前第 ${current} 页 · 刷新会重置</p></form>`;
      const form = zone.querySelector('form');
      const input = form.querySelector('input');
      form.querySelector('.cancel').addEventListener('click', close);
      form.addEventListener('submit', event => {
        event.preventDefault();
        const result = validatePage(input.value, current);
        if (!result.ok) { form.querySelector('[role="status"]').textContent = result.error; input.focus(); return; }
        current = result.page;
        card.querySelector('[data-page]').textContent = `${current} / ${TOTAL} 页`;
        card.querySelector('[data-percent]').textContent = `${result.percent}%`;
        card.querySelector('[data-today]').textContent = result.today;
        card.querySelector('progress').value = current;
        close();
        const status = document.createElement('p'); status.className = 'record-status'; status.setAttribute('role', 'status');
        status.textContent = `已记录至第 ${current} 页${current === TOTAL ? ' · 本书读完啦' : ''}。仅本候选演示，刷新重置。`;
        zone.append(status);
      });
      input.focus(); input.select();
    });
  });
  document.querySelector('#preference-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const preferences = Object.fromEntries(new FormData(event.currentTarget).entries());
    const payload = { schemaVersion: 1, exploration: 'gameboy-reading', version: '0.2.0', mainVisualConfirmed: false, purpose: 'preference-record-only', preferences };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'reading-visual-preferences.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.querySelector('#preference-status').textContent = '已请求下载偏好文件。此记录不代表主视觉确认；请另行明确你希望继续深化的方向。';
  });
})();
