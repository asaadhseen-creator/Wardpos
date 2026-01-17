/* ===== forecasting.js ===== */
// 🔮 Abu Adam AI Forecaster (Stable + Ward-safe)
const Forecaster = {
  config: {
    analysisPeriodDays: 30,
    alertThresholdDays: 7,
    warnThresholdDays: 15,
    minSoldQty: 0.5,
  },

  
  _safePing(msg){
    try{

      if (window.AI_Agent && typeof AI_Agent.bubble === 'function') { AI_Agent.bubble(msg); return; }
      if (window.Toast && typeof Toast.show === 'function') { Toast.show(msg); return; }

      console.log('[Forecaster]', msg);
    }catch(e){}
  },
_toDate(x) {
    if (!x) return null;
    if (typeof x === 'number') return new Date(x);
    if (typeof x === 'string') {
      const s = x.includes('T') ? x : x.replace(' ', 'T');
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d;
    }
    const d2 = new Date(x);
    return isNaN(d2.getTime()) ? null : d2;
  },

  analyze() {
    const products = (Data?.state?.products || []).slice();
    const invoices = (Data?.state?.invoices || []).slice();

    const now = new Date();
    const startDate = new Date(now.getTime());
    startDate.setDate(startDate.getDate() - this.config.analysisPeriodDays);

    const salesMap = Object.create(null);

    for (const inv of invoices) {
      if (!inv) continue;
      if (inv.type !== 'sale') continue;

      const d = this._toDate(inv.date || inv.t || inv.time);
      if (!d || d < startDate) continue;

      const items = inv.items || inv.lines || [];
      for (const it of items) {
        const qty = parseFloat(it.qty ?? it.q ?? 0) || 0;
        if (qty <= 0) continue;

        const key = (it.pid || it.prodId || it.productId || it.id)
          ? String(it.pid || it.prodId || it.productId || it.id)
          : (it.name || '');
        if (!key) continue;

        salesMap[key] = (salesMap[key] || 0) + qty;
      }
    }

    const predictions = [];

    for (const p of products) {
      if (!p) continue;

      const currentQty = parseFloat(p.qty ?? p.stock ?? 0) || 0;
      const pid = p.id != null ? String(p.id) : null;

      const soldQty = (pid && salesMap[pid]) ? salesMap[pid] : (salesMap[p.name] || 0);
      if (soldQty < this.config.minSoldQty) continue;

      const dailyVelocity = soldQty / this.config.analysisPeriodDays;
      const daysLeft = dailyVelocity > 0 ? (currentQty / dailyVelocity) : 999999;

      let status = 'safe';
      if (currentQty <= 0) status = 'out';
      else if (daysLeft <= this.config.alertThresholdDays) status = 'critical';
      else if (daysLeft <= this.config.warnThresholdDays) status = 'warning';

      if (status === 'safe') continue;

      predictions.push({
        id: pid || p.id,
        name: p.name,
        cat: p.cat || p.category || '',
        currentQty,
        dailyVelocity: App.round ? App.round(dailyVelocity) : Math.round(dailyVelocity * 100) / 100,
        daysLeft: status === 'out' ? 0 : Math.max(0, Math.floor(daysLeft)),
        status,
        soldLast30: soldQty
      });
    }

    return predictions.sort((a, b) => (a.daysLeft - b.daysLeft));
  },

  _ensureModal() {
    let dlg = document.getElementById('forecastModal');
    if (dlg) return dlg;

    dlg = document.createElement('dialog');
    dlg.id = 'forecastModal';
    dlg.style.width = '95%';
    dlg.style.maxWidth = '700px';
    dlg.style.border = '1px solid var(--gold)';
    dlg.style.borderRadius = '20px';
    dlg.style.background = 'var(--panel)';
    dlg.style.padding = '0';
    dlg.innerHTML = `
      <div style="padding:14px 14px 10px 14px; border-bottom:1px solid var(--border-color); display:flex; align-items:center; justify-content:space-between;">
        <div style="font-weight:800; color:var(--blue)">🔮 التنبؤ بالطلب الذكي</div>
        <button class="btn-icon" onclick="document.getElementById('forecastModal').close()">✖</button>
      </div>
      <div id="forecastBody" style="padding:14px;"></div>
    `;
    document.body.appendChild(dlg);
    return dlg;
  },

  // escape for single-quoted JS strings inside onclick="..."
  _escJs(s) {
    return String(s ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\n/g, ' ')
      .replace(/\r/g, ' ');
  },

  showReport() {
    const raw = this.analyze();
    const dlg = this._ensureModal();
    const body = dlg.querySelector('#forecastBody');

    const ui = this._ui || (this._ui = { q: '', sort: 'days', filter: 'all' });
    const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));

    const counts = {
      total: raw.length,
      critical: raw.filter(x => x.status === 'critical').length,
      warning: raw.filter(x => x.status === 'warning').length,
      out: raw.filter(x => x.status === 'out').length,
    };

    body.innerHTML = `
      <style>
        .fc-wrap{direction:rtl;color:var(--text-main);font-family:system-ui}
        .fc-top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:10px}
        .fc-stats{display:flex;gap:8px;flex-wrap:wrap;font-size:.82rem}
        .fc-pill{padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05)}
        .fc-controls{display:grid;grid-template-columns:1fr 170px;gap:10px;margin-bottom:10px}
        .fc-in{width:100%;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.2);color:#fff;outline:none}
        .fc-select{width:100%;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.2);color:#fff;outline:none}
        .fc-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
        .fc-chip{cursor:pointer;user-select:none;padding:7px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);font-size:.82rem;color:#ddd}
        .fc-chip.on{border-color:var(--gold);background:rgba(245,158,11,.12);color:#fff}
        .fc-list{display:flex;flex-direction:column;gap:10px}
        .fc-row{display:flex;gap:10px;align-items:stretch;justify-content:space-between;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.04);border-radius:16px;padding:12px}
        .fc-title{font-weight:900}
        .fc-meta{margin-top:4px;color:var(--text-sub);font-size:.82rem}
        .fc-right{display:flex;flex-direction:column;gap:8px;align-items:flex-end;justify-content:center;min-width:120px}
        .fc-badge{font-weight:900;padding:6px 10px;border-radius:999px;font-size:.82rem}
        .fc-btn{padding:8px 10px;border-radius:12px;border:1px solid var(--blue);background:rgba(59,130,246,.12);color:#fff;font-weight:900;cursor:pointer}
        .fc-empty{text-align:center;padding:26px;color:var(--text-sub)}
      </style>

      <div class="fc-wrap">
        <div class="fc-top">
          <div class="fc-stats">
            <span class="fc-pill">🔴 حرج: <b>${counts.critical}</b></span>
            <span class="fc-pill">🟡 تحذير: <b>${counts.warning}</b></span>
            <span class="fc-pill">⚪ نفد: <b>${counts.out}</b></span>
            <span class="fc-pill">📦 الإجمالي: <b>${counts.total}</b></span>
          </div>
        </div>

        <div class="fc-controls">
          <input id="fcSearch" class="fc-in" placeholder="ابحث باسم المادة..." value="${escHtml(ui.q)}" />
          <select id="fcSort" class="fc-select">
            <option value="days">الترتيب: الأقرب نفاذاً</option>
            <option value="velocity">الترتيب: الأعلى مبيعاً/يوم</option>
            <option value="sold">الترتيب: الأكثر مبيعاً (30ي)</option>
            <option value="name">الترتيب: الاسم</option>
          </select>
        </div>

        <div class="fc-filters">
          <span class="fc-chip" data-f="all">الكل</span>
          <span class="fc-chip" data-f="critical">🔴 حرج</span>
          <span class="fc-chip" data-f="warning">🟡 خلال 15 يوم</span>
          <span class="fc-chip" data-f="out">⚪ نفد</span>
        </div>

        <div id="fcList" class="fc-list"></div>
      </div>
    `;

    // set default sort selection
    try {
      const s = body.querySelector('#fcSort');
      if (s) s.value = ui.sort || 'days';
    } catch (e) {}

    const render = () => {
      const q = (ui.q || '').trim().toLowerCase();
      let arr = raw.slice();

      if (ui.filter && ui.filter !== 'all') arr = arr.filter(x => x.status === ui.filter);
      if (q) arr = arr.filter(x => (x.name || '').toLowerCase().includes(q));

      switch (ui.sort) {
        case 'velocity': arr.sort((a,b) => (b.dailyVelocity - a.dailyVelocity)); break;
        case 'sold': arr.sort((a,b) => (b.soldLast30 - a.soldLast30)); break;
        case 'name': arr.sort((a,b) => String(a.name||'').localeCompare(String(b.name||''),'ar')); break;
        default: arr.sort((a,b) => (a.daysLeft - b.daysLeft)); break;
      }

      const list = body.querySelector('#fcList');
      if (!list) return;
      if (!arr.length) {
        list.innerHTML = raw.length
          ? `<div class="fc-empty">لا يوجد نتائج حسب الفلتر الحالي.</div>`
          : `<div class="fc-empty"><div style="font-size:1.05rem;font-weight:900;color:var(--success)">🎉 وضعك بالسليم!</div><div style="margin-top:6px">ما في مواد رح تخلص قريباً حسب آخر 30 يوم.</div></div>`;
        return;
      }

      list.innerHTML = arr.map(item => {
        const color = item.status === 'out' ? '#94a3b8' : (item.status === 'critical' ? '#ef4444' : '#fbbf24');
        const bg = item.status === 'out' ? 'rgba(148,163,184,.14)' : (item.status === 'critical' ? 'rgba(239,68,68,.14)' : 'rgba(251,191,36,.14)');
        const daysText = item.status === 'out' ? 'نفد' : (item.daysLeft < 1 ? 'اليوم' : `${item.daysLeft} يوم`);
        const suggestOrder = Math.max(1, Math.ceil(item.dailyVelocity * 30));
        const safeName = escHtml(item.name);
        const catTxt = item.cat ? ` — تصنيف: <b>${escHtml(item.cat)}</b>` : '';
        return `
          <div class="fc-row">
            <div style="flex:1; min-width:0">
              <div class="fc-title">${safeName}</div>
              <div class="fc-meta">مخزون: <b>${item.currentQty}</b> — مبيع 30ي: <b>${item.soldLast30}</b> — معدل/يوم: <b style="direction:ltr">${item.dailyVelocity}</b>${catTxt}</div>
            </div>
            <div class="fc-right">
              <div class="fc-badge" style="background:${bg};color:${color}">${daysText}</div>
              <button class="fc-btn" onclick="Forecaster._tryOpenBuy('${this._escJs(item.name)}', ${suggestOrder})">➕ للمسودة ( ${suggestOrder} )</button>
            </div>
          </div>
        `;
      }).join('');
    };

    // wiring
    try {
      const search = body.querySelector('#fcSearch');
      const sort = body.querySelector('#fcSort');
      const chips = Array.from(body.querySelectorAll('.fc-chip'));

      const setChip = () => {
        chips.forEach(c => c.classList.toggle('on', (c.dataset.f || 'all') === (ui.filter || 'all')));
      };

      if (search) search.addEventListener('input', (e) => { ui.q = (e.target.value || ''); render(); });
      if (sort) sort.addEventListener('change', (e) => { ui.sort = (e.target.value || 'days'); render(); });

      chips.forEach(c => c.addEventListener('click', () => { ui.filter = (c.dataset.f || 'all'); setChip(); render(); }));
      setChip();
    } catch (e) {}

    render();

    // open modal
    try {
      if (!dlg.open) dlg.showModal();
    } catch (e) {
      // fallback to existing receipt preview modal if dialog isn't available
      try {
        const modalContent = document.getElementById('receipt-body');
        if (modalContent) { modalContent.innerHTML = body.innerHTML; }
        const r = document.getElementById('receiptPreviewModal');
        if (r && r.showModal) r.showModal();
      } catch (e2) {}
    }

    // notify (soft)
    try {
      const critical = raw.filter(x => x.status === 'critical' || x.status === 'out').length;
      const msg = raw.length
        ? (critical ? `عندك ${critical} مواد حرجة ممكن تنفذ قريباً. فتحتلك تقرير التنبؤ.` : `فتحتلك تقرير التنبؤ: في مواد بدها متابعة.`)
        : `كلشي تمام، ما في مواد رح تخلص قريباً.`;
      if (window.AI_Agent?.notify) AI_Agent.notify(msg);
      else if (window.AI_Agent?.bubble) AI_Agent.bubble(msg);
    } catch (e) {}
  },

  _tryOpenBuy(name, qty) {
    try {

      if (window.BuyDraft && typeof BuyDraft.addByName === 'function') {
        BuyDraft.addByName(name, qty, { silent: true });
        BuyDraft.open();
        return;
      }

      if (window.Suppliers?.open) Suppliers.open();
      if (window.Suppliers?.newProd) Suppliers.newProd(name);
      setTimeout(() => {
        const el = document.getElementById('buyQty');
        if (el) el.value = qty;
      }, 400);
      return;
    } catch (e) {}
    try {
      if (window.Toast?.show) Toast.show(`افتح فاتورة شراء وأضف: ${name} (كمية مقترحة: ${qty})`);
      else alert(`افتح فاتورة شراء وأضف: ${name}\nالكمية المقترحة: ${qty}`);
    } catch (e) {}
  }
};

window.Forecaster = Forecaster;
