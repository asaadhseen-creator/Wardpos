/* Ward POS — split build (part 2/3) */
/* ===== crs/features/pos.js ===== */
const POS = {
    cart: [],
    saleMode: 'retail',
    pageLimit: 50,
    _gridFiltered: [],
    _gridOffset: 0,
 
    activeCat: 'all',
    tempInvoice: null, 

    init() {
        this.renderCategories();
        this.renderGrid();
        this.fillCust(); 
        this.renderCart();      
        this.renderHeldList(); 
        this.initHeldBar();
    },

    initHeldBar() {
        const oldBar = document.getElementById('held-orders-bar');
        if(oldBar) oldBar.remove();
        const bar = document.createElement('div');
        bar.id = 'held-orders-bar';
        bar.onclick = () => { 
            const cartSec = document.querySelector('.cart-section');
            const heldSec = document.getElementById('heldSection');
            if(cartSec) { cartSec.classList.add('show'); cartSec.style.display = 'flex'; }
            if(heldSec) {
                heldSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                heldSec.style.background = 'rgba(251, 191, 36, 0.2)';
                setTimeout(() => heldSec.style.background = 'transparent', 1000);
            }
        };
        const viewPos = document.getElementById('view-pos');
        if(viewPos) viewPos.appendChild(bar);
        this.updateHeldBar(); 
    },

    updateHeldBar() {
        const bar = document.getElementById('held-orders-bar');
        const count = (Data.state.heldCarts || []).length;
        if (bar) {
            if (count > 0) {
                bar.innerHTML = `<span>⏳</span> يوجد <b>${count}</b> فواتير معلقة <small>(اضغط للعرض)</small>`;
                bar.classList.add('visible');
            } else { bar.classList.remove('visible'); }
        }
    },

    renderCategories() {
        const catBar = document.getElementById('posCats');
        if (!catBar) return;
        const products = Data.state.products || [];
        const uniqueCats = [...new Set(products.map(p => p.cat).filter(c => c && c.trim() !== ""))];
        let html = `<button class="${this.activeCat === 'all' ? 'active' : ''}" onclick="POS.filterCat('all')">الكل ♾️</button>`;
        uniqueCats.forEach(cat => {
            html += `<button class="${this.activeCat === cat ? 'active' : ''}" onclick="POS.filterCat('${cat}')">${cat}</button>`;
        });
        catBar.innerHTML = html;
    },

    filterCat(cat) { this.activeCat = cat; this.renderCategories(); this.renderGrid(); },

    renderGrid(reset = true) {
    const searchInput = document.getElementById('posSearch');
    const q = (searchInput?.value || "").trim().toLowerCase();
    const grid = document.getElementById('posGrid');
    if (!grid) return;

    // reset paging when filter changes or explicit reset
    const key = (this.activeCat || 'all') + '|' + (this.saleMode || '') + '|' + q;
    if (reset || this._gridKey !== key) {
        this._gridKey = key;
        this._gridOffset = 0;
        grid.innerHTML = '';
        this._gridFiltered = [];
        (Data.state.products || []).forEach(p => {
            if (this.activeCat !== 'all' && p.cat !== this.activeCat) return;
            if (q) {
                const name = (p.name || '').toLowerCase();
                const cat  = (p.cat || '').toLowerCase();
                const bar  = (p.bar || '');
                const match = name.includes(q) || cat.includes(q) || (bar && bar.includes(q));
                if (!match) return;
            }
            this._gridFiltered.push(p);
        });
    }

    // render next chunk
    const start = this._gridOffset;
    const end = Math.min(start + (this.pageLimit || 50), this._gridFiltered.length);

    let html = '';
    for (let i = start; i < end; i++) {
        const p = this._gridFiltered[i];

        let price = (this.saleMode === 'whole' && p.sellWhole > 0) ? p.sellWhole : p.sell;
        let priceDisplay = p.isSyrian ? Math.round(price).toLocaleString('en-US') + ' ل.س' : App.fmt(price);

        const isLow = (p.qty ?? 0) <= 0;

        const imgHTML = p.img
            ? `<img src="${p.img}" class="prod-img">`
            : `<div class="prod-img" style="display:flex;align-items:center;justify-content:center;font-size:2rem;color:#444">📦</div>`;

        html += `
            <div class="prod-box" data-id="${p.id}" style="${isLow ? 'opacity:0.6;filter:grayscale(1);' : ''}">
                <span class="stock-tag" style="background:${isLow ? 'var(--danger)' : 'var(--success)'}">${p.qty ?? 0}</span>
                ${imgHTML}
                <div class="prod-info">
                    <b>${p.name || ''}</b>
                    <div style="color:var(--gold); font-weight:900">${priceDisplay}</div>
                </div>
            </div>`;
    }
    if (html) grid.insertAdjacentHTML('beforeend', html);

    // bind clicks for newly added items (event delegation safe)
    // (Avoid binding thousands of handlers)
    if (!this._gridClickBound) {
        this._gridClickBound = true;
        grid.addEventListener('click', (e) => {
            // ✅ If a long-press opened the image, suppress the click that would add to cart
            if (Date.now() < (this._suppressClickUntil || 0)) {
                this._suppressClickUntil = 0;
                return;
            }
            const box = e.target.closest('.prod-box');
            if (!box) return;
            const id = box.getAttribute('data-id');
            const p = (Data.state.products || []).find(x => x.id === id);
            if (!p) return;
            const isLow = (p.qty ?? 0) <= 0;
            if (isLow) return showToast('⚠️ المادة نافدة!');
            Sound.beep();
            this.add(id);
        });

        // ✅ Long-press on a product (cashier grid) -> open image fullscreen
        let pressTimer = null;
        let startX = 0, startY = 0;
        const clearPress = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };

        grid.addEventListener('pointerdown', (e) => {
            clearPress();
            const box = e.target.closest('.prod-box');
            if (!box) return;
            const id = box.getAttribute('data-id');
            const p = (Data.state.products || []).find(x => x.id === id);
            if (!p || !p.img) return;
            startX = e.clientX || 0;
            startY = e.clientY || 0;
            pressTimer = setTimeout(() => {
                // suppress next click
                this._suppressClickUntil = Date.now() + 900;
                try { Viewer.open(p.img, p.name || ''); } catch(err) { try { window.open(p.img, '_blank'); } catch(_) {} }
            }, 520);
        }, { passive: true });

        grid.addEventListener('pointerup', clearPress, { passive: true });
        grid.addEventListener('pointercancel', clearPress, { passive: true });
        grid.addEventListener('pointermove', (e) => {
            // if user starts scrolling, cancel long-press
            if (!pressTimer) return;
            const dx = Math.abs((e.clientX || 0) - startX);
            const dy = Math.abs((e.clientY || 0) - startY);
            if (dx + dy > 10) clearPress();
        }, { passive: true });
    }

    this._gridOffset = end;
    this._ensureMoreBtn();
    this._updateMoreBtn();
},

_ensureMoreBtn() {
    let btn = document.getElementById('posMoreBtn');
    if (btn) return;
    const grid = document.getElementById('posGrid');
    if (!grid) return;
    btn = document.createElement('button');
    btn.id = 'posMoreBtn';
    btn.className = 'btn-outline';
    btn.style.marginTop = '10px';
    btn.textContent = 'تحميل المزيد (+50)';
    btn.onclick = () => this.loadMore();
    // put after grid
    grid.parentElement?.appendChild(btn);
},

_updateMoreBtn() {
    const btn = document.getElementById('posMoreBtn');
    if (!btn) return;
    const total = this._gridFiltered?.length || 0;
    const shown = this._gridOffset || 0;
    if (shown < total) {
        btn.style.display = 'block';
        btn.textContent = `تحميل المزيد (+${Math.min(this.pageLimit || 50, total - shown)})`;
    } else {
        btn.style.display = 'none';
    }
},

loadMore() {
    this.renderGrid(false);
	},

    add(id) {
        const p = Data.state.products.find(x => x.id === id);
        if (!p) return;
        const item = this.cart.find(x => x.id === id);
        if (item) {
            if (item.qty + 1 > p.qty) return showToast(`⛔ الكمية المتوفرة: ${p.qty} فقط`);
            item.qty++;
        } else {
            const price = (this.saleMode === 'whole' && p.sellWhole > 0) ? p.sellWhole : p.sell;
            this.cart.push({ id: p.id, name: p.name, qty: 1, sell: price, cost: p.cost || 0, isSyrian: p.isSyrian || false });
        }
        this.renderCart(); 
    },

    renderCart() {
        const cartSec = document.querySelector('.cart-section');
        const el = document.getElementById('cartItems');
        const totalEl = document.getElementById('cartTotal');
        
        if (this.cart.length === 0) {
            if (cartSec) cartSec.classList.remove('show');
            return;
        } else { if (cartSec) cartSec.classList.add('show'); }

        let totalUSD = 0;
        el.innerHTML = this.cart.map((it, i) => {
            const lineTotalNative = it.sell * it.qty; 
            const lineTotalUSD = it.isSyrian ? (lineTotalNative / App.rate()) : lineTotalNative;
            totalUSD += lineTotalUSD;

            const priceDisp = it.isSyrian ? (it.sell.toLocaleString('en-US')+' ل.س') : App.fmt(it.sell);
            const totalDisp = it.isSyrian ? (lineTotalNative.toLocaleString('en-US')+' ل.س') : App.fmt(lineTotalNative);

            return `
            <div class="cart-item">
                <div style="flex:1">
                    <b style="font-size:0.9rem">${it.name}</b> ${it.isSyrian ? '<small style="color:var(--success)">[سوري]</small>' : ''}<br>
                    <small style="color:var(--gold)" onclick="POS.editPrice(${i})">${priceDisp}</small>
                </div>
                <div class="qty-ctrl">
                    <button onclick="POS.updateQty(${i}, -1)">-</button>
                    <span title="اكتب العدد" style="cursor:pointer" onclick="POS.setQty(${i})">${it.qty}</span>
                    <button onclick="POS.updateQty(${i}, 1)">+</button>
                </div>
                <div style="width:80px; text-align:left; font-weight:bold; font-size:0.85rem">${totalDisp}</div>
                <div style="color:red; cursor:pointer; margin-right:5px;" onclick="POS.removeFromCart(${i})">✕</div>
            </div>`;
        }).join('');

        if (totalEl) {
            totalUSD = App.round(totalUSD);
            totalEl.textContent = App.fmt(totalUSD);
            totalEl.dataset.val = totalUSD;
        }
        
        const actionsDiv = document.getElementById('cartActions');
        if(actionsDiv) {
            actionsDiv.innerHTML = `<button class="btn-main" onclick="POS.openCheckout()" style="width:100%; background:var(--gold); color:#000; font-weight:bold; padding:12px;">💰 دفع (F9)</button>`;
        }
    },

    updateQty(i, delta) {
        const it = this.cart[i];
        const p = Data.state.products.find(x => x.id === it.id);
        if (delta > 0 && (it.qty + delta) > p.qty) return showToast('⚠️ المخزون لا يكفي');
        it.qty += delta;
        if (it.qty <= 0) this.cart.splice(i, 1);
        this.renderCart();
    },


    setQty(i) {
        const it = this.cart[i];
        if (!it) return;

        const p = Data.state.products.find(x => x.id === it.id);
        const maxQty = p ? (parseFloat(p.qty) || 0) : 0;

        const val = prompt('اكتب الكمية المطلوبة:', String(it.qty));
        if (val === null) return;

        const num = parseFloat(String(val).replace(/,/g, '').trim());
        if (!isFinite(num) || num <= 0) return showToast('⚠️ رقم غير صالح');

        if (p && num > maxQty) return showToast(`⚠️ المخزون لا يكفي (المتوفر: ${maxQty})`);

        it.qty = Math.round(num);
        this.renderCart();
    },

    editPrice(i) {
        if(Auth.user === 'emp') return showToast('⛔ للمدير فقط');
        const p = prompt('السعر الجديد:', this.cart[i].sell);
        if(p && !isNaN(p)) { this.cart[i].sell = parseFloat(p); this.renderCart(); }
    },

    removeFromCart(i) { this.cart.splice(i, 1); this.renderCart(); },
    
    clearCart() { if(confirm('تفريغ السلة؟')) { this.cart = []; this.renderCart(); } },

    openCheckout() {
        if (!this.cart.length) return showToast('⚠️ السلة فارغة!');
        const totalUSD = parseFloat(document.getElementById('cartTotal').dataset.val);
        const modal = document.getElementById('checkoutModal');
        
        const sypItemsCount = this.cart.filter(x => x.isSyrian).length;
        const suggestSYP = (sypItemsCount > this.cart.length / 2);

        document.getElementById('payTotalDisplay').dataset.usd = totalUSD;
        document.getElementById('payCurrency').value = suggestSYP ? 'local' : 'usd'; 
        document.getElementById('payAmount').value = '';
        document.getElementById('payDiscount').value = '';
        
        this.fillCust();
        this.updateTotalDisplay();
        modal.showModal();
    },

    fillCust() {
        const s = document.getElementById('checkoutCust');
        if(s) {
            s.innerHTML = '<option value="">زبون نقدي (كاش)</option>' + 
                (Data.state.customers||[]).map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }
    },

    updateTotalDisplay() {
        const totalUSD = parseFloat(document.getElementById('payTotalDisplay').dataset.usd || '0');
        const discountInput = App.num(document.getElementById('payDiscount').value);
        const cur = document.getElementById('payCurrency').value;

        const rate = App.rate();
        if (cur === 'local' && (!rate || rate <= 0)) {
            return alert('⚠️ سعر الصرف غير صحيح. رجاءً أدخل سعر صرف صالح قبل الدفع بالليرة.');
        }

        // حسابات دقيقة: USD كسنتات + الليرة كعدد صحيح (لتفادي فروقات الكسور العائمة)
const totalCents = MoneyMath.toCents(totalUSD);

const discountCents = (cur === 'local')
    ? MoneyMath.localToCents(Math.round(discountInput), rate)
    : MoneyMath.toCents(discountInput);

const netCents = Math.max(0, totalCents - discountCents);
const netUSD = MoneyMath.fromCents(netCents);

// في الليرة: نُثبت رقم "المطلوب" كعدد صحيح واحد (مرة واحدة) لضمان تطابقه مع الدفع والباقي
const dueLocal = (cur === 'local') ? MoneyMath.centsToLocal(netCents, rate) : null;

const displayVal = (cur === 'local') ? dueLocal : netUSD;
        const symbol = (cur === 'local') ? ' ل.س' : ' $';

        const el = document.getElementById('payTotalDisplay');
        if (el) {
            // نخزن قيم مرجعية للاستخدام لاحقاً بنفس القيم (منع فروقات التحويل العائمة)
            el.dataset.usdNet = String(netUSD);
            if (cur === 'local') el.dataset.localDue = String(dueLocal);

            const dual = !!(window.CurrencyOps && Data.state && Data.state.config && Data.state.config.dualCurrencyDisplay);
            if (cur === 'local' && dual) {
                el.innerHTML = CurrencyOps.formatNewValue(dueLocal) + ' <span class="curr-new">ل.س</span>';
            } else {
                el.textContent = (cur === 'local' ? dueLocal.toLocaleString('en-US') : App.fmtMoney(netUSD, false)) + symbol;
            }
        }

        document.getElementById('payAmount').placeholder = (cur === 'local' ? (dueLocal || 0) : App.fmtMoney(netUSD, false));
        this.calcRest();
    },

    calcRest() {
        const cur = document.getElementById('payCurrency').value;
        const rate = App.rate();

        if (cur === 'local' && (!rate || rate <= 0)) {
            return alert('⚠️ سعر الصرف غير صحيح. رجاءً أدخل سعر صرف صالح قبل الدفع بالليرة.');
        }

        // نستخدم نفس "المطلوب" المثبت من updateTotalDisplay لتجنب أي اختلافات
        const totalEl = document.getElementById('payTotalDisplay');
        const dueLocal = totalEl && totalEl.dataset.localDue ? parseFloat(totalEl.dataset.localDue) : null;

        let due;
        let isSyp = (cur === 'local');

        if (isSyp && Number.isFinite(dueLocal)) {
            due = dueLocal;
        } else {
            const totalUSD = parseFloat((totalEl && (totalEl.dataset.usdNet || totalEl.dataset.usd)) || '0');
            due = Math.max(0, totalUSD);
        }

        const paid = App.num(document.getElementById('payAmount').value);

        // الباقي = المطلوب - المدفوع (قد يكون سالب = راجع)
        const rest = due - paid;

        const sym = isSyp ? ' ل.س' : ' $';
        const dual = !!(window.CurrencyOps && Data.state && Data.state.config && Data.state.config.dualCurrencyDisplay);

        const el = document.getElementById('payRestDisplay');
        if (el) {
            if (isSyp && dual) {
                el.innerHTML = CurrencyOps.formatNewValue(rest) + ' <span class="curr-new">ل.س</span>';
            } else {
                el.textContent = (isSyp ? App.fmtMoney(rest, true) : App.fmtMoney(rest, false)) + sym;
            }
        }
    },


    payFull() {
        const cur = document.getElementById('payCurrency').value;
        const totalEl = document.getElementById('payTotalDisplay');
        const isSyp = (cur === 'local');

        if (isSyp && totalEl && totalEl.dataset.localDue) {
            document.getElementById('payAmount').value = parseFloat(totalEl.dataset.localDue) || 0;
        } else {
            // في الدولار: نستخدم netUSD المثبت (بدون تقريب حسابي) ثم نعرضه برقمين فقط
            const netUSD = parseFloat((totalEl && (totalEl.dataset.usdNet || totalEl.dataset.usd)) || '0');
            document.getElementById('payAmount').value = (Number.isFinite(netUSD) ? netUSD : 0).toFixed(2);
        }

        this.calcRest();
    }

    ,

    finalize(action) {
        if (!this.cart.length) return showToast('⚠️ السلة فارغة!');


        const cur = document.getElementById('payCurrency').value;
        const paidInput = App.num(document.getElementById('payAmount').value);
        const discountInput = App.num(document.getElementById('payDiscount').value);
        const custId = document.getElementById('checkoutCust').value;
        const totalUSD = parseFloat(document.getElementById('payTotalDisplay').dataset.usd);


        const rate = App.rate();

        if (cur === 'local' && (!rate || rate <= 0)) {
            return alert('⚠️ سعر الصرف غير صحيح. رجاءً أدخل سعر صرف صالح قبل الدفع بالليرة.');
        }

        // بدون تقريب حسابي: نحسب بالدقة ثم نثبت المطلوب بالليرة مرة واحدة كعدد صحيح لتطابق الدفع/الباقي
        // حسابات دقيقة: USD كسنتات + الليرة كعدد صحيح (لتفادي فروقات الكسور العائمة)
const totalCents = MoneyMath.toCents(totalUSD);

const discountCents = (cur === 'local')
    ? MoneyMath.localToCents(Math.round(discountInput), rate)
    : MoneyMath.toCents(discountInput);

const netCents = Math.max(0, totalCents - discountCents);
const netUSD = MoneyMath.fromCents(netCents);

const paidCents = (cur === 'local')
    ? MoneyMath.localToCents(Math.round(paidInput), rate)
    : MoneyMath.toCents(paidInput);

const paidInUSD = MoneyMath.fromCents(paidCents);
const restCents = netCents - paidCents;
const restUSD = MoneyMath.fromCents(restCents);
const discountInUSD = MoneyMath.fromCents(discountCents);

// قيم محلية مثبتة (للعرض والطباعة) لتجنب فروقات العشرية العائمة
const netLocal = (cur === 'local') ? MoneyMath.centsToLocal(netCents, rate) : null;
const paidLocal = (cur === 'local') ? Math.round(paidInput) : null;
const restLocal = (cur === 'local' && netLocal != null && paidLocal != null) ? (netLocal - paidLocal) : null;


        if (!custId) {
            if (cur === 'local') {
                const restSYP = Math.max(0, (netLocal != null && paidLocal != null) ? (netLocal - paidLocal) : Math.round((netUSD - paidInUSD) * rate));
                if (restSYP > 0) return alert('⚠️ لا يمكن إنهاء فاتورة كاش وفيها متبقي (حتى لو 1 ل.س). اضغط "ملء" أو اختر زبوناً للدين.');
            } else {
                const restCents = Math.max(0, Math.round((netUSD - paidInUSD) * 100));
                if (restCents > 0) return alert('⚠️ الدين ممنوع للكاش! اجعل المتبقي 0 أو اختر زبوناً.');
            }
        }

        let custName = 'زبون نقدي (كاش)';
        if (custId) {
            const c = Data.state.customers.find(x => x.id === custId);
            if(c) custName = c.name;
        }

        


        const _prodMap = new Map((Data.state.products || []).map(p => [p.id, p]));
        const _itemsSnapshot = this.cart.map(line => {
            const p = _prodMap.get(line.id);
            const costSnap = (typeof line.cost === 'number' && isFinite(line.cost))
                ? line.cost
                : (p ? (parseFloat(p.cost) || 0) : 0);

            const cloned = JSON.parse(JSON.stringify(line));
            cloned.cost = costSnap;
            return cloned;
        });


        const inv = {
            no: String(Data.state.config.nextInvNo), 
            date: App.getSysDate(), 
            cust: custName,
            custId: custId, 
            items: _itemsSnapshot, 
            total: netUSD,
            paid: paidInUSD,
            rest: restUSD,
            discount: discountInUSD,
            type: 'sale',
            payCurrency: cur,
            rateAtSale: rate,
            totalLocal: (cur === 'local') ? netLocal : undefined,
            paidLocal: (cur === 'local') ? paidLocal : undefined,
            restLocal: (cur === 'local') ? restLocal : undefined,
            note: Data.state.config.invoiceFooter || ''
        };


        if (action === 'preview') {

            this.tempInvoice = inv; 
            document.getElementById('checkoutModal').close(); 
            this.showThermalPreview(inv, true); 
        
        } else if (action === 'whatsapp') {

            this.saveSale(inv); 
            this.sendWhatsAppText(inv); 
        
        } else if (action === 'pdf') {


            this.saveSale(inv); 
            


            setTimeout(() => {
                const savedInv = Data.state.invoices[0];
                Logs.previewStarOne(savedInv);
            }, 300);
        }
    },

    showThermalPreview(inv, isPending = false) { 
        const conf = Data.state.config;
        const isSyp = (inv.payCurrency === 'local');
        const rate = inv.rateAtSale || App.rate();
        const curSym = isSyp ? ' ل.س' : ' $';
        const factor = isSyp ? rate : 1;
        const fmt = (n) => App.fmtMoney(n, isSyp);
        const fmtLocalDual = (valNew) => fmt(valNew);
        const fmtAny = (val) => isSyp ? fmtLocalDual(val) : fmt(val);

        let timeString = "00:00";
        try {
            timeString = new Date(inv.date).toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit', hour12:true});
        } catch(e) {}

        const logoImg = conf.logo ? `<img src="${conf.logo}" style="height:70px; max-width:100%; object-fit:contain; display:block; margin:0 auto 5px auto;">` : '';

        const html = `
        <div id="print-container" style="background:#fff !important; color:#000 !important; font-family: sans-serif; padding:5px;">
            <style>
                #print-container * { color: #000 !important; border-color: #000 !important; }
                .preview-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem; }
                .preview-table th { background-color: #eee !important; padding: 5px; border-bottom: 2px solid #000; font-weight: bold; }
                .preview-table td { padding: 5px; border-bottom: 1px dashed #666; }
                .preview-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
            </style>

            <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:10px; margin-bottom:10px;">
                ${logoImg}
                <h2 style="margin:0; font-size:1.6rem; font-weight:900;">${conf.shopName || 'مركز الموبايل'}</h2>
                <div style="font-size:0.9rem; margin-top:2px;">${conf.shopAddr || ''}</div>
                <div style="font-size:1rem; font-weight:bold; direction:ltr;">${conf.shopPhone || ''}</div>
            </div>

            <div style="font-size:0.9rem; font-weight:bold; margin-bottom:10px;">
                <div class="preview-row">
                    <span>رقم الفاتورة: #${inv.no}</span>
                    <span>${inv.date.slice(0,10)}</span>
                </div>
                <div class="preview-row">
                    <span>الزبون: ${inv.cust}</span>
                    <span>⏰ ${timeString}</span>
                </div>
            </div>

            <table class="preview-table">
                <thead>
                    <tr>
                        <th style="text-align:right;">المادة</th>
                        <th style="width:15%; text-align:center;">ع</th>
                        <th style="width:20%; text-align:center;">سعر</th>
                        <th style="width:25%; text-align:left;">إجمالي</th>
                    </tr>
                </thead>
                <tbody>
                    ${inv.items.map(it => {
                        let priceVal = App.itemPriceForDisplay(it, inv, isSyp);
                        let totalVal = priceVal * it.qty;
                        return `<tr>
                            <td style="font-weight:bold;">${it.name}</td>
                            <td style="text-align:center;">${it.qty}</td>
                            <td style="text-align:center;">${fmtAny(priceVal)}</td>
                            <td style="text-align:left; font-weight:bold;">${fmtAny(totalVal)}</td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>

            <div style="margin-top:15px; padding-top:10px; border-top:2px solid #000;">
                <div class="preview-row" style="font-size:1rem; font-weight:bold;">
                    <span>المجموع:</span>
                    <span>${fmtAny((inv.total + inv.discount) * factor)}</span>
                </div>
                ${inv.discount > 0 ? `
                <div class="preview-row" style="font-size:0.9rem;">
                    <span>قيمة الخصم:</span>
                    <span>${fmtAny(inv.discount * factor)}-</span>
                </div>` : ''}
                
                <div class="preview-row" style="font-size:1.4rem; font-weight:900; margin:10px 0; border:2px dashed #000; padding:5px;">
                    <span>الصافي:</span>
                    <span>${isSyp && Number.isFinite(inv.totalLocal) ? App.fmtMoney(inv.totalLocal, true) : fmtAny(inv.total * factor)} <small>${curSym}</small></span>
                </div>

                <div class="preview-row" style="font-size:0.9rem;">
                    <span>المدفوع:</span>
                    <span>${isSyp && Number.isFinite(inv.paidLocal) ? App.fmtMoney(inv.paidLocal, true) : fmtAny((inv.paid || 0) * factor)}</span>
                </div>
                <div class="preview-row" style="font-size:0.9rem;">
                    <span>الباقي (ذمة):</span>
                    <span>${isSyp && Number.isFinite(inv.restLocal) ? App.fmtMoney(inv.restLocal, true) : fmtAny(inv.rest * factor)}</span>
                </div>
            </div>

            <div style="text-align:center; margin-top:20px; font-size:0.8rem; font-weight:bold;">
                ${conf.invoiceFooter || 'شكراً لزيارتكم'}<br>
                <span style="font-size:0.7rem; font-weight:normal;">System by Ward POS</span>
            </div>
        </div>

        ${isPending ? `
        <div style="padding:10px; background:#eee; margin-top:0;">
            <button onclick="POS.saveSale(POS.tempInvoice)" style="width:100%; background:#000; color:#gold; color:#ffc107; padding:12px; border:none; border-radius:8px; font-weight:bold; font-size:1.1rem; cursor:pointer;">
                ✅ اعتماد وحفظ الفاتورة
            </button>
        </div>` : ''}
        `;

        const modalContent = document.getElementById('receipt-body');
        if(modalContent) {
            modalContent.innerHTML = html;
            modalContent.style.backgroundColor = "#ffffff";
        }
        document.getElementById('receiptPreviewModal').showModal();
    },

    // 🖨️ طباعة الفاتورة (من معاينة الفاتورة)
    printReceipt() {
        try {
            const body = document.getElementById('receipt-body');
            if (!body) return alert('⚠️ لا يوجد محتوى للطباعة');

            const html = body.innerHTML;

            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = '0';
            document.body.appendChild(iframe);

            const doc = iframe.contentWindow.document;
            doc.open();
            doc.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
                <meta name="viewport" content="width=device-width,initial-scale=1">
                <title>Print</title>
                <style>
                  @page{ size:80mm auto; margin:4mm; }
                  html,body{ width:80mm; }
                  body{ font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; direction: rtl; color:#000; }
                  table{ width:100%; border-collapse:collapse; }
                  th,td{ font-size:12px; }
                  .preview-table th, .preview-table td { padding:3px 0; }
                </style>
            </head><body>${html}</body></html>`);
            doc.close();

            setTimeout(() => {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
                setTimeout(() => iframe.remove(), 800);
            }, 200);
        } catch (e) {
            console.error('printReceipt error', e);
            alert('⚠️ تعذر الطباعة');
        }
    },

    saveSale(inv) {
        inv.items.forEach(it => {
            const p = Data.state.products.find(x => x.id === it.id);
            if(p) p.qty -= it.qty;
        });

        if (inv.payCurrency === 'local') Data.state.money.cashLocal += (inv.paid * inv.rateAtSale);
        else Data.state.money.cashUSD += inv.paid;

        if (inv.rest > 0.1 && inv.custId) {
            const c = Data.state.customers.find(x => x.id === inv.custId);
            if(c) c.bal += inv.rest;
        }

        
// ✅ ensure invoice counter is valid (prevents NaN invoice numbers)
let __n = parseSafeNumber(Data.state.config.nextInvNo);
if (!Number.isFinite(__n) || __n <= 0) {
    let __max = 0;
    (Data.state.invoices || []).forEach(x => {
        const k = parseSafeNumber(x.no);
        if (Number.isFinite(k) && k > __max) __max = k;
    });
    __n = __max + 1;
}
Data.state.config.nextInvNo = Math.floor(__n);
inv.no = String(Data.state.config.nextInvNo);
Data.state.config.nextInvNo += 1; 
        Data.state.invoices.unshift(inv);
        Data.save();

        this.cart = []; 
        this.tempInvoice = null;
        this.renderCart();
        
        document.getElementById('receiptPreviewModal').close();
        document.getElementById('checkoutModal').close(); 
        App.refreshAll();
        showToast('✅ تم الحفظ');
    },

    sendWhatsAppText(inv) {
        let phone = "";
        if (inv.cust && inv.cust !== 'زبون نقدي (كاش)') {
            const c = Data.state.customers.find(x => x.name === inv.cust);
            if (c && c.phone) phone = c.phone;
        }
        if (!phone) {
            let input = prompt("📞 أدخل رقم واتساب الزبون (963...):", "963");
            if (!input) return;
            phone = input.trim();
        }

        const conf = Data.state.config;
        const isSyp = (inv.payCurrency === 'local');
        const rate = inv.rateAtSale || App.rate();
        const sym = isSyp ? ' ل.س' : ' $';
        const factor = isSyp ? rate : 1;
        const fmt = (n) => App.fmtMoney(n, isSyp);
        const fmtLocalDual = (valNew) => fmt(valNew);
        const fmtAny = (val) => isSyp ? fmtLocalDual(val) : fmt(val);

        let txt = `*${conf.shopName || 'مركز ورد'}* 🌸\n`;
        txt += `📄 فاتورة رقم: ${inv.no}\n`;
        txt += `📅 ${inv.date.slice(0,16).replace('T',' ')}\n`;
        txt += `👤 الزبون: ${inv.cust}\n`;
        txt += `----------------\n`;
        
        inv.items.forEach(it => {
            let price = App.itemPriceForDisplay(it, inv, isSyp);
            txt += `▫️ ${it.name} (${it.qty}) : ${fmtAny(price)}\n`;
        });
        txt += `----------------\n`;
        txt += `💰 الإجمالي: *${fmtAny((inv.total + inv.discount) * factor)}${sym}*\n`;
        if (inv.discount > 0) {
            txt += `🎁 خصم (Hasm): ${fmtAny(inv.discount * factor)}${sym}\n`;
        }
        txt += `✅ الصافي: *${fmtAny(inv.total * factor)}${sym}*\n`;
        if(inv.rest > 0.1) {
            txt += `🛑 المتبقي (ذمة): ${fmtAny(inv.rest * factor)}${sym}\n`;
        }
        if (conf.invoiceFooter) {
            txt += `\n📝 ${conf.invoiceFooter}\n`;
        }
        txt += `\nشكراً لزيارتكم! 🌹`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(txt)}`, '_blank');
    },

    holdCurrent() {
        if(!this.cart.length) return;
        if(!Data.state.heldCarts) Data.state.heldCarts = [];
        Data.state.heldCarts.push({
            id: Date.now(), 
            time: new Date().toLocaleTimeString(), 
            items: [...this.cart]
        });
        this.cart = []; 
        Data.save(); 
        this.renderCart(); 
        this.renderHeldList();
        showToast('📥 تم تعليق الفاتورة');
    },

    renderHeldList() {
        const l = document.getElementById('heldOrdersList');
        if(l) {
            l.innerHTML = (Data.state.heldCarts||[]).map(h => 
                `<div class="held-item" onclick="POS.resume('${h.id}')" style="cursor:pointer; padding:10px; background:rgba(255,255,255,0.05); margin-bottom:5px; border-radius:8px; border:1px dashed #555;">
                    ⏳ <b>${h.time}</b> <span style="font-size:0.8rem">(${h.items.length} مواد)</span>
                    <br><small style="color:#aaa">ID: ${h.id}</small>
                </div>`
            ).join('');
        }
    },

    resume(id) {
        const i = Data.state.heldCarts.findIndex(x => x.id == id);
        if(i > -1) {
            this.cart = Data.state.heldCarts[i].items; 
            Data.state.heldCarts.splice(i, 1); 
            Data.save(); 
            this.renderCart(); 
            this.renderHeldList();
        }
    },

    setSaleType(t) { 
        this.saleMode = t; 
        document.querySelectorAll('.sale-btn').forEach(b => b.classList.remove('active'));
        const btn = document.getElementById(t==='retail'?'btn-retail':'btn-whole');
        if(btn) btn.classList.add('active');
        this.renderGrid(); 
        showToast(t==='retail' ? 'وضع المفرق 👤' : 'وضع الجملة 🏢');
    },
};
;

/* ===== crs/features/buyDraft.js ===== */

const BuyDraft = {
    _esc(s) {
        return String(s || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    },

    _ensure() {
        if (!Data.state.buyDraft || typeof Data.state.buyDraft !== 'object') {
            Data.state.buyDraft = { items: [], note: '', updatedAt: 0 };
        }
        if (!Array.isArray(Data.state.buyDraft.items)) Data.state.buyDraft.items = [];
        if (typeof Data.state.buyDraft.note !== 'string') Data.state.buyDraft.note = '';
        const up = parseSafeNumber(Data.state.buyDraft.updatedAt);
        Data.state.buyDraft.updatedAt = Number.isFinite(up) ? up : 0;

        // ✅ Heal: fix broken names (e.g., "{item.name}$") and resync names from product ID
        try {
            const prods = Data.state.products || [];
            Data.state.buyDraft.items = (Data.state.buyDraft.items || []).map(it => {
                const fixed = Object.assign({ prodId:null, name:'', qty:1 }, it || {});
                fixed.name = String(fixed.name || '').trim()
                    .replace(/^\$?\{([^}]+)\}\$?$/, '$1')
                    .replace(/^\{([^}]+)\}\$?$/, '$1')
                    .replace(/\$$/, '')
                    .trim();
                if (fixed.prodId) {
                    const p = prods.find(x => String(x.id) === String(fixed.prodId));
                    if (p && p.name) fixed.name = String(p.name).trim();
                }
                fixed.qty = Math.max(1, Math.round(parseSafeNumber(fixed.qty) || 1));
                return fixed;
            });
        } catch(e) {}
    },

    _fillDatalist() {
        const dl = document.getElementById('bdProdList');
        if (!dl) return;
        const prods = Data.state.products || [];
        dl.innerHTML = prods.map(p => `<option value="${this._esc(p?.name || '')}"></option>`).join('');
    },

    open() {
        this._ensure();
        this._fillDatalist();
        const dlg = document.getElementById('buyDraftModal');
        if (!dlg) return;
        const noteEl = document.getElementById('bdNote');
        if (noteEl) noteEl.value = Data.state.buyDraft.note || '';
        this.render();
        dlg.showModal();
    },

    add(prodId, qty, nameOverride, opts = {}) {
        try {
            this._ensure();
            const qRaw = parseSafeNumber(qty);
            const q = Math.max(1, Math.round(Number.isFinite(qRaw) ? qRaw : 1));
            let name = (nameOverride || '').trim();
            if (!name) {
                const p = (Data.state.products || []).find(x => String(x.id) === String(prodId));
                name = (p?.name || '').trim();
            }
            if (!name) {
                if (!opts.silent) showToast('⚠️ اختر مادة صحيحة');
                return;
            }
            const items = Data.state.buyDraft.items;
            const idx = items.findIndex(it => (it.prodId && String(it.prodId) === String(prodId)) || (!it.prodId && it.name === name));
            if (idx >= 0) items[idx].qty = Math.max(1, Math.round((parseSafeNumber(items[idx].qty) || 0) + q));
            else items.push({ prodId: prodId ? String(prodId) : null, name, qty: q });

            const noteEl = document.getElementById('bdNote');
            if (noteEl) Data.state.buyDraft.note = (noteEl.value || '').trim();
            Data.state.buyDraft.updatedAt = Date.now();
            Data.save();
            this.render();
            if (!opts.silent) showToast('✅ تمت الإضافة للمسودة');
        } catch (e) {
            console.error('BuyDraft.add', e);
        }
    },

    addByName(name, qty, opts = {}) {
        const n = (name || '').trim();
        if (!n) return;
        const p = (Data.state.products || []).find(x => (x.name || '').trim() === n);
        this.add(p?.id || null, qty, n, opts);
    },

    addFromInputs() {
        const name = (document.getElementById('bdName')?.value || '').trim();
        const qty = document.getElementById('bdQty')?.value;
        this.addByName(name, qty);
        const nEl = document.getElementById('bdName');
        if (nEl) nEl.value = '';
        const qEl = document.getElementById('bdQty');
        if (qEl) qEl.value = 1;
    },

    addFromLowStock(prodId, opts = {}) {
        try {
            const p = (Data.state.products || []).find(x => String(x.id) === String(prodId));
            if (!p) return;
            const qtyRaw = parseSafeNumber(p.qty);
            const minRaw = parseSafeNumber(p.minQty);
            const q = Number.isFinite(qtyRaw) ? qtyRaw : 0;
            const m = Number.isFinite(minRaw) ? minRaw : 0;
            const need = Math.max(1, Math.ceil((m - q) > 0 ? (m - q) : 1));
            this.add(p.id, need, p.name, opts);
        } catch (e) {}
    },

    addAllLowStock(openAfter = false) {
        this._ensure();
        const products = Data.state.products || [];
        const low = products.filter(p => {
            const q = parseSafeNumber(p.qty);
            const m = parseSafeNumber(p.minQty);
            return Number.isFinite(m) && m > 0 && (Number.isFinite(q) ? q : 0) <= m;
        });

        if (!low.length) {
            showToast('✅ لا توجد نواقص حالياً');
            if (openAfter) this.open();
            return;
        }

        low.forEach(p => this.addFromLowStock(p.id, { silent: true }));
        showToast(`📦 تمت إضافة ${low.length} مادة للمسودة`);
        if (openAfter) this.open(); else this.render();
    },

    setQty(i, v) {
        try {
            this._ensure();
            const qRaw = parseSafeNumber(v);
            const q = Math.max(1, Math.round(Number.isFinite(qRaw) ? qRaw : 1));
            const items = Data.state.buyDraft.items;
            if (!items[i]) return;
            items[i].qty = q;
            Data.state.buyDraft.updatedAt = Date.now();
            Data.save();
            this.render();
        } catch (e) {}
    },

    remove(i) {
        try {
            this._ensure();
            const items = Data.state.buyDraft.items;
            if (!items[i]) return;
            items.splice(i, 1);
            Data.state.buyDraft.updatedAt = Date.now();
            Data.save();
            this.render();
        } catch (e) {}
    },

    clear() {
        this._ensure();
        if (!confirm('مسح المسودة بالكامل؟')) return;
        Data.state.buyDraft.items = [];
        Data.state.buyDraft.updatedAt = Date.now();
        Data.save();
        this.render();
        showToast('🗑️ تم مسح المسودة');
    },

    _toText() {
        this._ensure();
        const items = Data.state.buyDraft.items || [];
        const note = (document.getElementById('bdNote')?.value || Data.state.buyDraft.note || '').trim();
        const lines = [];
        lines.push('📝 مسودة شراء');
        if (note) lines.push(`ملاحظة: ${note}`);
        lines.push('');
        items.forEach(it => {
            const qty = Math.max(1, Math.round(parseSafeNumber(it.qty) || 1));
            lines.push(`- ${it.name} × ${qty}`);
        });
        if (!items.length) lines.push('— لا يوجد مواد —');
        return lines.join('\n');
    },

    copy() {
        try {
            const txt = this._toText();
            if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(txt).then(() => showToast('📋 تم النسخ'));
            } else {
                // fallback
                prompt('انسخ النص:', txt);
            }
        } catch (e) {
            prompt('انسخ النص:', this._toText());
        }
    },

    share(type) {
        const txt = this._toText();
        if (type === 'whatsapp') {
            const url = `https://wa.me/?text=${encodeURIComponent(txt)}`;
            window.open(url, '_blank');
            return;
        }
        this.copy();
    },

    render() {
        const body = document.getElementById('buyDraftBody');
        if (!body) return;
        this._ensure();
        const items = Data.state.buyDraft.items || [];
        const noteEl = document.getElementById('bdNote');
        if (noteEl) Data.state.buyDraft.note = (noteEl.value || '').trim();
        if (!items.length) {
            body.innerHTML = `<div style="text-align:center; padding:14px; color:#777">لا توجد مواد في المسودة... ابدأ بإضافة مواد ✅</div>`;
            return;
        }

        body.innerHTML = items.map((it, i) => {
            const qty = Math.max(1, Math.round(parseSafeNumber(it.qty) || 1));
            const name = this._esc(it.name);
            return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px; border-bottom:1px solid #333">
                    <div style="flex:1; text-align:right">
                        <b>${name}</b>
                        <div style="font-size:0.75rem; color:#777">${it.prodId ? 'من المخزون' : 'عنصر حر'}</div>
                    </div>
                    <input type="number" value="${qty}" style="width:80px; direction:ltr; text-align:center; font-weight:800" onchange="BuyDraft.setQty(${i}, this.value)">
                    <button class="btn-text-red" onclick="BuyDraft.remove(${i})">🗑️</button>
                </div>
            `;
        }).join('');
    }
};

window.BuyDraft = BuyDraft;
;
/* ===== crs/features/stock.js ===== */
const Stock = {
    deleteTargetId: null,
    pageSize: 50,
    _page: 0,
	_lastQ: '',
    isJardMode: false, 
    _cat: 'all',

    fillCatSuggestions() {
        const dl = document.getElementById('catSuggestions');
        if(!dl) return;
        const cats = [...new Set(Data.state.products.map(p => p.cat).filter(c => c && c.trim() !== ""))];
        dl.innerHTML = cats.map(c => `<option value="${c}">`).join('');
    },


    _getCats() {
        const products = Data.state.products || [];
        const set = new Set();
        products.forEach(p => {
            const c = (p?.cat || '').trim();
            if (c) set.add(c);
        });
        return [...set].sort((a,b) => a.localeCompare(b, 'ar'));
    },

    setCat(cat) {
        this._cat = cat || 'all';
        this._page = 0;
        this.render();
    },

    renderCats() {
        const box = document.getElementById('stockCats');
        if (!box) return;

        const cats = this._getCats();
        const allBtn = `<button class="${this._cat==='all'?'active':''}" onclick="Stock.setCat('all')">الكل</button>`;
        const btns = cats.map(c => {
            const safe = String(c).replace(/'/g, "\\'");
            return `<button class="${this._cat===c?'active':''}" onclick="Stock.setCat('${safe}')">${c}</button>`;
        }).join('');

        box.innerHTML = allBtn + btns;
    },

    fillSupSelect() {
        const select = document.getElementById('pSup');
        if (select) {
            const sups = Data.state.suppliers || [];
            select.innerHTML = '<option value="">-- اختر المورد --</option>' + 
                sups.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
        }
    },

    startJard() {
        this.isJardMode = !this.isJardMode; 
        const btn = document.querySelector('button[onclick="Stock.startJard()"]');
        const btnExcel = document.querySelector('button[onclick="Data.exportToExcel()"]'); 
        
        if (this.isJardMode) {
            if(btn) {
                btn.innerHTML = "💾 حفظ الفروقات";
                btn.style.background = "var(--danger)";
                btn.style.borderColor = "var(--danger)";
                btn.style.color = "#fff";
                btn.setAttribute('onclick', 'Stock.saveJardDifferences()'); 
            }
            if(btnExcel) {
                btnExcel.innerHTML = "📄 ورقة جرد فارغة";
                btnExcel.setAttribute('onclick', 'Data.exportJardTemplate()');
            }
            showToast('⚠️ وضع الجرد فعال: الجدول الآن قابل للتعديل');
        } else {
            this.cancelJard();
        }
        this.render(); 
    },

    cancelJard() {
        this.isJardMode = false;
        const btn = document.querySelector('button[onclick*="Stock.saveJardDifferences"]');
        if(btn) {
            btn.innerHTML = "📝 جرد";
            btn.style.background = "transparent";
            btn.style.borderColor = "var(--gold)";
            btn.style.color = "var(--gold)";
            btn.setAttribute('onclick', 'Stock.startJard()');
        }
        const btnExcel = document.querySelector('button[onclick*="Data.exportJardTemplate"]');
        if(btnExcel) {
            btnExcel.innerHTML = "📊 إكسل";
            btnExcel.setAttribute('onclick', 'Data.exportToExcel()');
        }
        this.render();
    },

    saveJardDifferences() {
        if (!confirm("⚠️ هل أنت متأكد من اعتماد الجرد؟\nسيتم تعديل الكميات وتسجيل الفارق.")) return;

        const inputs = document.querySelectorAll('.jard-input');
        let changes = [];
        let totalDiffVal = 0;

        inputs.forEach(input => {
            const prodId = input.dataset.id;
            const realQty = parseFloat(input.value);
            const sysQty = parseFloat(input.dataset.old);
            const p = Data.state.products.find(x => x.id === prodId);

            if (p && !isNaN(realQty) && Math.abs(realQty - sysQty) > 0.01) {
                const diff = realQty - sysQty; 
                p.qty = realQty; 
                
                changes.push({ name: p.name, diff: diff, cost: p.cost });
                if (diff < 0) totalDiffVal += (Math.abs(diff) * p.cost);
            }
        });

        if (changes.length > 0) {
			Data.state.invoices.unshift({
			    no: Data.nextSeq('ADJ'),
                type: 'expense', 
                date: App.getSysDate(),
                cust: 'تسوية جردية (Inventory Adjustment)',
                total: totalDiffVal, 
                items: changes.map(c => ({ 
                    name: `${c.name} (فرق: ${c.diff})`, 
                    qty: Math.abs(c.diff), 
                    sell: 0, 
                    cost: c.cost 
                })),
                note: `تعديل مخزني لـ ${changes.length} مادة.`
            });

            Data.save();
            showToast(`✅ تم اعتماد الجرد وتعديل ${changes.length} صنف.`);
        } else {
            showToast('✅ المخزون مطابق تماماً!');
        }
        this.cancelJard();
    },

    render() {
    const qEl = document.getElementById('stockSearch');
    const q = (qEl?.value || '').trim().toLowerCase();


    this.renderCats();

    // reset page if query changed
    if (q !== (this._lastQ || '')) {
        this._lastQ = q;
        this._page = 0;
    }

    const tbody = document.querySelector('#stockTable tbody');
    if (!tbody) return;

    let items = (Data.state.products || []);


    if (this._cat && this._cat !== 'all') {
        const c = String(this._cat).trim();
        items = items.filter(p => String(p?.cat || '').trim() === c);
    }

    if (q) {
        items = items.filter(p => {
            const name = (p.name || '').toLowerCase();
            const cat  = (p.cat || '').toLowerCase();
            const bar  = (p.bar || '');
            return name.includes(q) || cat.includes(q) || (bar && bar.includes(q));
        });
    }

    // sort (keep your original sort behavior if exists; else by name)
    items = items.slice().sort((a,b) => (a.name||'').localeCompare(b.name||''));

    const pageSize = this.pageSize || 50;
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    if (this._page >= pages) this._page = pages - 1;
    if (this._page < 0) this._page = 0;

    const start = this._page * pageSize;
    const end = Math.min(start + pageSize, total);
    const slice = items.slice(start, end);

    let rows = '';
    for (const p of slice) {
        const safeName = String(p.name || '').replace(/\\/g,'\\\\').replace(/'/g,"\\'");
        const img = p.img
            ? `<img src="${p.img}" class="thumb-img" alt="" title="عرض الصورة" onclick="Viewer.open(this.src, '${safeName}')">`
            : '📦';
        const rate = App.rate();
        const localSym = App.getCurSymbol();


        const costUSD = App.num(p.cost || 0);
        const cost = (rate > 0)
            ? `${App.fmt(costUSD)}<br><small style="color:var(--text-sub)">${Math.round(costUSD * rate).toLocaleString('en-US')} ${localSym}</small>`
            : App.fmt(costUSD);


        const sellRaw = App.num(p.sell || 0);
        let sell;
        if (p.isSyrian) {
            const usd = (rate > 0) ? (sellRaw / rate) : 0;
            sell = `${Math.round(sellRaw).toLocaleString('en-US')} <span style="color:var(--text-sub)">${localSym}</span><br><small style="color:var(--text-sub)">${App.fmt(usd)}</small>`;
        } else {
            sell = (rate > 0)
                ? `${App.fmt(sellRaw)}<br><small style="color:var(--text-sub)">${Math.round(sellRaw * rate).toLocaleString('en-US')} ${localSym}</small>`
                : App.fmt(sellRaw);
        }

        const btns = `
            <button class="btn-text" onclick="Modal.openProd('${p.id}')">✏️</button>
            <button class="btn-text-red" onclick="Stock.askDelete('${p.id}')">🗑️</button>
        `;

        rows += `
            <tr>
                <td>${img}</td>
                <td style="text-align:right">
                    <b>${p.name || ''}</b><br>
                    <small style="color:var(--text-sub)">${(p.cat || '')}${(() => { const s=(Data.state.suppliers||[]).find(x=>x.id===p.supId); return s && s.name ? (' • ' + s.name) : ''; })()}</small>
                </td>
                <td>${cost}</td>
                <td>${sell}</td>
                <td>
                    <input class="jard-input" data-id="${p.id}" data-old="${p.qty ?? 0}" value="${p.qty ?? 0}">
                </td>
                <td>${btns}</td>
            </tr>
        `;
    }
    tbody.innerHTML = rows;

    this._ensurePager();
    this._updatePager(total, pages, start, end);
},

_ensurePager() {
    if (document.getElementById('stockPager')) return;
    const tableWrap = document.querySelector('#view-stock .table-wrap');
    if (!tableWrap) return;
    const pager = document.createElement('div');
    pager.id = 'stockPager';
    pager.style.display = 'flex';
    pager.style.gap = '8px';
    pager.style.alignItems = 'center';
    pager.style.justifyContent = 'space-between';
    pager.style.marginTop = '10px';
    pager.innerHTML = `
        <button id="stockPrevBtn" class="btn-outline" style="flex:1">السابق</button>
        <div id="stockPagerInfo" style="flex:1;text-align:center;color:var(--text-sub);font-weight:700"></div>
        <button id="stockNextBtn" class="btn-outline" style="flex:1">التالي</button>
    `;
    tableWrap.parentElement?.appendChild(pager);
    pager.querySelector('#stockPrevBtn').onclick = () => { this._page--; this.render(); };
    pager.querySelector('#stockNextBtn').onclick = () => { this._page++; this.render(); };
},

_updatePager(total, pages, start, end) {
    const info = document.getElementById('stockPagerInfo');
    const prev = document.getElementById('stockPrevBtn');
    const next = document.getElementById('stockNextBtn');
    if (info) info.textContent = `عرض ${start+1}-${end} من ${total} (صفحة ${this._page+1}/${pages})`;
    if (prev) prev.disabled = (this._page <= 0);
    if (next) next.disabled = (this._page >= pages-1);
},

    printLabel(id) {
        if (typeof html2pdf === 'undefined' || typeof JsBarcode === 'undefined') {
            return alert('⚠️ جاري تحميل المكتبات... حاول بعد ثانية.');
        }

        const p = Data.state.products.find(x => x.id === id);
        if(!p) return;

        const container = document.createElement('div');
        container.style.width = '210mm'; 
        container.style.display = 'flex';
        container.style.flexWrap = 'wrap';
        container.style.justifyContent = 'flex-start';
        container.style.alignContent = 'flex-start';
        container.style.padding = '5mm';
        container.style.gap = '2mm'; 

        for(let i=0; i<24; i++) {
            const label = document.createElement('div');
            label.style.cssText = `
                width: 64mm; height: 34mm; 
                border: 1px dashed #333; 
                border-radius: 5px;
                padding: 2px; text-align: center; 
                display: flex; flex-direction: column; 
                align-items: center; justify-content: center;
                background: #fff; color: #000;
            `;
            
            const canvas = document.createElement('canvas');
            try {
                JsBarcode(canvas, p.bar || p.id, { 
                    format: "CODE128", 
                    width: 1.5, height: 30, displayValue: false, margin: 0 
                });
            } catch(e) { console.error(e); }

            const price = p.isSyrian ? Math.round(p.sell).toLocaleString('en-US') + ' L.S' : '$ ' + p.sell;

            label.innerHTML = `
                <div style="font-weight:bold; font-size:10px; margin-bottom:2px; white-space:nowrap; overflow:hidden; max-width:100%">${p.name.substring(0,25)}</div>
                <div style="font-weight:900; font-size:14px; margin-bottom:2px">${price}</div>
                <img src="${canvas.toDataURL()}" style="max-width:95%; height:25px;">
                <div style="font-size:8px; letter-spacing:1px">${p.bar || p.id}</div>
            `;
            container.appendChild(label);
        }

        const opt = {
            margin:       0,
            filename:     `Labels_${p.name}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        showToast('⏳ جاري إنشاء ملف الملصقات...');
        html2pdf().set(opt).from(container).save().then(() => {
            showToast('✅ تم تنزيل PDF الملصقات');
        });
    },




    updateLocalLabels() {
        const isSyrian = !!document.getElementById('pIsSyrian')?.checked;
        const rate = App.rate();

        const costEl  = document.getElementById('pCost');
        const sellEl  = document.getElementById('pSell');
        const wholeEl = document.getElementById('pSellWhole');

        const costStr  = (costEl?.value ?? '').toString().trim();
        const sellStr  = (sellEl?.value ?? '').toString().trim();
        const wholeStr = (wholeEl?.value ?? '').toString().trim();

        // null => empty field (don't show 0 conversions)
        // ✨ If the retail field is empty but has a numeric placeholder suggestion, use it for labels only.
        const cost  = costStr  ? App.num(costStr)  : null;
        const sellSuggested = (!sellStr && sellEl && sellEl.placeholder && !isNaN(parseFloat(sellEl.placeholder)))
            ? App.num(sellEl.placeholder)
            : null;
        const sell  = sellStr  ? App.num(sellStr)  : sellSuggested;
        const whole = wholeStr ? App.num(wholeStr) : null;

        const lblCost  = document.getElementById('lblCost');
        const lblSell  = document.getElementById('lblSell');
        const lblWhole = document.getElementById('lblWhole');

        // helpers
        const fmtSYP = (n) => Math.round(App.num(n)).toLocaleString('en-US');
        const fmtUSD = (n) => App.fmtMoney(n, false);

        if (!lblCost || !lblSell || !lblWhole) return;

        const usdSpan = (n, color) => (n==null ? '' : ` <span style="color:${color}; font-size:0.85rem">(${fmtUSD(n)} $)</span>`);
        const sypSpan = (n, color) => (n==null ? '' : ` <span style="color:${color}; font-size:0.85rem">(${fmtSYP(n)} ل.س)</span>`);

        if (isSyrian) {

            const costUSD  = (cost==null)  ? null : (rate > 0 ? (cost / rate) : 0);
            const sellUSD  = (sell==null)  ? null : (rate > 0 ? (sell / rate) : 0);
            const wholeUSD = (whole==null) ? null : (rate > 0 ? (whole / rate) : 0);

            lblCost.innerHTML  = `التكلفة (ل.س)${usdSpan(costUSD, 'var(--gold)')}`;
            lblSell.innerHTML  = `مفرق (ل.س)${usdSpan(sellUSD, 'var(--success)')}`;
            lblWhole.innerHTML = `جملة (ل.س)${usdSpan(wholeUSD, 'var(--success)')}`;
        } else {

            lblCost.innerHTML  = `التكلفة ($)${sypSpan((cost==null)?null:(cost * rate), 'var(--success)')}`;
            lblSell.innerHTML  = `مفرق ($)${sypSpan((sell==null)?null:(sell * rate), 'var(--success)')}`;
            lblWhole.innerHTML = `جملة ($)${sypSpan((whole==null)?null:(whole * rate), 'var(--success)')}`;
        }
    },




    calcAllPrices() {
        this.calcPrice('whole');
        this.calcPrice('retail');
        this.updateLocalLabels();
    },

    calcPrice(type) {
        const isSyrian = !!document.getElementById('pIsSyrian')?.checked;
        const rate = App.rate();


        const retailMargEl = document.getElementById('pMargRetail');
        if (retailMargEl) retailMargEl.placeholder = retailMargEl.placeholder || '40';


        if (type === 'retail') {
            const costRaw = App.num(document.getElementById('pCost').value);
            const costUSD = isSyrian ? (rate > 0 ? (costRaw / rate) : 0) : costRaw;


            const margRaw = App.num(document.getElementById('pMargRetail')?.value);
            const marg = (margRaw > 0 ? margRaw : 40);
            const sellUSD = costUSD * (1 + (marg / 100));
            const out = isSyrian ? Math.round(sellUSD * rate) : App.round(sellUSD);

            const sellEl = document.getElementById('pSell');
            if (sellEl) {

                const outSafe = (out > 0) ? String(out) : '';

                sellEl.placeholder = outSafe;
            }
            this.updateLocalLabels();
            return;
        }


        const costRaw = App.num(document.getElementById('pCost').value);
        const costUSD = isSyrian ? (rate > 0 ? (costRaw / rate) : 0) : costRaw;

        const sellId = (type === 'retail') ? 'pSell' : 'pSellWhole';
        const margId = (type === 'retail') ? 'pMargRetail' : 'pMargWhole';

        const marg = App.num(document.getElementById(margId).value);
        const sellUSD = costUSD * (1 + (marg / 100));

        const out = isSyrian ? Math.round(sellUSD * rate) : App.round(sellUSD);

        const sellEl = document.getElementById(sellId);
        if (sellEl) {
            const outSafe = (out > 0) ? out : '';
            sellEl.value = outSafe;
        }
        this.updateLocalLabels();
    },

    calcMargin(type) {
        const isSyrian = !!document.getElementById('pIsSyrian')?.checked;
        const rate = App.rate();

        const costRaw = App.num(document.getElementById('pCost').value);
        const costUSD = isSyrian ? (rate > 0 ? (costRaw / rate) : 0) : costRaw;

        const sellId = (type === 'retail') ? 'pSell' : 'pSellWhole';
        const margId = (type === 'retail') ? 'pMargRetail' : 'pMargWhole';

        const sellRaw = App.num(document.getElementById(sellId).value);
        const sellUSD = isSyrian ? (rate > 0 ? (sellRaw / rate) : 0) : sellRaw;

        if (costUSD > 0 && sellUSD > 0) {
            document.getElementById(margId).value = App.round(((sellUSD - costUSD) / costUSD) * 100);
        }
        this.updateLocalLabels();
    },

    save() {
        const id = document.getElementById('pId').value;
        const name = document.getElementById('pName').value.trim();
        if (!name) return alert('⚠️ يرجى إدخال اسم المنتج!');

        let imageSource = '';
        const imgPrev = document.getElementById('pImgPreview');
        if (imgPrev && imgPrev.src && imgPrev.src.startsWith('data:image')) {
            imageSource = imgPrev.src;
        } else {
            const existing = Data.state.products.find(x => x.id === id);
            if (existing) imageSource = existing.img || '';
        }

        const isSyrian = !!document.getElementById('pIsSyrian')?.checked;
        const rate = App.rate();




        const costRaw = App.num(document.getElementById('pCost').value);
        const costUSD = isSyrian ? (rate > 0 ? (costRaw / rate) : 0) : costRaw;

        let sellRaw = App.num(document.getElementById('pSell').value);
        let wholeRaw = App.num(document.getElementById('pSellWhole').value);
        if (isSyrian) {
            sellRaw = Math.round(sellRaw);
            wholeRaw = Math.round(wholeRaw);
        }

        const pData = {
            id: id || Date.now().toString(),
            name,
            bar: document.getElementById('pBar').value.trim(),
            cat: document.getElementById('pCat').value,
            supId: document.getElementById('pSup').value,
            isSyrian: isSyrian,
            cost: App.round(costUSD),
            ...(isSyrian ? { costSYP: Math.round(costRaw) } : {}),
            sell: sellRaw,
            sellWhole: wholeRaw,
            qty: App.num(document.getElementById('pQty').value),
            minQty: App.num(document.getElementById('pMinQty').value),
            unit: document.getElementById('pUnit').value || 'قطعة',
            img: imageSource
        };

        const idx = Data.state.products.findIndex(x => x.id === id);
        if (idx > -1) {

            if (!isSyrian && Data.state.products[idx] && 'costSYP' in Data.state.products[idx]) {
                try { delete Data.state.products[idx].costSYP; } catch(e) {}
            }
            Data.state.products[idx] = { ...(Data.state.products[idx] || {}), ...pData };
        } else {
            Data.state.products.push(pData);
        }

        Data.save();
        document.getElementById('prodModal').close();
        App.refreshAll();
        showToast('✅ تم الحفظ بنجاح');
    },
    edit(id) { if(typeof Modal !== 'undefined') Modal.openProd(id); },

    askDelete(id) { this.del(id); },


    del(id) {
        this.deleteTargetId = id;
        const dlg = document.getElementById('deleteModal');
        if (dlg && typeof dlg.showModal === 'function') {
            dlg.showModal();
            return;
        }

        const p = (Data.state.products || []).find(x => x.id === id);
        const msg = p ? `🗑️ حذف المنتج: ${p.name} ؟` : '🗑️ حذف هذا المنتج؟';
        if (confirm(msg)) this.execDelete(true);
        else this.deleteTargetId = null;
    },

    execDelete(noModal = false) {
        if (this.deleteTargetId) {
            Data.state.products = Data.state.products.filter(p => p.id !== this.deleteTargetId);
            Data.save();
            App.refreshAll();
            showToast('🗑️ تم حذف المنتج');
        }
        const dlg = document.getElementById('deleteModal');
        if (!noModal && dlg && typeof dlg.close === 'function') dlg.close();
        this.deleteTargetId = null;
    },
    handleImg(input) { if (input.files && input.files[0]) { const file = input.files[0]; const reader = new FileReader(); showToast('⏳ جاري طحن الصورة...'); reader.onload = (e) => { const img = new Image(); img.src = e.target.result; img.onload = () => { const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d'); const MAX_WIDTH = 120; const scaleSize = MAX_WIDTH / img.width; canvas.width = MAX_WIDTH; canvas.height = img.height * scaleSize; ctx.drawImage(img, 0, 0, canvas.width, canvas.height); const compressedData = canvas.toDataURL('image/jpeg', 0.4); document.getElementById('pImgPreview').src = compressedData; document.getElementById('pImgPreview').style.display = 'block'; document.getElementById('pImgPlace').style.display = 'none'; showToast('✅ صارت ريشة! (تم الحفظ)'); }; }; reader.readAsDataURL(file); } },
    

    convertInputsForSyrianToggle(isSyrianNow) {
        try {
            const chk = document.getElementById('pIsSyrian');
            if (!chk) return;
            const prev = chk.dataset.prevSyrian === '1';
            const now = !!isSyrianNow;
            if (prev === now) return;

            const rate = App.rate();
            if (!(rate > 0)) return;

            const costEl = document.getElementById('pCost');
            const sellEl = document.getElementById('pSell');
            const wholeEl = document.getElementById('pSellWhole');
            if (!costEl || !sellEl || !wholeEl) return;

            const costStr  = (costEl.value  ?? '').toString().trim();
            const sellStr  = (sellEl.value  ?? '').toString().trim();
            const wholeStr = (wholeEl.value ?? '').toString().trim();


            const cost  = costStr  ? App.num(costStr)  : null;
            const sell  = sellStr  ? App.num(sellStr)  : null;
            const whole = wholeStr ? App.num(wholeStr) : null;

            if (now) {
                // USD -> SYP
                if (cost != null)  costEl.value  = Math.round(cost * rate);
                if (whole != null) wholeEl.value = Math.round(whole * rate);

                if (sell != null)  sellEl.value  = Math.round(sell * rate);
            } else {
                // SYP -> USD
                if (cost != null)  costEl.value  = App.round(cost / rate);
                if (whole != null) wholeEl.value = App.round(whole / rate);

                if (sell != null)  sellEl.value  = App.round(sell / rate);
            }

            chk.dataset.prevSyrian = now ? '1' : '0';
        } catch (e) {}
    },

toggleModalCurrency() { this.updateLocalLabels(); },
    openAdjustment(id) { const p = Data.state.products.find(x => x.id === id); if(!p) return; const newQty = prompt(`تعديل كمية [${p.name}]:`, p.qty); if(newQty !== null) { p.qty = parseFloat(newQty) || 0; Data.save(); this.render(); showToast('✅ تم تحديث الكمية'); } },
    toggleLabels(isSyrian) {
        const sym = isSyrian ? ' (ل.س)' : ' ($)';
        document.getElementById('lblCost').textContent = 'التكلفة' + sym;
        document.getElementById('lblSell').textContent = 'مفرق' + sym;
        document.getElementById('lblWhole').textContent = 'جملة' + sym;
    }
};
;
/* ===== crs/features/suppliers.js ===== */
const Suppliers = {
    buyCart: [],
    isMinimized: false,
    // ✨ Costing choice modal state
    _ccResolver: null,
    _ccActiveList: [],


    _choiceCostUSD(it) {
        if (!it) return 0;
        if (it.choice === 'old') return parseFloat(it.oldCost) || 0;
        if (it.choice === 'avg') return parseFloat(it.avgCost) || 0;

        return parseFloat(it.cost) || 0;
    },

    tab(mode) {
        document.querySelectorAll('#supModal .tab-content').forEach(el => el.style.display = 'none');
        document.querySelectorAll('#supModal .tab-btn').forEach(btn => btn.classList.remove('active'));

        if (mode === 'buy') {
            document.getElementById('supTabBuy').style.display = 'block';
            const btns = document.querySelectorAll('#supModal .tab-btn');
            if(btns[0]) btns[0].classList.add('active');
        } else {
            document.getElementById('supTabPay').style.display = 'block';
            const btns = document.querySelectorAll('#supModal .tab-btn');
            if(btns[1]) btns[1].classList.add('active');
        }
    },

    add() { 
        const n = prompt('اسم المورد الجديد:'); 
        if(n) { 
            const p = prompt('رقم الموبايل:', '963'); 
            Data.state.suppliers.push({id:'S'+Date.now(), name:n, phone:p||'', debt:0}); 
            Data.save(); App.refreshAll(); 
            showToast(`تمت إضافة المورد ${n} ✅`);
        } 
    },

    render() { 
        const container = document.getElementById('supList');
        if(!container) return;
        container.innerHTML = (Data.state.suppliers || []).map(s => { 
            const c = s.debt > 0 ? 'var(--danger)' : 'var(--success)'; 
            return `<div class="list-item" style="border-left:4px solid ${c}">
                        <div style="text-align:right"><b>${s.name}</b><br>
                        <small style="color:${c}">${s.debt > 0 ? 'علينا له' : 'لنا عنده'}: ${App.fmt(Math.abs(s.debt))}</small></div>
                        <div style="display:flex; gap:5px">
                            <button class="btn-text" onclick="Suppliers.showLedger('${s.id}')">📜 كشف</button>
                            <button class="btn-text" onclick="Suppliers.open('${s.id}')">📦 توريد</button>
                            <button class="btn-text-red" style="border-color:var(--danger)" onclick="Suppliers.openPayModal('${s.id}')">💸 تسديد</button>
                        </div>
                    </div>`; 
        }).join(''); 
    },

    handleSearch(val) {
        const list = document.getElementById('smartSuggestions');
        if (!val) { if(list) list.style.display = 'none'; return; }
        
        const products = Data.state.products || [];
        const matches = products.filter(p => p.name.toLowerCase().includes(val.toLowerCase()));
        
        let html = matches.map(p => `
            <div class="smart-option" onclick="Suppliers.selectProd('${p.name}')">
                <span>📦 ${p.name}</span>
                <small style="color:var(--text-sub)">مخزون: ${p.qty}</small>
            </div>`).join('');

        if (!matches.some(p => p.name === val)) {
            const safeName = val.replace(/'/g, "\\'"); 
            html += `
            <div class="smart-option new-item" 
                 style="background:rgba(59, 130, 246, 0.1); color:var(--blue); border:1px dashed var(--blue); padding:10px" 
                 onclick="Suppliers.newProd('${safeName}')">
                <span>➕ تعريف مادة جديدة باسم: "<b>${val}</b>"</span>
            </div>`;
        }
        
        if(list) { list.innerHTML = html; list.style.display = 'block'; }
    },

    selectProd(name) {
        document.getElementById('buyProdName').value = name;
        document.getElementById('smartSuggestions').style.display = 'none';
        const p = Data.state.products.find(x => x.name === name);
        if (p) {
            document.getElementById('buyCost').value = p.cost;
            document.getElementById('buyQty').focus();
        }
    },

    newProd(name) {
        document.getElementById('smartSuggestions').style.display = 'none';
        if(typeof Modal !== 'undefined' && Modal.openProd) {
            Modal.openProd(name, ''); 
            showToast('📝 فتح بطاقة المادة..');
        } else {
            alert('خطأ: كائن Modal غير موجود!');
        }
    },

    addToCart() {
        const name = document.getElementById('buyProdName').value.trim();
        const qty = parseFloat(document.getElementById('buyQty').value) || 0;
        let costInput = parseFloat(document.getElementById('buyCost').value) || 0;
        
        let isSYP = false;
        if (costInput > 1000) {
            if (confirm(`السعر المدخل (${costInput}) يبدو كبيراً.\nهل هو بالليرة السورية؟ (موافق = نعم، حوله للدولار / إلغاء = لا، هو دولار)`)) {
                isSYP = true;
            }
        }

        const finalCostUSD = isSYP ? (costInput / App.rate()) : costInput;
        const p = Data.state.products.find(x => x.name === name);
        if (!p) return alert('⚠️ عرف المادة أولاً!');
        if (!name || qty <= 0 || finalCostUSD <= 0) return alert('بيانات ناقصة!');


        const oldQty = parseFloat(p.qty) || 0;
        const oldCost = parseFloat(p.cost) || 0;
        const newQty = oldQty + qty;
        const avgCost = (newQty > 0)
            ? (((oldQty * oldCost) + (qty * finalCostUSD)) / newQty)
            : finalCostUSD;

        const isNewPrice = (Math.abs(oldCost - finalCostUSD) > 0.01);

        this.buyCart.push({
            name,
            qty,
            cost: finalCostUSD,
            oldQty,
            oldCost,
            avgCost: App.round(avgCost),
            choice: isNewPrice ? 'avg' : 'new',
            isNewPrice
        });
        this.renderBuyCart();
        
        document.getElementById('buyProdName').value=''; 
        document.getElementById('buyQty').value=''; 
        document.getElementById('buyCost').value=''; 
        document.getElementById('buyProdName').focus();
    },

    renderBuyCart() {
        const d = document.getElementById('buyCartList'); if(!d)return;
        const tot = this.buyCart.reduce((a,b)=>a+(b.qty*b.cost),0);

        const stockVal = this.buyCart.reduce((a,it)=>{
            const pick = (it.choice === 'old') ? (it.oldCost||0) : (it.choice === 'avg') ? (it.avgCost||0) : (it.cost||0);
            return a + (Number(it.qty)||0) * (Number(pick)||0);
        }, 0);
        d.innerHTML = this.buyCart.map((it,i)=>`
            <div style="padding:8px;border-bottom:1px solid #333;display:flex;justify-content:space-between;align-items:center">
                <span style="flex:2">${it.name}
                  ${it.isNewPrice ? `<span style="color:var(--gold);font-size:0.7rem">(سعر جديد • ${it.choice==='old'?'قديم':it.choice==='avg'?'متوسط':'جديد'})</span>` : ''}
                </span>
                <span>${it.qty}×${App.fmt(it.cost)}</span>
                <button class="btn-text-red" onclick="Suppliers.removeFromCart(${i})">✕</button>
            </div>`).join('');
        document.getElementById('buyCartTotal').textContent = App.fmt(tot);
        document.getElementById('buyCartTotal').dataset.val = tot;

        const svEl = document.getElementById('buyStockValue');
        if (svEl) {
            svEl.textContent = App.fmt(stockVal);
            svEl.dataset.val = stockVal;
        }
    },

    removeFromCart(i) { this.buyCart.splice(i,1); this.renderBuyCart(); },


    ccOpen() {
        const dlg = document.getElementById('costChoiceModal');
        const list = document.getElementById('ccList');
        const totalEl = document.getElementById('ccStockTotal');
        if (!dlg || !list || !totalEl) return false;

        this._ccActiveList = this.buyCart.filter(x => x.isNewPrice);
        if (!this._ccActiveList.length) return false;

        const rate = App.rate();
        const fmtSYP = (usd) => (Math.round((Number(usd)||0) * rate)).toLocaleString('en-US');
        const m = (usd) => `${App.fmt(usd)} <small style="color:var(--text-sub)">(${fmtSYP(usd)} ل.س)</small>`;

        list.innerHTML = this._ccActiveList.map((it, idx) => {
            return `
              <div class="cc-card" data-idx="${idx}">
                <div class="cc-top">
                  <div class="cc-name">${it.name}</div>
                  <div class="cc-badge">سعر جديد</div>
                </div>
                <div class="cc-grid">
                  <div class="cc-metric"><small>القديم</small><b>${m(it.oldCost)}</b></div>
                  <div class="cc-metric"><small>الجديد</small><b>${m(it.cost)}</b></div>
                  <div class="cc-metric"><small>المتوسط</small><b>${m(it.avgCost)}</b></div>
                </div>
                <div class="cc-choices">
                  <button class="cc-choice ${it.choice==='old'?'active':''}" onclick="Suppliers.ccSelect(${idx},'old')">قديم</button>
                  <button class="cc-choice ${it.choice==='new'?'active':''}" onclick="Suppliers.ccSelect(${idx},'new')">جديد</button>
                  <button class="cc-choice ${it.choice==='avg'?'active':''}" onclick="Suppliers.ccSelect(${idx},'avg')">متوسط</button>
                </div>
                <div class="cc-hint">الاختيار يؤثر على <b>تقييم المخزون</b> فقط، وليس على دين المورد.</div>
              </div>
            `;
        }).join('');


        this.ccRecalc();

        try { dlg.showModal(); } catch(e) { return false; }
        return true;
    },

    ccSelect(idx, choice) {
        const applyAll = document.getElementById('ccApplyAll')?.checked;
        if (applyAll) {
            this._ccActiveList.forEach(it => it.choice = choice);
        } else {
            if (this._ccActiveList[idx]) this._ccActiveList[idx].choice = choice;
        }

        const cards = document.querySelectorAll('#ccList .cc-card');
        cards.forEach(card => {
            const i = Number(card.dataset.idx);
            const it = this._ccActiveList[i];
            if (!it) return;
            const btns = card.querySelectorAll('.cc-choice');
            btns.forEach(b => {
                const txt = (b.textContent||'').trim();
                const c = (txt === 'قديم') ? 'old' : (txt === 'جديد') ? 'new' : 'avg';
                b.classList.toggle('active', it.choice === c);
            });
        });
        this.ccRecalc();
    },

    ccRecalc() {
        const totalEl = document.getElementById('ccStockTotal');
        if (!totalEl) return;
        const total = this._ccActiveList.reduce((a,it)=>{
            const pick = (it.choice === 'old') ? (it.oldCost||0) : (it.choice === 'avg') ? (it.avgCost||0) : (it.cost||0);
            return a + (Number(it.qty)||0) * (Number(pick)||0);
        },0);
        totalEl.textContent = App.fmt(total);
    },

    ccApply() {
        const dlg = document.getElementById('costChoiceModal');
        try { dlg && dlg.close(); } catch(e) {}
        if (typeof this._ccResolver === 'function') {
            const resolver = this._ccResolver;
            this._ccResolver = null;
            resolver(true);
        }

        this.renderBuyCart();
    },

    ccCancel() {
        const dlg = document.getElementById('costChoiceModal');
        try { dlg && dlg.close(); } catch(e) {}
        if (typeof this._ccResolver === 'function') {
            const resolver = this._ccResolver;
            this._ccResolver = null;
            resolver(false);
        }
    },

    async saveInvoice() {
        if(!this.buyCart.length) return alert('السلة فارغة');
        const total = parseFloat(document.getElementById('buyCartTotal').dataset.val);
        const sid = document.getElementById('supIdTarget').value;
        const sup = Data.state.suppliers.find(x=>x.id===sid);

        if(!confirm(`اعتماد فاتورة بقيمة ${App.fmt(total)}؟`)) return;


        if (this.buyCart.some(x => x.isNewPrice)) {
            const ok = await new Promise((resolve) => {
                this._ccResolver = resolve;
                const opened = this.ccOpen();
                if (!opened) resolve(true);
            });
            if (!ok) return;
        }

        const rate = App.rate();



        const usdFromStoredSell = (p, storedSell) => {
            const v = parseFloat(storedSell) || 0;
            if (v <= 0) return 0;
            return p.isSyrian ? (rate > 0 ? (v / rate) : 0) : v;
        };
        const storedSellFromUSD = (p, sellUSD) => {
            const v = parseFloat(sellUSD) || 0;
            if (v <= 0) return 0;
            return p.isSyrian ? Math.round(v * rate) : App.round(v);
        };
        const marginPct = (sellUSD, costUSD) => {
            const s = parseFloat(sellUSD) || 0;
            const c = parseFloat(costUSD) || 0;
            if (c <= 0 || s <= 0) return null;
            return ((s - c) / c) * 100;
        };

        this.buyCart.forEach(it => {

            let p = Data.state.products.find(x => x.name === it.name || x.id === it.id);
            if (p) {
                const oldQty  = parseFloat(p.qty)  || 0;
                const oldCost = parseFloat(p.cost) || 0;
                const buyQty  = parseFloat(it.qty)  || 0;
                const buyCost = parseFloat(it.cost) || 0;


                const mRetail = marginPct(usdFromStoredSell(p, p.sell), oldCost);
                const mWhole  = marginPct(usdFromStoredSell(p, p.sellWhole), oldCost);

                const newQty = oldQty + buyQty;





                const choice = it.choice || (it.isNewPrice ? 'avg' : 'new');
                if (choice === 'old') {

                    p.cost = oldCost;
                } else if (choice === 'new') {
                    p.cost = App.round(buyCost);
                } else {
                    if (newQty > 0 && buyQty > 0 && buyCost >= 0) {
                        const avg = ((oldQty * oldCost) + (buyQty * buyCost)) / newQty;
                        p.cost = App.round(avg);
                    }
                }

                p.lastCost = buyCost;



                const newCost = parseFloat(p.cost) || 0;
                if (newCost > 0 && oldCost > 0 && Math.abs(newCost - oldCost) > 0.00001) {
                    if (mRetail != null) {
                        const newSellUSD = newCost * (1 + (mRetail / 100));
                        p.sell = storedSellFromUSD(p, newSellUSD);
                    }
                    if (mWhole != null) {
                        const newWholeUSD = newCost * (1 + (mWhole / 100));
                        p.sellWhole = storedSellFromUSD(p, newWholeUSD);
                    }


                    if (p.isSyrian) {
                        p.costSYP = Math.round(newCost * rate);
                    }
                }

                p.qty = App.round(newQty);
            }
        });

        sup.debt = App.round(sup.debt + total);

        const stockValue = parseFloat(document.getElementById('buyStockValue')?.dataset.val || '0') || 0;
        const costChoices = this.buyCart
            .filter(x => x.isNewPrice)
            .reduce((m, it) => { m[it.name] = it.choice; return m; }, {});
        
        Data.state.invoices.unshift({
            no:'S-'+Date.now(), 
            type:'buy', 
            date: App.getSysDate(),
            cust:sup.name, 
            items:[...this.buyCart], 
            total, paid:0, rest:total,
            stockValue,
            costChoices
        });
        
        Data.save(); 
        document.getElementById('supModal').close(); 
        this.removeFloatingBtn(); 
        App.refreshAll();
        showToast('✅ تم التوريد وتحديث الأسعار');
    },

    minimize() {
        document.getElementById('supModal').close();
        this.isMinimized = true;
        if (!document.getElementById('restore-buy-btn')) {
            const btn = document.createElement('div');
            btn.id = 'restore-buy-btn';
            btn.innerHTML = `🛒 فاتورة شراء (${this.buyCart.length})`;
            btn.style.cssText = "position:fixed; bottom:100px; right:20px; background:var(--blue); color:#fff; padding:10px 20px; border-radius:30px; z-index:9999; cursor:pointer; box-shadow:0 5px 15px rgba(0,0,0,0.5); font-weight:bold; border:2px solid #fff; animation: bounce 2s infinite;";
            btn.onclick = () => Suppliers.restore();
            document.body.appendChild(btn);
        }
        showToast('⏬ تم التصغير');
    },

    restore() {
        document.getElementById('supModal').showModal();
        this.removeFloatingBtn();
    },

    removeFloatingBtn() {
        const btn = document.getElementById('restore-buy-btn');
        if (btn) btn.remove();
        this.isMinimized = false;
    },

    open(id) {
        const s = Data.state.suppliers.find(x => x.id === id); 
        document.getElementById('supTitle').textContent = s.name;
        document.getElementById('supIdTarget').value = s.id; 
        this.tab('buy'); 
        if (!this.isMinimized) { this.buyCart = []; this.renderBuyCart(); }
        document.getElementById('supModal').showModal(); 
    },

    showLedger(id) {
        const sup = Data.state.suppliers.find(x => x.id === id);
        if (!sup) return;

        const lblBuy = document.getElementById('lblBuy');
        const lblPay = document.getElementById('lblPay');
        if (lblBuy) lblBuy.textContent = 'شراء:';
        if (lblPay) lblPay.textContent = 'تسديد:';

        document.getElementById('ledgerCustName').innerText = `كشف مورد: ${sup.name}`;
        const logs = Data.state.invoices
            .filter(i => i.cust === sup.name && (i.type === 'buy' || i.type === 'sup_payment'))
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        const tbody = document.getElementById('ledgerRows');
        if (tbody) tbody.innerHTML = '';

        let balance = 0;
        let totalDebit = 0;
        let totalCredit = 0;
        const rows = [];

        logs.forEach(log => {
            const isBuy = (log.type === 'buy');
            const amt = parseFloat(log.total || log.paid || 0) || 0;

            if (isBuy) { balance += amt; totalDebit += amt; }
            else { balance -= amt; totalCredit += amt; }

            rows.push({
                date: (log.date || '').slice(0, 10),
                desc: isBuy ? 'شراء' : 'دفعة',
                dr: isBuy ? amt : 0,
                cr: !isBuy ? amt : 0,
                bal: balance
            });

            if (tbody) {
                tbody.innerHTML += `<tr><td>${(log.date || '').slice(0, 10)}</td><td>${isBuy ? 'شراء' : 'دفعة'}</td><td style="color:var(--danger)">${isBuy ? App.fmt(amt) : '-'}</td><td style="color:var(--success)">${!isBuy ? App.fmt(amt) : '-'}</td><td>${App.fmt(Math.abs(balance))}</td></tr>`;
            }
        });

        const elBuy = document.getElementById('ledTotalBuy');
        const elPay = document.getElementById('ledTotalPay');
        if (elBuy) elBuy.textContent = App.fmt(totalDebit);
        if (elPay) elPay.textContent = App.fmt(totalCredit);

        document.getElementById('ledBalance').innerText = App.fmt(sup.debt);

        if (Ledger && Ledger.set) {
            Ledger.set({ kind: 'sup', name: sup.name, phone: sup.phone || '', rows, totalDebit, totalCredit, balance: sup.debt });
        }

        document.getElementById('ledgerModal').showModal();
    },

    
openPayModal(id) {
        const sup = Data.state.suppliers.find(x => x.id === id);
        if(!sup) return;
        document.getElementById('spSupId').value = id;
        document.getElementById('spName').innerText = sup.name;
        document.getElementById('spCurrentDebt').innerText = App.fmt(sup.debt);
        document.getElementById('spAmount').value = '';
        document.getElementById('supPayModal').showModal();
    },

    executePay() {
        const id = document.getElementById('spSupId').value;
        const amountRaw = App.num(document.getElementById('spAmount').value);
        const currency = document.getElementById('spCurrency').value;
        const sup = Data.state.suppliers.find(x => x.id === id);

        if (!sup || amountRaw <= 0) return alert('⚠️ المبلغ خطأ');

        const isUSD = (currency === 'usd');
        const amountUSD = isUSD ? App.round(amountRaw) : App.round(amountRaw / App.rate());

        if (isUSD) {
            if(Data.state.money.cashUSD < amountRaw) return alert('⚠️ الرصيد (دولار) لا يكفي');
            Data.state.money.cashUSD = App.round(Data.state.money.cashUSD - amountRaw);
        } else {
            if(Data.state.money.cashLocal < amountRaw) return alert('⚠️ الرصيد (سوري) لا يكفي');
            Data.state.money.cashLocal = App.round(Data.state.money.cashLocal - amountRaw);
        }

        

        // ✅ Reduce supplier debt
        sup.debt = App.round((sup.debt || 0) - amountUSD);
        if (Math.abs(sup.debt) < 0.01) sup.debt = 0;

        Data.state.invoices.unshift({
			no: Data.nextSeq('SP'),
            type: 'sup_payment',
            date: App.getSysDate(),
            cust: sup.name,
            total: amountUSD, paid: amountUSD, rest: 0,
            currencyNote: isUSD ? 'USD' : 'SYP'
        });

        Data.save(); 
        document.getElementById('supPayModal').close(); 
        App.refreshAll();
        showToast('✅ تم التسديد');
    },
};
;
/* ===== crs/features/customers.js ===== */
const Customers = {
    add() { 
        const n = prompt('اسم الزبون الجديد:'); 
        if(n) { 
            const p = prompt('رقم الموبايل:', '963'); 
            const limit = prompt('سقف الدين ($):', '0'); 
            Data.state.customers.push({id:'C'+Date.now(), name:n, phone:p||'', bal:0, limit: parseFloat(limit) || 0}); 
            Data.save(); App.refreshAll(); 
            showToast(`تمت إضافة ${n}`);
        } 
    },
    
    render() { 
        const container = document.getElementById('custList');
        if(!container) return;
        container.innerHTML = (Data.state.customers || []).map(c => `
            <div class="list-item" style="border-right:4px solid ${c.bal > 0 ? 'var(--danger)' : 'var(--success)'}">
                <div style="text-align:right">
                    <b>${c.name}</b> <small style="color:#777">${c.limit > 0 ? '(سقف: ' + c.limit + '$)' : ''}</small><br>
                    <small style="color:${c.bal > 0 ? 'var(--danger)' : 'var(--success)'}">
                        ${c.bal > 0 ? 'عليه دين' : 'له رصيد'}: ${App.fmt(Math.abs(c.bal))}
                    </small>
                </div>
                <div style="display:flex; gap:5px">
                    <button class="btn-text" onclick="Customers.showLedger('${c.id}')">📜 كشف</button>
                    <button class="btn-text" style="color:var(--success); border-color:var(--success)" onclick="Customers.openPayModal('${c.id}')">💵 قبض</button>
                </div>
            </div>`).join(''); 
    },
    
    showLedger(id) {
        const cust = Data.state.customers.find(x => x.id === id);
        if (!cust) return;

        const lblBuy = document.getElementById('lblBuy');
        const lblPay = document.getElementById('lblPay');
        if (lblBuy) lblBuy.textContent = 'مبيعات:';
        if (lblPay) lblPay.textContent = 'قبض:';

        document.getElementById('ledgerCustName').innerText = `كشف حساب: ${cust.name}`;
        const logs = Data.state.invoices
            .filter(i => i.cust === cust.name && (i.type === 'sale' || i.type === 'payment' || i.type === 'cust_payment' || !i.type))
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        const tbody = document.getElementById('ledgerRows');
        if (tbody) tbody.innerHTML = '';

        let balance = 0;
        let totalDebit = 0;
        let totalCredit = 0;
        const rows = [];

        logs.forEach(log => {
            const isSale = (log.type === 'sale' || !log.type);
            const amt = parseFloat(log.total || log.paid || 0) || 0;

            if (isSale) { balance += amt; totalDebit += amt; }
            else { balance -= amt; totalCredit += amt; }

            rows.push({
                date: (log.date || '').slice(0, 10),
                desc: isSale ? 'مبيع' : 'قبض',
                dr: isSale ? amt : 0,
                cr: !isSale ? amt : 0,
                bal: balance
            });

            if (tbody) {
                tbody.innerHTML += `<tr style="border-bottom:1px solid #222"><td>${(log.date || '').slice(0, 10)}</td><td style="text-align:right">${isSale ? 'مبيع' : 'قبض'}</td><td style="color:var(--danger)">${isSale ? App.fmt(amt) : '-'}</td><td style="color:var(--success)">${!isSale ? App.fmt(amt) : '-'}</td><td style="font-weight:bold">${App.fmt(Math.abs(balance))}</td></tr>`;
            }
        });

        const elBuy = document.getElementById('ledTotalBuy');
        const elPay = document.getElementById('ledTotalPay');
        if (elBuy) elBuy.textContent = App.fmt(totalDebit);
        if (elPay) elPay.textContent = App.fmt(totalCredit);

        document.getElementById('ledBalance').innerText = App.fmt(cust.bal);

        if (Ledger && Ledger.set) {
            Ledger.set({ kind: 'cust', name: cust.name, phone: cust.phone || '', rows, totalDebit, totalCredit, balance: cust.bal });
        }

        document.getElementById('ledgerModal').showModal();
    },

    
openPayModal(id) {
        const cust = Data.state.customers.find(x => x.id === id);
        if(!cust) return;
        document.getElementById('cpCustId').value = id;
        document.getElementById('cpName').innerText = cust.name;
        document.getElementById('cpCurrentBal').innerText = App.fmt(cust.bal);
        document.getElementById('cpAmount').value = '';
        document.getElementById('custPayModal').showModal();
    },

    executePay() {
        const id = document.getElementById('cpCustId').value;
        const amountRaw = App.num(document.getElementById('cpAmount').value);
        const currency = document.getElementById('cpCurrency').value;
        const cust = Data.state.customers.find(x => x.id === id);

        if(!cust || amountRaw <= 0) return alert('⚠️ المبلغ غير صحيح');
        
        const isUSD = (currency === 'usd');
        const amountUSD = isUSD ? App.round(amountRaw) : App.round(amountRaw / App.rate());

        // ✅ Reduce customer debt / credit balance
        cust.bal = App.round((cust.bal || 0) - amountUSD);
        if (Math.abs(cust.bal) < 0.01) cust.bal = 0;
        if (isUSD) Data.state.money.cashUSD = App.round(Data.state.money.cashUSD + amountRaw);
        else Data.state.money.cashLocal = App.round(Data.state.money.cashLocal + amountRaw);

        Data.state.invoices.unshift({ 
			no: Data.nextSeq('CP'), 
            type: 'cust_payment', 
            date: App.getSysDate(),
            cust: cust.name, 
            total: amountUSD, paid: amountUSD, rest: 0,
            currencyNote: isUSD ? 'USD' : 'SYP'
        });

        Data.save(); 
        document.getElementById('custPayModal').close(); 
        App.refreshAll();
        showToast(`✅ تم قبض ${amountRaw} من ${cust.name}`);
    },
};

;

/* ===== crs/features/ledger_share.js ===== */
const Ledger = {
    ctx: null,

    set(ctx) {
        this.ctx = ctx || null;
        this.renderActions();
    },

    renderActions() {
        const d = document.getElementById('ledgerActions');
        if (!d) return;
        d.innerHTML = `
            <button class="btn-main" style="background:#333; color:#fff" onclick="Ledger.previewPDF()">📄 معاينة PDF</button>
            <button class="btn-main" style="background:#25D366; color:#fff" onclick="Ledger.sendWhatsApp()">💬 إرسال واتساب</button>
        `;
    },

    _fmt(n) {
        const useSyp = !!App.viewInSyp;
        const factor = useSyp ? App.rate() : 1;
        const sym = useSyp ? (' ' + App.getCurSymbol()) : ' $';
        return App.fmtMoney((Number(n) || 0) * factor, useSyp) + sym;
    },

    sendWhatsApp() {
        const ctx = this.ctx;
        if (!ctx) return alert('⚠️ افتح كشف الحساب أولاً');

        let phone = (ctx.phone || '').trim();
        if (!phone) {
            const input = prompt('📞 أدخل رقم واتساب (963...):', '963');
            if (!input) return;
            phone = input.trim();
        }

        const conf = Data.state.config || {};
        const title = (ctx.kind === 'sup') ? 'كشف حساب مورد' : 'كشف حساب زبون';
        const labelBal = (ctx.kind === 'sup') ? 'الرصيد (علينا له)' : 'الرصيد (على الزبون)';

        const now = (App.getSysDate ? App.getSysDate() : new Date().toISOString());
        const rows = (ctx.rows || []).slice(-10);

        let txt = `*${conf.shopName || 'مركز ورد'}* 🌸\n`;
        txt += `📑 ${title}: *${ctx.name}*\n`;
        txt += `📅 ${now.slice(0,16).replace('T',' ')}\n`;
        txt += `----------------\n`;
        txt += `${labelBal}: *${this._fmt(ctx.balance)}*\n`;
        txt += `مدين: ${this._fmt(ctx.totalDebit)} | دائن: ${this._fmt(ctx.totalCredit)}\n`;
        txt += `----------------\n`;

        rows.forEach(r => {
            const dr = r.dr ? `مدين ${this._fmt(r.dr)}` : '';
            const cr = r.cr ? `دائن ${this._fmt(r.cr)}` : '';
            txt += `▫️ ${r.date} - ${r.desc} | ${dr} ${cr} | رصيد: ${this._fmt(r.bal)}\n`;
        });

        txt += `\nشكراً لزيارتكم! 🌹`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(txt)}`, '_blank');
    },

    previewPDF() {
        if (typeof html2pdf === 'undefined') return alert('⚠️ مكتبة PDF غير محملة');
        const ctx = this.ctx;
        if (!ctx) return alert('⚠️ افتح كشف الحساب أولاً');

        const activeModal = document.querySelector('dialog[open]');
        if (activeModal) activeModal.close();

        const conf = Data.state.config || {};
        const title = (ctx.kind === 'sup') ? 'ACCOUNT STATEMENT (SUPPLIER)' : 'ACCOUNT STATEMENT (CUSTOMER)';
        const titleAr = (ctx.kind === 'sup') ? 'كشف حساب مورد' : 'كشف حساب زبون';
        const logoHtml = conf.logo ? `<img src="${conf.logo}" style="height:80px; max-width:100%; object-fit:contain;">` : '';
        const now = (App.getSysDate ? App.getSysDate() : new Date().toISOString());
        const dateStr = now.slice(0, 10);

        const useSyp = !!App.viewInSyp;
        const factor = useSyp ? App.rate() : 1;
        const sym = useSyp ? (' ' + App.getCurSymbol()) : ' $';
        const fmtn = (n) => App.fmtMoney((Number(n) || 0) * factor, useSyp) + sym;

        const overlay = document.createElement('div');
        overlay.id = 'pdf-ledger-overlay';
        overlay.style.cssText = `
            position:fixed; inset:0; background:rgba(0,0,0,0.95); z-index:999999;
            overflow:auto; padding:20px; box-sizing:border-box;
        `;

        let scaleFactor = Math.min(window.innerWidth / 850, 1);
        let currentZoom = scaleFactor;

        const rowsHtml = (ctx.rows || []).map((r,i) => `
            <tr>
                <td style="text-align:center">${i+1}</td>
                <td style="text-align:center">${r.date}</td>
                <td style="text-align:right">${r.desc}</td>
                <td style="text-align:center">${r.dr ? fmtn(r.dr) : '-'}</td>
                <td style="text-align:center">${r.cr ? fmtn(r.cr) : '-'}</td>
                <td style="text-align:center; font-weight:bold">${fmtn(r.bal)}</td>
            </tr>
        `).join('');

        overlay.innerHTML = `
            <div style="display:flex; justify-content:center; padding-bottom:90px;">
                <div id="ledger-element" class="a4-page" style="transform-origin: top center; transform: scale(${scaleFactor});">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div style="width:35%; text-align:right;">
                            <h2 style="margin:0; font-size:20px;">${conf.shopName || 'مركز ورد'}</h2>
                            <div style="font-size:11px;">${conf.shopAddr || ''}</div>
                            <div style="font-size:11px; direction:ltr;">${conf.shopPhone || ''}</div>
                        </div>
                        <div style="width:30%; text-align:center;">${logoHtml}</div>
                        <div style="width:35%; text-align:left;">
                            <div style="font-size:13px; font-weight:bold;">${title}</div>
                            <div style="font-size:12px; font-weight:bold;">${titleAr}</div>
                            <div style="font-size:11px;">${dateStr}</div>
                        </div>
                    </div>

                    <div style="border-bottom:2px solid #000; margin:12px 0;"></div>

                    <div style="display:flex; justify-content:space-between; border:1px solid #000; padding:8px; font-size:12px;">
                        <div><b>الاسم:</b> ${ctx.name}</div>
                        <div><b>الرصيد:</b> ${fmtn(ctx.balance)}</div>
                    </div>

                    <table style="width:100%; border-collapse:collapse; margin-top:12px; font-size:12px;">
                        <thead>
                            <tr>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">م</th>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">التاريخ</th>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">البيان</th>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">مدين</th>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">دائن</th>
                                <th style="border:1px solid #000; padding:6px; background:#e0e0e0;">الرصيد</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:20px; border:1px solid #000;">لا توجد حركات</td></tr>`}
                        </tbody>
                    </table>

                    <div style="display:flex; justify-content:flex-end; margin-top:15px;">
                        <table style="border-collapse:collapse; font-size:12px;">
                            <tr>
                                <td style="border:1px solid #000; padding:6px; background:#e0e0e0;">إجمالي مدين</td>
                                <td style="border:1px solid #000; padding:6px; text-align:center;">${fmtn(ctx.totalDebit)}</td>
                            </tr>
                            <tr>
                                <td style="border:1px solid #000; padding:6px; background:#e0e0e0;">إجمالي دائن</td>
                                <td style="border:1px solid #000; padding:6px; text-align:center;">${fmtn(ctx.totalCredit)}</td>
                            </tr>
                            <tr>
                                <td style="border:1px solid #000; padding:6px; background:#e0e0e0; font-weight:bold;">الرصيد</td>
                                <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold;">${fmtn(ctx.balance)}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="text-align:center; margin-top:30px; font-size:10px; border-top:1px solid #000; padding-top:5px;">نظام ورد للمحاسبة - 0992346502</div>
                </div>
            </div>

            <style>
                .a4-page { width: 210mm; min-height: 297mm; background:#fff; color:#000; padding: 15mm; box-sizing:border-box; direction: rtl; font-family: sans-serif; }
                .a4-page * { color:#000 !important; border-color:#000 !important; }
            </style>
        `;

        const btnBar = document.createElement('div');
        btnBar.style.cssText = `position:fixed; bottom:20px; left:0; width:100%; display:flex; justify-content:center; gap:10px; z-index:1000000;`;
        btnBar.innerHTML = `
            <button id="led-zoom-out" style="background:#333;color:#fff;border:1px solid #555;width:45px;height:45px;border-radius:50%;font-size:18px;">➖</button>
            <button id="led-zoom-reset" style="background:#333;color:#fff;border:1px solid #555;width:70px;height:45px;border-radius:25px;font-size:12px;">${Math.round(currentZoom*100)}%</button>
            <button id="led-zoom-in" style="background:#333;color:#fff;border:1px solid #555;width:45px;height:45px;border-radius:50%;font-size:18px;">➕</button>
            <button id="led-save" style="background:#10b981;color:#fff;border:none;padding:12px 25px;border-radius:30px;font-weight:bold;">💾 حفظ PDF</button>
            <button id="led-close" style="background:#ef4444;color:#fff;border:none;padding:12px 25px;border-radius:30px;font-weight:bold;">❌ إغلاق</button>
        `;
        overlay.appendChild(btnBar);
        document.body.appendChild(overlay);

        const el = document.getElementById('ledger-element');
        const applyZoom = () => {
            currentZoom = Math.max(0.6, Math.min(2.5, currentZoom));
            if (el) el.style.transform = `scale(${currentZoom})`;
            const z = document.getElementById('led-zoom-reset');
            if (z) z.textContent = Math.round(currentZoom*100) + '%';
        };

        document.getElementById('led-close').onclick = () => { try { overlay.remove(); } catch(e){} };
        document.getElementById('led-zoom-in').onclick = () => { currentZoom += 0.1; applyZoom(); };
        document.getElementById('led-zoom-out').onclick = () => { currentZoom -= 0.1; applyZoom(); };
        document.getElementById('led-zoom-reset').onclick = () => { currentZoom = scaleFactor; applyZoom(); };


        let lastDist = null;
        overlay.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches.length === 2) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy);
                if (lastDist !== null) {
                    currentZoom += (dist - lastDist) / 400;
                    applyZoom();
                }
                lastDist = dist;
            } else {
                lastDist = null;
            }
        }, { passive: false });
        overlay.addEventListener('touchend', () => { lastDist = null; });

        document.getElementById('led-save').onclick = () => {
            const suggested = `Statement_${ctx.kind}_${(ctx.name || '').replace(/\s+/g,'_')}_${dateStr}.pdf`;
            let fileName = prompt('📝 اسم ملف كشف الحساب PDF:', suggested);
            if (fileName === null) return;
            fileName = (fileName || '').trim();
            if (!fileName) return alert('⚠️ يجب كتابة اسم للملف');
            if (!fileName.toLowerCase().endsWith('.pdf')) fileName += '.pdf';

            showToast('⏳ جاري حفظ ملف PDF...');
            const prev = el.style.transform;
            el.style.transform = 'scale(1)';

            const opt = {
                margin: 0,
                filename: fileName,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            html2pdf().set(opt).from(el).save().then(() => {
                el.style.transform = prev;
                showToast('✅ تم حفظ ملف PDF');
            }).catch(err => {
                el.style.transform = prev;
                console.error(err);
                alert('خطأ في الحفظ: ' + err.message);
            });
        };

        applyZoom();
    }
};
try{window.Ledger=Ledger;}catch(e){}

/* ===== crs/features/money.js ===== */
const Money = {
    useSyp: true, 
    filterMode: 'daily',
    activeWalletIndex: null,

    init() {
        if (!Data.state.money) Data.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] };
        if (!Data.state.money.wallets) Data.state.money.wallets = []; 


	    this.ensureSafeWallet();

        this.renderInputs();
        this.renderWallets();
        this.renderAllLogs();
    },

	// =====================================================



	// =====================================================
	closeDay() {
	    try {
	        const money = Data.state.money || (Data.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] });
	        const rate = App.rate();
	        const expectedUSD = Number.isFinite(parseSafeNumber(money.cashUSD)) ? parseSafeNumber(money.cashUSD) : 0;
	        const expectedLocal = Number.isFinite(parseSafeNumber(money.cashLocal)) ? parseSafeNumber(money.cashLocal) : 0;


	        const countedUsdRaw = prompt('🔒 إغلاق اليوم\n\n💵 أدخل الموجود الفعلي بالدولار بالدرج:', App.round(expectedUSD));
	        if (countedUsdRaw === null) return;
	        const countedLocalRaw = prompt('🔒 إغلاق اليوم\n\n💰 أدخل الموجود الفعلي بالليرة السورية بالدرج:', Math.round(expectedLocal));
	        if (countedLocalRaw === null) return;

	        const countedUSD = parseSafeNumber(countedUsdRaw);
	        const countedLocal = parseSafeNumber(countedLocalRaw);
	        if (!Number.isFinite(countedUSD) || !Number.isFinite(countedLocal) || countedUSD < 0 || countedLocal < 0) {
	            return alert('⚠️ الأرقام غير صالحة. اكتب أرقام موجبة فقط.');
	        }


	        const diffUSD = App.round(countedUSD - expectedUSD);
	        const diffLocal = Math.round(countedLocal - expectedLocal);

	        const hasUsdDiff = Math.abs(diffUSD) >= 0.01;
	        const hasLocDiff = Math.abs(diffLocal) >= 1;

	        if (hasUsdDiff) {
	            this._logCashOverShort(diffUSD, 'USD');
	        }
	        if (hasLocDiff) {
	            this._logCashOverShort(diffLocal, 'SYP');
	        }


	        money.cashUSD = App.round(countedUSD);
	        money.cashLocal = Math.round(countedLocal);


	        const cfg = Data.state.config || (Data.state.config = {});
	        const defFloatUSD = Number.isFinite(parseSafeNumber(cfg.floatUSD)) ? parseSafeNumber(cfg.floatUSD) : 0;
	        const defFloatLocal = Number.isFinite(parseSafeNumber(cfg.floatLocal)) ? parseSafeNumber(cfg.floatLocal) : 0;

	        const floatUsdRaw = prompt('💡 فكة لبكرا\n\nقديش بدك تترك دولار بالدرج لليوم التالي؟', App.round(defFloatUSD));
	        if (floatUsdRaw === null) return;
	        const floatLocalRaw = prompt('💡 فكة لبكرا\n\nقديش بدك تترك ليرة بالدرج لليوم التالي؟', Math.round(defFloatLocal));
	        if (floatLocalRaw === null) return;

	        const floatUSD = Math.max(0, App.round(parseSafeNumber(floatUsdRaw) || 0));
	        const floatLocal = Math.max(0, Math.round(parseSafeNumber(floatLocalRaw) || 0));

	        if (floatUSD > money.cashUSD + 0.0001) return alert('⚠️ الفكة (USD) أكبر من الموجود بالدرج.');
	        if (floatLocal > money.cashLocal + 0.0001) return alert('⚠️ الفكة (SYP) أكبر من الموجود بالدرج.');


	        cfg.floatUSD = floatUSD;
	        cfg.floatLocal = floatLocal;


	        const depUSD = App.round(money.cashUSD - floatUSD);
	        const depLocal = Math.round(money.cashLocal - floatLocal);

	        const safeIndex = this.ensureSafeWallet();
	        const safeW = money.wallets[safeIndex];
	        if (!safeW) return alert('⚠️ خطأ: لم يتم العثور على الخزنة الرئيسية.');

	        if (depUSD > 0.0001) {
	            money.cashUSD = App.round(money.cashUSD - depUSD);
	            safeW.balUSD = App.round((parseSafeNumber(safeW.balUSD) || 0) + depUSD);
	            this._logDeposit(depUSD, 'USD', safeW.name);
	        }
	        if (depLocal > 0) {
	            money.cashLocal = Math.round(money.cashLocal - depLocal);
	            safeW.balLocal = Math.round((parseSafeNumber(safeW.balLocal) || 0) + depLocal);
	            this._logDeposit(depLocal, 'SYP', safeW.name);
	        }


	        money.cashUSD = App.round(floatUSD);
	        money.cashLocal = Math.round(floatLocal);

	        Data.save();
	        App.refreshAll();
	        showToast('✅ تم إغلاق اليوم وترحيل الإيراد بنجاح');
	    } catch (e) {
	        console.error('closeDay error', e);
	        alert('❌ حدث خطأ أثناء إغلاق اليوم: ' + (e && e.message ? e.message : e));
	    }
	},

	ensureSafeWallet() {
	    const money = Data.state.money || (Data.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] });
	    if (!Array.isArray(money.wallets)) money.wallets = [];

	    let idx = money.wallets.findIndex(w => w && (w.isSafe === true || (w.name || '').trim() === 'الخزنة الرئيسية'));
	    if (idx !== -1) return idx;
	
	    money.wallets.unshift({ name: 'الخزنة الرئيسية', balUSD: 0, balLocal: 0, isSafe: true });
	    return 0;
	},

	_logCashOverShort(diff, currency) {

	    const isIncome = diff > 0;
	    const amountRaw = Math.abs(diff);
	    const isUSD = (currency === 'USD');
	    const amountInUSD = isUSD ? amountRaw : (amountRaw / App.rate());
	
		Data.state.invoices.unshift({
		    no: (isIncome ? Data.nextSeq('OVER') : Data.nextSeq('SHORT')),
	        type: isIncome ? 'income_ext' : 'expense',
	        date: App.getSysDate(),
	        cust: isIncome ? 'زيادة بالصندوق (تسوية)' : 'عجز بالصندوق (تسوية)',
	        total: App.round(amountInUSD),
	        paid: App.round(amountInUSD),
	        currencyNote: currency,
	        items: [{ name: 'Cash Over/Short', qty: 1, sell: App.round(amountInUSD), cost: 0 }],
	        note: `تسوية فرق الصندوق عند إغلاق اليوم | الفرق: ${diff.toLocaleString('en-US')} ${currency}`
	    });
	},

	_logDeposit(amountRaw, currency, targetName) {

    const isUSD = (currency === 'USD');
    const amountUSD = App.round(isUSD ? amountRaw : (amountRaw / App.rate()));

    Data.state.invoices.unshift({
        no: Data.nextSeq('DEP'),
        type: 'deposit',
        date: App.getSysDate(),
        cust: `ترحيل إيراد اليوم إلى ${targetName}`,

        total: amountUSD,
        paid: amountUSD,
        currencyNote: currency,
        amountRaw: amountRaw,
        items: [{ name: 'Deposit', qty: 1, sell: amountUSD, cost: 0 }],
        note: `تم ترحيل: ${amountRaw.toLocaleString('en-US')} ${currency} من الدرج إلى ${targetName}`
    });
},

    
adjustStartCash() {
    const newUsdRaw = prompt("💰 أدخل رصيد الدولار الفعلي بالدرج:", Data.state.money.cashUSD);
    if (newUsdRaw === null) return;
    const newLocalRaw = prompt(" أدخل رصيد الليرة الفعلي بالدرج:", Data.state.money.cashLocal);
    if (newLocalRaw === null) return;

    const newUsd = parseSafeNumber(newUsdRaw);
    const newLocal = parseSafeNumber(newLocalRaw);

    if (!Number.isFinite(newUsd) || !Number.isFinite(newLocal)) {
        alert("⚠️ الرقم غير صالح. اكتب رقم فقط (مسموح فواصل وأرقام عربية).");
        return;
    }

	    const oldUsd = Number.isFinite(parseSafeNumber(Data.state.money.cashUSD)) ? parseSafeNumber(Data.state.money.cashUSD) : 0;
	    const oldLocal = Number.isFinite(parseSafeNumber(Data.state.money.cashLocal)) ? parseSafeNumber(Data.state.money.cashLocal) : 0;
	    const diffUSD = App.round(newUsd - oldUsd);
	    const diffLocal = Math.round(newLocal - oldLocal);

	    if (Math.abs(diffUSD) >= 0.01 || Math.abs(diffLocal) >= 1) {
			Data.state.invoices.unshift({
			    no: Data.nextSeq('ADJ'),
	            type: 'cash_adjust',
            date: App.getSysDate(),
            cust: 'ضبط رصيد الصندوق يدوياً',
            total: App.round(Math.abs(diffUSD) + (Math.abs(diffLocal)/App.rate())),
            paid: App.round(Math.abs(diffUSD) + (Math.abs(diffLocal)/App.rate())),
            currencyNote: 'MIX',
            items: [{ name: 'Cash adjust', qty: 1, sell: App.round(Math.abs(diffUSD) + (Math.abs(diffLocal)/App.rate())), cost: 0 }],
	            note: `تعديل يدوي: فرق الدولار ${diffUSD.toLocaleString('en-US')} USD | فرق الليرة ${diffLocal.toLocaleString('en-US')} SYP`
	        });
	    }

    Data.state.money.cashUSD = App.round(newUsd);
    Data.state.money.cashLocal = Math.round(newLocal);
    Data.save(); 
    App.refreshAll();
    showToast("✅ تم تحديث الأرصدة");
},

openExchangeModal() {
        document.getElementById('exRate').value = App.rate();
        document.getElementById('exAmount').value = '';
        document.getElementById('exResult').textContent = '0';
        document.getElementById('exchangeModal').showModal();
    },

    calcExchange() {
        const type = document.getElementById('exType').value;
        const amount = parseSafeNumber(document.getElementById('exAmount').value) || 0;
        const rate = parseSafeNumber(document.getElementById('exRate').value) || 0;
        let result = 0; let symbol = '';

        if (type === 'usd_to_syp') {
            result = amount * rate; symbol = ' ل.س';
        } else {
            if (rate > 0) result = amount / rate; symbol = ' $';
        }
        document.getElementById('exResult').textContent = 
            (type === 'syp_to_usd' ? result : Math.round(result).toLocaleString('en-US')) + symbol;
    },

    executeExchange() {
        const type = document.getElementById('exType').value;
        const amount = parseSafeNumber(document.getElementById('exAmount').value) || 0;
        const rate = parseSafeNumber(document.getElementById('exRate').value) || 0;

        if (amount <= 0 || rate <= 0) return alert('⚠️ يرجى إدخال المبلغ والسعر بشكل صحيح');

        if (type === 'usd_to_syp') {
            if (Data.state.money.cashUSD < amount) return alert('⚠️ رصيد الدولار في الصندوق غير كافي!');
            Data.state.money.cashUSD -= amount;
            Data.state.money.cashLocal += (amount * rate);
            this.logWalletInvoice('EXCH', `تصريف: ${amount}$ بسعر ${rate}`, 0, true, 'USD');
        } else {
            if (Data.state.money.cashLocal < amount) return alert('⚠️ رصيد الليرة في الصندوق غير كافي!');
            Data.state.money.cashLocal -= amount;
            Data.state.money.cashUSD += (amount / rate);
            this.logWalletInvoice('EXCH', `تصريف: ${amount} ل.س بسعر ${rate}`, 0, true, 'USD');
        }
        Data.save();
        document.getElementById('exchangeModal').close();
        App.refreshAll();
        showToast('🔄 تم تصريف العملة بنجاح');
    },

    addWallet() {
        if (!Data.state.money.wallets) Data.state.money.wallets = [];
        const name = prompt('📦 اسم المحفظة (مثل: شام كاش، سيريتل):');
        if (!name) return;
        Data.state.money.wallets.push({ name: name, balUSD: 0, balLocal: 0 });
        Data.save(); 
        this.renderWallets(); 
        this.renderInputs();
        showToast(`✅ تمت إضافة محفظة ${name}`);
    },

    delWallet(index) {
        const w = Data.state.money.wallets[index];
        if (!confirm(`⚠️ حذف محفظة [${w.name}]؟\nأي رصيد فيها سيرجع للصندوق العام.`)) return;
        Data.state.money.cashUSD += w.balUSD || 0;
        Data.state.money.cashLocal += w.balLocal || 0;
        Data.state.money.wallets.splice(index, 1);
        Data.save(); App.refreshAll();
    },

    toggleMode() {
        this.useSyp = !this.useSyp;
        const btn = document.getElementById('currencyToggleBtn');
        if (btn) btn.textContent = this.useSyp ? `✅ العرض بالليرة` : '💲 العرض بالدولار';
        this.renderInputs();
        this.renderWallets();
        this.renderAllLogs();
    },

    renderInputs() {
        const m = Data.state.money || { cashUSD: 0, cashLocal: 0, wallets: [] };

        // ✅ Safe numbers (avoid NaN showing as 0 or breaking conversions)
        const cashUSD = parseSafeNumber(m.cashUSD);
        const cashLocal = parseSafeNumber(m.cashLocal);
        const safeUSD = Number.isFinite(cashUSD) ? cashUSD : 0;
        const safeLocal = Number.isFinite(cashLocal) ? cashLocal : 0;

        const elUSD = document.getElementById('home-cash-usd');
        const elLocal = document.getElementById('home-cash-local');


        if (elUSD) elUSD.textContent = App.fmtMoney(safeUSD, false) + " $";
        if (elLocal) {
            const dual = !!(window.CurrencyOps && Data.state && Data.state.config && Data.state.config.dualCurrencyDisplay);
            if (dual) elLocal.innerHTML = CurrencyOps.formatNewValue(safeLocal);
            else elLocal.textContent = App.fmtMoney(safeLocal, true);
        }

        const wallets = Array.isArray(m.wallets) ? m.wallets : [];
        const wUSD = wallets.reduce((a, w) => a + (Number.isFinite(parseSafeNumber(w.balUSD)) ? parseSafeNumber(w.balUSD) : 0), 0);
        const wLocal = wallets.reduce((a, w) => a + (Number.isFinite(parseSafeNumber(w.balLocal)) ? parseSafeNumber(w.balLocal) : 0), 0);

        const elWUsd = document.getElementById('home-wallets-usd');
        const elWLoc = document.getElementById('home-wallets-local');
        if (elWUsd) elWUsd.textContent = App.fmtMoney(wUSD, false) + " $";
        if (elWLoc) {
            const dual = !!(window.CurrencyOps && Data.state && Data.state.config && Data.state.config.dualCurrencyDisplay);
            if (dual) elWLoc.innerHTML = CurrencyOps.formatNewValue(wLocal);
            else elWLoc.textContent = App.fmtMoney(wLocal, true);
        }

        const totalInUSD = wUSD + (wLocal / App.rate());
        const totalDisp = this.useSyp ? (totalInUSD * App.rate()) : totalInUSD;
        const elTotal = document.getElementById('total-wallets');
        if (elTotal) {
            elTotal.textContent = this.useSyp
                ? ((window.CurrencyOps && Data.state && Data.state.config && Data.state.config.dualCurrencyDisplay) ? (CurrencyOps.formatNewValue(totalDisp) + ' <span class="curr-new">ل.س</span>') : (App.fmtMoney(totalDisp, true) + ' ل.س'))
                : (App.fmtMoney(totalDisp, false) + ' $');
        }
    },

    renderWallets() {
        const list = document.getElementById('walletsList');
        if (!list) return;
        const wallets = Data.state.money.wallets || [];
        if (wallets.length === 0) {
            list.innerHTML = `<div style="text-align:center; padding:20px; color:#777; border:1px dashed #444; border-radius:10px">لا توجد محافظ، أضف واحدة من الأعلى 👆</div>`;
            return;
        }
        list.innerHTML = wallets.map((w, i) => `
            <div class="wallet-card-modern">
                <div class="wallet-header">
                    <div class="wallet-icon">📱</div>
                    <div class="wallet-balance">
                        <div style="color:#aaa; font-size:0.8rem; margin-bottom:2px">${w.name}</div>
                        <h3>${App.fmtMoney(w.balUSD||0, false)} $</h3>
                        <small>${App.fmtMoney(w.balLocal||0, true)} ل.س</small>
                    </div>
                </div>
                <div class="wallet-actions">
                    <button class="w-btn sell" onclick="Money.operation(${i}, 'sell')"><span>📤</span> مبيع</button>
                    <button class="w-btn refill" onclick="Money.operation(${i}, 'buy')"><span>📥</span> شحن</button>
                    <button class="w-btn transfer" onclick="Money.operation(${i}, 'transfer')"><span>🔄</span> تحويل</button>
                    <button class="w-btn del" onclick="Money.delWallet(${i})">🗑️</button>
                </div>
            </div>`).join('');
    },

    renderAllLogs() {
        const now = new Date();
        let filterDate = new Date();
        if (this.filterMode === 'daily') filterDate.setHours(0,0,0,0);
        else if (this.filterMode === 'weekly') filterDate.setDate(now.getDate() - 7);
        else if (this.filterMode === 'monthly') filterDate.setDate(1); 
        else if (this.filterMode === 'yearly') filterDate.setMonth(0, 1); 

        const logs = Data.state.invoices.filter(i => new Date(i.date) >= filterDate);
        
        let stats = { sales: 0, custPay: 0, income: 0, expense: 0, supPay: 0, totalIn: 0, totalOut: 0 };
        let logHtml = '';
        const isSyp = this.useSyp;

        logs.forEach(inv => {
            const amt = this.useSyp ? (inv.total * App.rate()) : inv.total;
            const paid = this.useSyp ? ((inv.paid||0) * App.rate()) : (inv.paid||0);
            
            if (inv.type === 'sale') { stats.sales += paid; stats.totalIn += paid; } 
            else if (inv.type === 'cust_payment' || inv.type === 'payment') { stats.custPay += paid; stats.totalIn += paid; } 
            else if (inv.type === 'income_ext' || inv.type === 'income') { stats.income += amt; stats.totalIn += amt; } 
            else if (inv.type === 'expense') { stats.expense += amt; stats.totalOut += amt; } 
            else if (inv.type === 'sup_payment') { stats.supPay += paid; stats.totalOut += paid; }

            const isInc = ['sale', 'income_ext', 'payment', 'cust_payment', 'income'].includes(inv.type || 'sale');
            const displayAmt = isInc ? (inv.type==='sale'? paid : amt) : amt;

            logHtml += `<tr>
                <td>${inv.date.slice(11,16)}</td>
                <td style="text-align:right; font-size:0.8rem">${inv.cust} <span style="color:#777">(${this.getLabel(inv.type)})</span></td>
                <td style="color:var(--success)">${isInc ? Math.round(displayAmt).toLocaleString('en-US') : '-'}</td>
                <td style="color:var(--danger)">${!isInc ? Math.round(displayAmt).toLocaleString('en-US') : '-'}</td>
            </tr>`;
        });

        const summaryBox = document.getElementById('financialSummary');
        if (summaryBox) {
            summaryBox.innerHTML = `
                <div class="trade-box income">
                    <div class="trade-header"><span style="font-size:1.2rem">📥</span> مقبوضات</div>
                    <ul class="trade-list">
                        <li><span>🛒 مبيعات نقدية</span> <span>${App.fmtMoney(stats.sales, isSyp)}</span></li>
                        <li><span>🤝 تحصيل ديون</span> <span>${App.fmtMoney(stats.custPay, isSyp)}</span></li>
                        <li><span>📈 أرباح وإيراد</span> <span>${App.fmtMoney(stats.income, isSyp)}</span></li>
                    </ul>
                    <div class="trade-total" style="color:var(--success)">+${App.fmtMoney(stats.totalIn, isSyp)}</div>
                </div>

                <div class="trade-box expense">
                    <div class="trade-header"><span style="font-size:1.2rem">📤</span> مدفوعات</div>
                    <ul class="trade-list">
                        <li><span>💸 مصاريف تشغيل</span> <span>${App.fmtMoney(stats.expense, isSyp)}</span></li>
                        <li><span>🚚 سداد موردين</span> <span>${App.fmtMoney(stats.supPay, isSyp)}</span></li>
                    </ul>
                    <div class="trade-total" style="color:var(--danger)">-${App.fmtMoney(stats.totalOut, isSyp)}</div>
                </div>
            `;
        }

        document.getElementById('period-net').textContent = Math.round(stats.totalIn - stats.totalOut).toLocaleString('en-US');
        document.getElementById('moneyLogTable').innerHTML = logHtml || '<tr><td colspan="4">لا توجد حركة</td></tr>';
    },

    getLabel(type) {
        const map = { 'sale': 'مبيع', 'return': 'مرتجع', 'expense': 'مصروف', 'payment': 'دفعة', 'cust_payment': 'قبض', 'sup_payment': 'تسديد', 'income_ext': 'إيراد', 'buy': 'شراء' };
        return map[type] || type;
    },

    operation(index, type) {
        this.activeWalletIndex = index;
        document.getElementById('wOpIndex').value = index;
        document.getElementById('wOpType').value = type;
        
        const w = Data.state.money.wallets[index];
        let title = type === 'buy' ? '📥 شحن رصيد (إيداع)' : (type === 'sell' ? '📤 مبيع رصيد (سحب)' : '🔄 تحويل رصيد');
        document.getElementById('wOpTitle').textContent = `${title}: ${w.name}`;
        
        const custSelect = document.getElementById('wOpCust');
        if(type === 'transfer') {
            custSelect.innerHTML = `<option value="">-- اختر المحفظة الوجهة --</option>` + 
                Data.state.money.wallets.map((wallet, i) => i !== index ? `<option value="W-${i}">${wallet.name}</option>` : '').join('');
        } else {
            custSelect.innerHTML = `<option value="">-- كاش فوري (زبون عابر) --</option>` + 
                Data.state.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }
        
        document.getElementById('wOpAmount').value = '';
        document.getElementById('wOpRateInput').value = (type === 'sell' ? '5' : '0'); 
        this.calcOp();
        document.getElementById('walletOpModal').showModal();
    },

    calcOp() {
        const amt = parseFloat(document.getElementById('wOpAmount').value) || 0;
        const rate = parseFloat(document.getElementById('wOpRateInput').value) || 0;
        const profit = amt * (rate / 100);
        const type = document.getElementById('wOpType')?.value || '';



        const total = (type === 'buy') ? (amt - profit) : (amt + profit);

        document.getElementById('wOpProfit').textContent = Math.round(profit).toLocaleString('en-US');
        document.getElementById('wOpTotal').textContent = Math.round(total).toLocaleString('en-US');
    },

    executeOp() {
        const idx = parseInt(document.getElementById('wOpIndex').value);
        const type = document.getElementById('wOpType').value;
        const sourceW = Data.state.money.wallets[idx];
        const amt = parseFloat(document.getElementById('wOpAmount').value) || 0;
        const currency = document.getElementById('wOpCurrency').value;
        const targetId = document.getElementById('wOpCust').value;
        
        const ratePercent = parseFloat(document.getElementById('wOpRateInput').value) || 0;
        const profit = amt * (ratePercent / 100);
        const total = (type === 'buy') ? (amt - profit) : (amt + profit);

        if (amt <= 0) return alert("المبلغ غير صحيح");

        if (type === 'buy' && total <= 0) return alert("نسبة الربح غير منطقية (المدفوع أصبح <= 0)");
        const isUSD = (currency === 'usd');
        
        if (type === 'transfer') {
            if (!targetId.startsWith('W-')) return alert("اختر الوجهة!");
            const targetIdx = parseInt(targetId.split('-')[1]);
            const targetW = Data.state.money.wallets[targetIdx];
            if (isUSD) {
                if(sourceW.balUSD < total) return alert("الرصيد غير كافي!");
                sourceW.balUSD -= total; targetW.balUSD += amt; Data.state.money.cashUSD += profit; 
            } else {
                if(sourceW.balLocal < total) return alert("الرصيد غير كافي!");
                sourceW.balLocal -= total; targetW.balLocal += amt; Data.state.money.cashLocal += profit;
            }
            this.logWalletInvoice('TRF', `تحويل: ${sourceW.name} > ${targetW.name}`, profit, isUSD, currency);
            this._logWalletOp({
                type: 'transfer',
                wallet: sourceW.name,
                target: targetW.name,
                currency: isUSD ? 'USD' : 'SYP',
                amount: amt,
                profit: profit,
                total: total,
                note: `تحويل ${sourceW.name} → ${targetW.name}`
            });
        }
        else if (type === 'sell') {
            if (isUSD) {
                if(sourceW.balUSD < amt) return alert("رصيد المحفظة لا يكفي!");
                sourceW.balUSD -= amt; Data.state.money.cashUSD += total; 
            } else {
                if(sourceW.balLocal < amt) return alert("رصيد المحفظة لا يكفي!");
                sourceW.balLocal -= amt; Data.state.money.cashLocal += total;
            }
            this.logWalletInvoice('W-SELL', `مبيع رصيد: ${sourceW.name}`, profit, isUSD, currency);
            this._logWalletOp({
                type: 'sell',
                wallet: sourceW.name,
                target: targetId || '',
                currency: isUSD ? 'USD' : 'SYP',
                amount: amt,
                profit: profit,
                total: total,
                note: `مبيع رصيد: ${sourceW.name}`
            });
        } 
        else if (type === 'buy') {
            if (isUSD) {

                if(total < 0) return alert("قيمة الربح غير منطقية!");
                if(Data.state.money.cashUSD < total) return alert("لا يوجد كاش كافي للشحن!");
                Data.state.money.cashUSD -= total; sourceW.balUSD += amt; 
            } else {
                if(total < 0) return alert("قيمة الربح غير منطقية!");
                if(Data.state.money.cashLocal < total) return alert("لا يوجد كاش كافي للشحن!");
                Data.state.money.cashLocal -= total; sourceW.balLocal += amt;
            }
            this.logWalletInvoice('W-BUY', `شحن محفظة: ${sourceW.name}`, profit, isUSD, currency);
            this._logWalletOp({
                type: 'buy',
                wallet: sourceW.name,
                target: targetId || '',
                currency: isUSD ? 'USD' : 'SYP',
                amount: amt,
                profit: profit,
                total: total,
                note: `شحن محفظة: ${sourceW.name}`
            });
        }

        Data.save(); 
        document.getElementById('walletOpModal').close(); 
        App.refreshAll(); 
        showToast("✅ تمت العملية بنجاح");
    },


    _logWalletOp(op) {
        try {
            if (!Data.state.walletOps) Data.state.walletOps = [];
            if (!Array.isArray(Data.state.walletOps)) Data.state.walletOps = [];

            Data.state.walletOps.unshift({
                id: 'WOP-' + Date.now() + '-' + Math.floor(Math.random()*1000),
                date: App.getSysDate(),
                type: op.type || 'op',
                wallet: op.wallet || '',
                target: op.target || '',
                currency: (op.currency || '').toUpperCase(),
                amount: parseSafeNumber(op.amount) || 0,
                profit: parseSafeNumber(op.profit) || 0,
                total: parseSafeNumber(op.total) || 0,
                note: op.note || 'حركة محفظة'
            });


            if (Data.state.walletOps.length > 500) Data.state.walletOps.length = 500;
        } catch(e) {
            console.error('walletOps log error', e);
        }
    },

    logWalletInvoice(prefix, note, profit, isUSD, currency) {
        if(profit <= 0) return; 
        Data.state.invoices.unshift({
	        no: Data.nextSeq(prefix),
            type: 'income_ext',
            date: App.getSysDate(),
            cust: note,
            items: [{ name: 'عمولة/ربح محفظة', qty: 1, sell: App.round(isUSD ? profit : profit / App.rate()), cost: 0 }],
            total: App.round(isUSD ? profit : profit / App.rate()),
            paid: App.round(isUSD ? profit : profit / App.rate()),
            currencyNote: currency.toUpperCase()
        });
    },

    dailyReport() {
        const now = new Date();
        let start = new Date();
        let label = '';
        start.setHours(0,0,0,0); 

        if (this.filterMode === 'daily') {
            label = `تقرير اليوم (${now.toLocaleDateString('en-GB')})`;
        } else if (this.filterMode === 'weekly') {
            start.setDate(now.getDate() - 7);
            label = 'تقرير آخر 7 أيام';
        } else if (this.filterMode === 'monthly') {
            start.setDate(1); 
            label = 'تقرير الشهر الحالي';
        } else {
            start.setMonth(0, 1);
            label = 'تقرير السنة الحالية';
        }

        const invoices = Data.state.invoices.filter(i => new Date(i.date) >= start);

        let stats = { sales: 0, expenses: 0, profit: 0, returns: 0, payments: 0, netFlow: 0 };
        
        invoices.forEach(inv => {
            const amount = parseFloat(inv.total) || 0;
            const paid = parseFloat(inv.paid) || 0;
            const discount = parseFloat(inv.discount) || 0;

            if (inv.type === 'sale') {
                stats.sales += amount;
                stats.netFlow += paid;
                if(inv.items && Array.isArray(inv.items)) {
                    inv.items.forEach(it => {
                        const u = App.itemUSD(it, inv);
                        const sell = parseFloat(u.sell) || 0;
                        const cost = parseFloat(u.cost) || 0;
                        const qty = parseFloat(it.qty) || 0;
                        stats.profit += (sell - cost) * qty;
                    });
                }
                stats.profit -= discount;
            } 
            else if (inv.type === 'expense') {
                stats.expenses += amount;
                stats.netFlow -= amount;
                stats.profit -= amount;
            }
            else if (inv.type === 'return') {
                stats.returns += amount;


                stats.netFlow -= (paid || amount);
                if(inv.items) {
                    inv.items.forEach(it => {
                        const u = App.itemUSD(it, inv);
                        const sell = parseFloat(u.sell) || 0;
                        const cost = parseFloat(u.cost) || 0;
                        const qty = parseFloat(it.qty) || 0;
                        stats.profit -= (sell - cost) * qty;
                    });
                }
            }
            else if (inv.type === 'cust_payment' || inv.type === 'income' || inv.type === 'income_ext') {
                stats.payments += (paid || amount);
                stats.netFlow += (paid || amount);
                if(inv.type !== 'cust_payment') stats.profit += amount;
            }
            else if (inv.type === 'sup_payment') {
                stats.netFlow -= (paid || amount);
            }
        });

        const html = `
        <div style="font-family:system-ui; text-align:center; color:var(--text-main);">
            <div style="background:var(--nav-bg); padding:15px; border-radius:10px 10px 0 0; margin:-10px -10px 15px -10px; border-bottom:1px solid var(--border-color)">
                <h2 style="margin:0; font-size:1.2rem; color:var(--gold)">📑 ${label}</h2>
                <small style="color:var(--text-sub)">نظام ورد للمحاسبة</small>
            </div>
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:15px;">
                <div style="background:rgba(16, 185, 129, 0.1); padding:10px; border-radius:8px; border:1px solid rgba(16, 185, 129, 0.3);">
                    <small style="color:#10b981; font-weight:bold;">💵 المبيعات</small>
                    <div style="font-size:1.1rem; font-weight:900; color:#10b981;">${App.fmt(stats.sales)}</div>
                </div>
                <div style="background:rgba(239, 68, 68, 0.1); padding:10px; border-radius:8px; border:1px solid rgba(239, 68, 68, 0.3);">
                    <small style="color:#ef4444; font-weight:bold;">💸 المصاريف</small>
                    <div style="font-size:1.1rem; font-weight:900; color:#ef4444;">${App.fmt(stats.expenses)}</div>
                </div>
            </div>

            <div style="background:linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(251, 191, 36, 0.05)); padding:15px; border-radius:12px; border:1px solid var(--gold); margin-bottom:15px;">
                <small style="color:var(--gold); font-weight:bold; letter-spacing:1px">💰 صافي الأرباح (Profit)</small>
                <div style="font-size:1.8rem; font-weight:900; color:var(--gold); text-shadow:0 0 10px rgba(251, 191, 36, 0.3)">${App.fmt(stats.profit)}</div>
                <small style="font-size:0.7rem; color:var(--text-sub);">(المبيعات - التكلفة - المصاريف)</small>
            </div>

            <table style="width:100%; font-size:0.9rem; border-collapse:collapse; margin-bottom:15px; color:var(--text-main)">
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:8px; text-align:right;">🔄 مرتجعات</td>
                    <td style="padding:8px; text-align:left; font-weight:bold; color:#ef4444;">-${App.fmt(stats.returns)}</td>
                </tr>
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:8px; text-align:right;">📥 مقبوضات ودفعات</td>
                    <td style="padding:8px; text-align:left; font-weight:bold; color:#3b82f6;">+${App.fmt(stats.payments)}</td>
                </tr>
                <tr style="background:rgba(255,255,255,0.05);">
                    <td style="padding:8px; text-align:right; font-weight:bold;">📊 صافي حركة الكاش</td>
                    <td style="padding:8px; text-align:left; font-weight:bold; direction:ltr;">${App.fmt(stats.netFlow)}</td>
                </tr>
            </table>
        </div>
        `;

        const modalContent = document.getElementById('receipt-body');
        if(modalContent) {
            modalContent.innerHTML = html;
            modalContent.style.background = "var(--panel)";
        }
        document.getElementById('receiptPreviewModal').showModal();
    },
    
    setFilter(mode, btn) {
        this.filterMode = mode;
        document.querySelectorAll('#view-money .tab-btn').forEach(b => b.classList.remove('active'));
        if(btn) btn.classList.add('active');
        this.renderAllLogs();
    },

    showInventoryMovement() {
        const now = new Date();
        let start = new Date();
        let label = '';
        start.setHours(0,0,0,0); 

        if (this.filterMode === 'daily') {
            label = `حركة المواد - اليوم (${now.toLocaleDateString('en-GB')})`;
        } else if (this.filterMode === 'weekly') {
            start.setDate(now.getDate() - 7);
            label = 'حركة المواد - آخر 7 أيام';
        } else if (this.filterMode === 'monthly') {
            start.setDate(1); 
            label = 'حركة المواد - الشهر الحالي';
        } else {
            start.setMonth(0, 1);
            label = 'حركة المواد - السنة الحالية';
        }

        const reportData = {};
        
        Data.state.products.forEach(p => {
            reportData[p.name] = { sold: 0, bought: 0, current: p.qty, unit: p.unit || 'قطعة' };
        });

        const logs = Data.state.invoices.filter(i => new Date(i.date) >= start);

        logs.forEach(inv => {
            if (!inv.items || !Array.isArray(inv.items)) return;

            inv.items.forEach(it => {
                if (!reportData[it.name]) {
                    reportData[it.name] = { sold: 0, bought: 0, current: 0, unit: '---' };
                }

                if (inv.type === 'sale') {
                    reportData[it.name].sold += (it.qty || 0);
                } 
                else if (inv.type === 'return') {
                    reportData[it.name].sold -= (it.qty || 0);
                }
                else if (inv.type === 'buy') {
                    reportData[it.name].bought += (it.qty || 0);
                }
            });
        });

        const activeItems = Object.entries(reportData)
            .filter(([name, data]) => data.sold !== 0 || data.bought !== 0)
            .sort((a, b) => b[1].sold - a[1].sold);

        let rowsHtml = '';
        if (activeItems.length === 0) {
            rowsHtml = `<tr><td colspan="4" style="padding:20px; color:#777">لا توجد حركة مواد في هذه الفترة 💤</td></tr>`;
        } else {
            rowsHtml = activeItems.map(([name, data]) => `
                <tr style="border-bottom:1px solid #333">
                    <td style="text-align:right; padding:8px; font-weight:bold; color:var(--text-main)">${name}</td>
                    <td style="color:var(--success); background:rgba(16, 185, 129, 0.05)">⬆️ ${data.bought}</td>
                    <td style="color:var(--danger); background:rgba(239, 68, 68, 0.05)">⬇️ ${data.sold}</td>
                    <td style="font-weight:bold; color:var(--gold); border-right:1px solid #444">${data.current}</td>
                </tr>
            `).join('');
        }

        const html = `
        <div style="font-family:system-ui; text-align:center; direction:rtl; color:var(--text-main)">
            <div style="background:var(--nav-bg); padding:10px; border-radius:10px 10px 0 0; border-bottom:1px solid var(--border-color); margin:-15px -15px 15px -15px;">
                <h3 style="margin:0; color:var(--blue)">📊 ${label}</h3>
            </div>

            <div style="overflow-x:auto">
                <table style="width:100%; border-collapse:collapse; font-size:0.9rem">
                    <thead>
                        <tr style="background:#222; color:#aaa; font-size:0.8rem">
                            <th style="padding:8px; text-align:right">المادة</th>
                            <th style="padding:8px">وارد</th>
                            <th style="padding:8px">صادر</th>
                            <th style="padding:8px; color:var(--gold)">الموجود</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
            
            <div style="margin-top:15px; font-size:0.8rem; color:var(--text-sub); text-align:right">
                * <b>الوارد:</b> شراء | <b>الصادر:</b> مبيعات | <b>الموجود:</b> الرصيد الحالي
            </div>
        </div>
        `;

        const modalContent = document.getElementById('receipt-body');
        if(modalContent) {
            modalContent.innerHTML = html;
            modalContent.style.background = "var(--panel)";
        }
        document.getElementById('receiptPreviewModal').showModal();
    }
};
;
