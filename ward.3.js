/* Ward POS — split build (part 3/3) */
/* ===== crs/features/reports.js ===== */
const Reports = {
    period: 'daily', 

    setPeriod(p, btn) {
        this.period = p;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        if(btn) btn.classList.add('active');
        this.render();
    },

    render() {
        try {
            const invoices = Data.state.invoices || [];
            const products = Data.state.products || [];
            const customers = Data.state.customers || [];
            const money = Data.state.money || { cashUSD: 0, cashLocal: 0 };
            const suppliers = Data.state.suppliers || [];

            const filteredData = this.filterDataByPeriod(invoices);
            const periodInvoices = filteredData.invoices;

            let totalSales = 0, totalProfit = 0;
            
            periodInvoices.forEach(inv => {
                const discountUSD = parseFloat(inv.discount) || 0;

                if(inv.type === 'sale') {
                    const invTotalUSD = parseFloat(inv.total || 0);
                    totalSales += invTotalUSD;


                    if(inv.items && Array.isArray(inv.items)) {
                        const rateAtSale = parseFloat(inv.rateAtSale || inv.rate) || App.rate() || 1;
                        inv.items.forEach(it => {
                            const u = App.itemUSD(it, inv);
                            const sellUSD = parseFloat(u.sell) || 0;
                            const costUSD = parseFloat(u.cost) || 0;
                            const qty = parseFloat(it.qty) || 0;
                            totalProfit += (sellUSD - costUSD) * qty;
                        });
                    }


                    totalProfit -= discountUSD;

                } else if(inv.type === 'return') {
                    const retTotalUSD = Math.abs(parseFloat(inv.total || 0));
                    totalSales -= retTotalUSD;

                    if(inv.items && Array.isArray(inv.items)) {
                        const rateAtRet = parseFloat(inv.rateAtSale || inv.rate) || App.rate() || 1;
                        inv.items.forEach(it => {
                            const u = App.itemUSD(it, inv);
                            const sellUSD = parseFloat(u.sell) || 0;
                            const costUSD = parseFloat(u.cost) || 0;
                            const qty = parseFloat(it.qty) || 0;
                            totalProfit -= (sellUSD - costUSD) * qty;
                        });
                    }
                }
            });

            const elTotal = document.getElementById('rep-period-total');
            if(elTotal) elTotal.textContent = App.fmt(totalSales);
            
            const elProfit = document.getElementById('rep-period-profit');
            if(elProfit) elProfit.textContent = App.fmt(totalProfit);
            
            const elLabel = document.getElementById('chart-period-label');
            if(elLabel) elLabel.textContent = filteredData.label;

            this.analyzeBusinessHealth(money, products, customers, suppliers, invoices, totalProfit);
            this.drawAllCharts(periodInvoices, filteredData.groupedSales, filteredData.labels);
        
        } catch (e) {
            console.error("Reports Error:", e);
            const errBox = document.getElementById('rep-insight');
            if(errBox) errBox.innerHTML = `<div style="color:red; text-align:center">⚠️ حدث خطأ في التحليل: ${e.message}</div>`;
        }
    },

    analyzeBusinessHealth(money, products, customers, suppliers, allInvoices, periodProfit) {
        let score = 100;
        let tips = [];

        const rate = App.rate();
        const totalCashUSD = (money.cashUSD || 0) + ((money.cashLocal || 0) / rate);
        const totalSupDebt = suppliers.reduce((a, b) => a + (b.debt || 0), 0);
        const totalCustDebt = customers.reduce((a, b) => a + (b.bal || 0), 0);
        


        const totalStockVal = products.reduce((acc, p) => {
            const qty = Number.isFinite(parseSafeNumber(p.qty)) ? parseSafeNumber(p.qty) : 0;
            let costVal = Number.isFinite(parseSafeNumber(p.cost)) ? parseSafeNumber(p.cost) : 0;
            let costUSD = costVal;

            if (p && p.isSyrian && costVal > 100000 && rate > 0) {
                costUSD = costVal / rate;
            }
            return acc + (qty * costUSD);
        }, 0);

        if (totalSupDebt > 10 && totalSupDebt > totalCashUSD) {
            score -= 25;
            tips.push({ type: 'danger', msg: `🚨 خطر سيولة! ديون الموردين (${App.fmt(totalSupDebt)}) أكبر من الكاش المتوفر.` });
        }

        if (totalCustDebt > 0 && totalCustDebt > (totalStockVal * 0.5)) { 
            score -= 15;
            tips.push({ type: 'warning', msg: `📉 أموالك مجمدة بالسوق! ديون الزبائن تشكل 50% من قيمة بضاعتك.` });
        }

        if (this.period === 'daily' && periodProfit < 0) {
            score -= 10;
            tips.push({ type: 'warning', msg: "⚠️ أرباح اليوم بالسالب! راجع التكاليف أو المرتجعات." });
        }

        const lowStock = products.filter(p => {
            const qRaw = parseSafeNumber(p.qty);
            const mRaw = parseSafeNumber(p.minQty);
            const q = Number.isFinite(qRaw) ? qRaw : 0;
            const m = Number.isFinite(mRaw) ? mRaw : 0;
            return m > 0 && q <= m;
        }).length;
        if(lowStock > 5) {
            score -= 10;
            tips.push({ type: 'info', msg: `📦 نواقص: يوجد ${lowStock} مواد شارفت على النفاذ.` });
        }



        try {
            const periodInvs = (this.filterDataByPeriod && typeof this.filterDataByPeriod === 'function')
                ? (this.filterDataByPeriod(allInvoices || []).invoices || [])
                : (allInvoices || []);

            const salesInvs = periodInvs.filter(x => x.type === 'sale');
            const expenseInvs = periodInvs.filter(x => x.type === 'expense' || x.type === 'salaries');


            let grossSales = 0, totalDiscount = 0;
            salesInvs.forEach(inv => {
                const tot = parseFloat(inv.total) || 0;
                const disc = parseFloat(inv.discount) || 0;
                grossSales += (tot + disc);
                totalDiscount += disc;
            });
            const discRatio = grossSales > 0 ? (totalDiscount / grossSales) : 0;
            if (grossSales > 0 && discRatio >= 0.25) {
                score -= 12;
                tips.push({ type: 'warning', msg: `⚠️ الخصومات مرتفعة (${Math.round(discRatio*100)}%). هذا يضغط الربح ويهدد رأس المال.` });
            }
            if (grossSales > 0 && discRatio >= 0.45) {
                score -= 12;
                tips.push({ type: 'danger', msg: `🚨 خصومات قاسية جداً (${Math.round(discRatio*100)}%). غالباً تبيع بخسارة!` });
            }


            let creditTotal = 0, salesNet = 0;
            salesInvs.forEach(inv => {
                const tot = parseFloat(inv.total) || 0;
                const paid = parseFloat(inv.paid) || 0;
                const rest = (inv.rest != null) ? (parseFloat(inv.rest) || 0) : Math.max(0, tot - paid);
                salesNet += tot;
                creditTotal += rest;
            });
            const creditRatio = salesNet > 0 ? (creditTotal / salesNet) : 0;
            if (creditTotal > 0 && creditRatio >= 0.35) {
                score -= 12;
                tips.push({ type: 'warning', msg: `⚠️ نسبة البيع بالدين عالية (${Math.round(creditRatio*100)}%). راقب التحصيل قبل أن تتجمد السيولة.` });
            }
            if (creditTotal > 0 && creditRatio >= 0.60) {
                score -= 12;
                tips.push({ type: 'danger', msg: `🚨 أغلب المبيعات ديون (${Math.round(creditRatio*100)}%). هذا خطر على الاستمرارية.` });
            }


            let lossInvoices = 0;
            salesInvs.forEach(inv => {
                const disc = parseFloat(inv.discount) || 0;
                let invProfit = 0;
                const items = Array.isArray(inv.items) ? inv.items : [];
                items.forEach(it => {
                    const u = App.itemUSD(it, inv);
                    const sellUSD = parseFloat(u.sell) || 0;
                    const costUSD = parseFloat(u.cost) || 0;
                    const qty = parseFloat(it.qty) || 0;
                    invProfit += (sellUSD - costUSD) * qty;
                });
                invProfit -= disc;
                if (invProfit < -0.01) lossInvoices++;
            });
            if (lossInvoices >= 1) {
                score -= Math.min(20, 10 + lossInvoices * 5);
                tips.push({ type: lossInvoices >= 2 ? 'danger' : 'warning', msg: `🚨 تحذير تسعير: يوجد ${lossInvoices} فاتورة/فواتير مبيع بخسارة ضمن الفترة.` });
            }


            const sum = (arr, fn) => arr.reduce((a, x) => a + (fn(x) || 0), 0);
            const inSalesPaid = sum(salesInvs, inv => (parseFloat(inv.paid) || 0));
            const inOther = sum(periodInvs.filter(x => x.type === 'income' || x.type === 'income_ext'), inv => (parseFloat(inv.total) || 0));
            const inflow = inSalesPaid + inOther;

            const outExpense = sum(expenseInvs, inv => (parseFloat(inv.total) || 0));


            const ops = Array.isArray(Data.state.walletOps) ? Data.state.walletOps : [];
            const periodStart = periodInvs.map(x => (x.date || '')).filter(Boolean).sort()[0];
            const periodEnd = periodInvs.map(x => (x.date || '')).filter(Boolean).sort().slice(-1)[0];
            const inRange = (iso) => {
                if (!iso || !periodStart || !periodEnd) return true;
                return (iso >= periodStart && iso <= periodEnd);
            };
            const opsInRange = ops.filter(op => inRange(op.date || ''));
            const outWallet = sum(opsInRange.filter(op => op.type === 'buy' || op.type === 'transfer'), op => {
                const cur = (op.currency || '').toUpperCase();
                const amt = parseFloat(op.amount) || 0;
                return (cur === 'SYP') ? (amt / (App.rate() || 1)) : amt;
            });

            const outflow = outExpense + outWallet;
            if (inflow > 0 && outflow > inflow * 0.90) {
                score -= 10;
                tips.push({ type: 'warning', msg: `⚠️ ملاحظة سيولة: الصرف/التحويلات ضمن الفترة تساوي تقريباً ${Math.round((outflow/inflow)*100)}% من المقبوضات.` });
            }
            if (inflow > 0 && outflow > inflow * 1.15) {
                score -= 12;
                tips.push({ type: 'danger', msg: `🚨 خطر: الصرف/التحويلات تجاوزت المقبوضات (${Math.round((outflow/inflow)*100)}%). هذا يستهلك رأس المال.` });
            }


            const outCount = products.filter(p => (parseSafeNumber(p.qty) || 0) <= 0).length;
            const outRatio = products.length ? (outCount / products.length) : 0;
            if (salesInvs.length >= 3 && outRatio >= 0.5) {
                score -= 10;
                tips.push({ type: 'warning', msg: `📦 يبدو أنك صفّيت المخزون: ${outCount}/${products.length} مواد أصبحت صفر. انتبه لاستمرارية البيع.` });
            }

        } catch (e) {
            console.warn('Behavior analysis skipped', e);
        }

        score = Math.max(0, Math.round(score));
        this.renderScoreUI(score, tips);
        this.updateRadarAndImmunity(totalCashUSD, totalSupDebt, totalCustDebt, totalStockVal);
    },

    renderScoreUI(score, tips) {
        const scoreEl = document.getElementById('shop-score');
        const ring = document.getElementById('score-ring');
        const verdict = document.getElementById('score-verdict');
        const insightBox = document.getElementById('rep-insight');

        if(scoreEl) scoreEl.textContent = score;
        
        let color = '#10b981'; 
        let text = 'وضعك لوز (ممتاز) 💎';
        
        if (score < 50) { color = '#ef4444'; text = 'وضع حرج جداً 🚨'; }
        else if (score < 70) { color = '#f97316'; text = 'يحتاج تدخل ✋'; }
        else if (score < 85) { color = '#fbbf24'; text = 'جيد، لكن انتبه ⚠️'; }

        if(verdict) { verdict.textContent = text; verdict.style.color = color; }
        
        if(ring) {
            ring.style.background = `conic-gradient(${color} ${score}%, #334155 ${score}% 100%)`;
            ring.style.boxShadow = `0 0 20px ${color}40`;
        }

        if(insightBox) {
            if (tips.length > 0) {
                tips.sort((a,b) => (a.type === 'danger' ? -1 : 1));
                const topTip = tips[0];
                const tipColor = topTip.type === 'danger' ? '#ef4444' : (topTip.type === 'warning' ? '#fbbf24' : '#3b82f6');
                
                insightBox.innerHTML = `
                    <div style="display:flex; align-items:start; gap:10px;">
                        <span style="font-size:1.5rem; line-height:1">💡</span>
                        <div style="flex:1">
                            <div style="font-weight:bold; color:${tipColor}; margin-bottom:3px">تنبيه المستشار:</div>
                            <div style="color:var(--text-main); font-size:0.9rem; line-height:1.4">${topTip.msg}</div>
                        </div>
                    </div>
                    ${tips.length > 1 ? `<div style="text-align:center; font-size:0.75rem; color:#aaa; margin-top:8px; border-top:1px dashed #444; padding-top:5px; cursor:pointer" onclick="Reports.showAllTips()">+ يوجد ${tips.length-1} ملاحظات أخرى (اضغط للعرض)</div>` : ''}
                `;
                this.currentTips = tips;
                this._notifyTopTip(topTip, score, tips.length);
            } else {
                insightBox.innerHTML = `<div style="text-align:center; color:#10b981; padding:10px">✨ المحل يدار باحترافية تامة. استمر يا بطل!</div>`;
                this.currentTips = [];
            }
        }
    },

    showAllTips() {
        if(!this.currentTips || !this.currentTips.length) return;
        let msg = "📋 تقرير المستشار الكامل:\n\n";
        this.currentTips.forEach((t) => {
            const icon = t.type === 'danger' ? '🚨' : (t.type === 'warning' ? '⚠️' : 'ℹ️');
            msg += `${icon} ${t.msg}\n\n`;
        });
        alert(msg);
    },


    _notifyTopTip(topTip, score, tipsCount) {
        try {
            if (!topTip || !topTip.msg) return;

            const key = `${topTip.type}|${topTip.msg}|${score}|${tipsCount}`;

            if (this._lastTipKey === key) return;


            const now = Date.now();
            if (this._lastTipAt && (now - this._lastTipAt) < 45000) {
                this._lastTipKey = key;
                return;
            }

            this._lastTipKey = key;
            this._lastTipAt = now;

            const icon = topTip.type === 'danger' ? '🚨' : (topTip.type === 'warning' ? '⚠️' : '💡');
            const title = `${icon} المستشار: سكور ${score}`;
            const message = topTip.msg;


            if (typeof App !== 'undefined' && typeof App.toast === 'function') {
                App.toast(`${title}: ${message}`);
            }


            if (window.AI_Agent) {
                if (typeof AI_Agent.notify === 'function') AI_Agent.notify(title, message);
                else if (typeof AI_Agent.push === 'function') AI_Agent.push(title, message);
                else if (typeof AI_Agent.say === 'function') AI_Agent.say(`${title} — ${message}`);
            }
        } catch (e) {
            console.warn('Advisor notify skipped:', e);
        }
    },

    updateRadarAndImmunity(totalCash, supDebt, custDebt, stockVal) {
        const elSup = document.getElementById('radar-sup-debt');
        const elCust = document.getElementById('radar-cust-debt');
        const progSup = document.getElementById('prog-sup');
        const progCust = document.getElementById('prog-cust');

        if(elSup) elSup.textContent = App.fmt(supDebt);
        if(elCust) elCust.textContent = App.fmt(custDebt);

        if(progSup) {
            const ratio = totalCash > 0 ? (supDebt / totalCash) * 100 : (supDebt > 0 ? 100 : 0);
            progSup.style.width = Math.min(100, ratio) + '%';
            progSup.style.background = ratio > 100 ? '#ef4444' : (ratio > 50 ? '#fbbf24' : '#10b981');
        }

        if(progCust) {
            const ratio = stockVal > 0 ? (custDebt / stockVal) * 100 : 0;
            progCust.style.width = Math.min(100, ratio) + '%';
            progCust.style.background = ratio > 50 ? '#ef4444' : '#3b82f6';
        }

        const currentEquity = (totalCash + stockVal + custDebt) - supDebt;
        const startCapital = Data.state.config.capital || 1; 
        
        const elEq = document.getElementById('rep-financial-immunity');
        const elSt = document.getElementById('rep-immunity-status');
        
        if(elEq) elEq.textContent = App.fmt(currentEquity);
        
        if(elSt) {
            const diff = currentEquity - startCapital;
            const growth = startCapital > 0 ? (diff / startCapital) * 100 : 0;
            
            if (diff >= 0) {
                elSt.innerHTML = `<span style="color:#10b981; font-weight:bold">نمو +${growth.toFixed(1)}% 🚀</span>`;
            } else {
                elSt.innerHTML = `<span style="color:#ef4444; font-weight:bold">تراجع ${growth.toFixed(1)}% 🔻</span>`;
            }
        }
    },

    filterDataByPeriod(allInvoices) {
        const now = new Date();
        let start = new Date();
        let label = '';
        let labels = [], groupedSales = [];

        if (this.period === 'daily') {
            start.setHours(0,0,0,0); label = 'اليوم';
            const hours = new Array(24).fill(0);
            allInvoices.forEach(i => { if(i.date && new Date(i.date) >= start && i.type==='sale') hours[new Date(i.date).getHours()] += parseFloat(i.total||0); });
            labels = hours.map((_, i) => `${i}:00`); 
            groupedSales = hours;
        } 
        else if (this.period === 'weekly') {
            start.setDate(now.getDate() - 6); start.setHours(0,0,0,0); label = 'آخر 7 أيام';
            for(let i=6; i>=0; i--) {
                const d = new Date(); d.setDate(now.getDate()-i);
                labels.push(['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][d.getDay()]);
                const dayTotal = allInvoices.reduce((s, inv) => (inv.type==='sale' && inv.date && new Date(inv.date).toDateString()===d.toDateString()) ? s+parseFloat(inv.total||0) : s, 0);
                groupedSales.push(dayTotal);
            }
        }
        else if (this.period === 'monthly') {
            start.setDate(1); start.setHours(0,0,0,0); label = 'هذا الشهر';
            const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
            const days = new Array(daysInMonth).fill(0);
            
            allInvoices.forEach(i => { if(i.date && new Date(i.date) >= start && i.type==='sale') days[new Date(i.date).getDate()-1] += parseFloat(i.total||0); });
            
            labels = days.map((_, i) => i+1); 
            groupedSales = days;
        }
        else { 
            start.setMonth(0, 1); start.setHours(0,0,0,0); label = 'هذا العام';
            const months = new Array(12).fill(0);
            allInvoices.forEach(i => { if(i.date && new Date(i.date) >= start && i.type==='sale') months[new Date(i.date).getMonth()] += parseFloat(i.total||0); });
            labels = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']; 
            groupedSales = months;
        }

        return { invoices: allInvoices.filter(i => i.date && new Date(i.date) >= start), labels, groupedSales, label };
    },

    drawAllCharts(invoices, salesData, labels) {
        if(typeof Chart === 'undefined') return;

        const ctxS = document.getElementById('chartSales');
        if(window.chartS instanceof Chart) window.chartS.destroy();
        window.chartS = new Chart(ctxS, {
            type: 'line',
            data: { labels: labels, datasets: [{ data: salesData, borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderWidth: 3, tension: 0.4, fill: true, pointRadius: 0 }] },
            options: { 
                responsive: true, maintainAspectRatio: false, 
                plugins: { legend: { display: false } }, 
                scales: { 
                    x: { display: false }, 
                    y: { display: false } 
                } 
            }
        });

        const cats = {};
        invoices.forEach(inv => { 
            if(inv.type==='sale') (inv.items||[]).forEach(it => { 
                const p = Data.state.products.find(x=>x.name===it.name);
                const catName = p?.cat || 'عام';
                cats[catName] = (cats[catName]||0) + it.qty; 
            }); 
        });
        
        const ctxC = document.getElementById('chartCats');
        if(window.chartC instanceof Chart) window.chartC.destroy();
        window.chartC = new Chart(ctxC, {
            type: 'doughnut',
            data: { 
                labels: Object.keys(cats), 
                datasets: [{ 
                    data: Object.values(cats), 
                    backgroundColor: ['#3b82f6','#10b981','#fbbf24','#ef4444','#8b5cf6'], 
                    borderWidth: 0,
                    hoverOffset: 10
                }] 
            },
            options: { 
                responsive: true, maintainAspectRatio: false, 
                layout: { padding: 0 },
                plugins: { 
                    legend: { display: true, position: 'right', align: 'center', labels: { color: '#9ca3af', font: { size: 10 }, boxWidth: 10, padding: 8 } } 
                }, 
                cutout: '70%' 
            }
        });

        const hours = new Array(24).fill(0);
        invoices.forEach(i => { if(i.date && i.type === 'sale') hours[new Date(i.date).getHours()]++; });
        
        const ctxP = document.getElementById('chartPeak');
        if(window.chartP instanceof Chart) window.chartP.destroy();
        
        const bgColors = hours.map(h => h > 0 ? '#fbbf24' : '#334155');

        window.chartP = new Chart(ctxP, {
            type: 'bar',
            data: { 
                labels: hours.map((_,i) => i), 
                datasets: [{ data: hours, backgroundColor: bgColors, borderRadius: 3 }] 
            },
            options: { 
                responsive: true, maintainAspectRatio: false, 
                plugins: { legend: { display: false } }, 
                scales: { 
                    x: { 
                        display: true, 
                        grid: { display: false },
                        ticks: { color: '#64748b', font: {size: 9}, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } 
                    }, 
                    y: { display: false } 
                } 
            }
        });
    },
};
;
/* ===== crs/features/logs.js ===== */
const Logs = {
    mode: 'all',
    setMode(m, btn) {
        this.mode = m;
        document.querySelectorAll('#view-logs .tab-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        this.render();
    },
    
    render() {
        const list = document.getElementById('logList');
        const q = (document.getElementById('logSearch').value||'').toLowerCase();
        const dateVal = (document.getElementById('logDateSearch')?.value || '').trim();
        

        if (this.mode === 'wallet') {
            const ops = Array.isArray(Data.state.walletOps) ? Data.state.walletOps : [];
            const opsFiltered = ops.filter(op => {
                if (dateVal) {
                    const d = (op.date || '').slice(0, 10);
                    if (d !== dateVal) return false;
                }
                if (!q) return true;
                const hay = `${op.note||''} ${op.wallet||''} ${op.target||''} ${op.type||''} ${op.currency||''}`.toLowerCase();
                return hay.includes(q);
            }).sort((a,b)=> (b.date||'').localeCompare(a.date||''));

            list.innerHTML = opsFiltered.slice(0, 80).map(op => {
                const cur = (op.currency || '').toUpperCase();
                const amt = (cur === 'SYP') ? Math.round(op.amount||0).toLocaleString('en-US') : App.fmt(op.amount||0);
                const t = (op.date || '').slice(0,16).replace('T',' ');
                const tag = op.type === 'transfer' ? '🔄' : (op.type === 'buy' ? '📥' : (op.type === 'sell' ? '📤' : '💼'));
                const sub = op.type === 'transfer' ? `${op.wallet} → ${op.target}` : (op.wallet || 'محفظة');
                return `
                <div class="list-item" style="border-right:4px solid var(--blue); cursor:pointer" onclick="Logs.viewWallet('${op.id}')">
                    <div>
                        <b>${tag} ${op.note || 'حركة محفظة'}</b>
                        <br><small style="color:#aaa">${sub} • ${t}</small>
                    </div>
                    <div style="text-align:left; direction:ltr">
                        <b>${amt} ${cur}</b>
                    </div>
                </div>`;
            }).join('') || `<div style="text-align:center; color:#aaa; padding:20px">لا يوجد حركات محافظ بعد.</div>`;
            return;
        }

        const filtered = Data.state.invoices.filter(i => {
            if(this.mode !== 'all' && i.type !== this.mode) return false;
            if (dateVal) {
                const d = (i.date || '').slice(0, 10);
                if (d !== dateVal) return false;
            }
            return (String(i.no||'').toLowerCase().includes(q) || String(i.cust||'').toLowerCase().includes(q));
        });

        let html = filtered.slice(0, 50).map(i => {
            let icon = '📄'; let border = 'gray';
            if(i.type === 'sale') { icon='🛒'; border='var(--gold)'; }
            else if(i.type === 'return') { icon='↩️'; border='var(--danger)'; }
            else if(i.type === 'buy') { icon='📦'; border='var(--blue)'; }
            
            return `
            <div class="list-item" style="border-right:4px solid ${border}">
                <div><b>${icon} #${i.no}</b> <small>(${i.cust})</small><br><small style="color:#aaa">${i.date.slice(0,16).replace('T',' ')}</small></div>
                <div>
                    <b>${App.fmt(i.total)}</b><br>
                    <button class="btn-text" onclick='Logs.view("${i.no}")' style="border:1px solid #555; padding:2px 8px; border-radius:5px; margin-top:2px">👁️ عرض</button>
                </div>
            </div>`;
        }).join('');


        const ops = Array.isArray(Data.state.walletOps) ? Data.state.walletOps : [];
        const opsFiltered = ops.filter(op => {
            if (dateVal) {
                const d = (op.date || '').slice(0, 10);
                if (d !== dateVal) return false;
            }
            if (!q) return true;
            const hay = `${op.note||''} ${op.wallet||''} ${op.target||''} ${op.type||''} ${op.currency||''}`.toLowerCase();
            return hay.includes(q);
        }).slice(0, 30);

        if (opsFiltered.length) {
            html += `
            <div style="margin-top:14px; border-top:1px dashed #444; padding-top:14px">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px">
                    <div style="color:var(--blue); font-weight:900">💼 سجل تعاملات المحافظ</div>
                    <small style="color:#777">${opsFiltered.length} حركة</small>
                </div>
                ${opsFiltered.map(op => {
                    const cur = (op.currency || '').toUpperCase();
                    const amt = (cur === 'SYP') ? Math.round(op.amount||0).toLocaleString('en-US') : App.fmt(op.amount||0);
                    const t = (op.date || '').slice(0,16).replace('T',' ');
                    const tag = op.type === 'transfer' ? '🔄' : (op.type === 'buy' ? '📥' : (op.type === 'sell' ? '📤' : '💼'));
                    const sub = op.type === 'transfer' ? `${op.wallet} → ${op.target}` : (op.wallet || 'محفظة');
                    return `
                    <div class="list-item" style="border-right:4px solid var(--blue); cursor:pointer" onclick="Logs.viewWallet('${op.id}')">
                        <div>
                            <b>${tag} ${op.note || 'حركة محفظة'}</b>
                            <br><small style="color:#aaa">${sub} • ${t}</small>
                        </div>
                        <div style="text-align:left; direction:ltr">
                            <b>${amt} ${cur}</b>
                        </div>
                    </div>`;
                }).join('')}
            </div>`;
        }

        list.innerHTML = html;
    },

    view(no) {

        const inv = Data.state.invoices.find(i => i.no === no);
        if (!inv) return;
        

        document.getElementById('vInvNo').textContent = inv.no;
        document.getElementById('vInvDate').textContent = inv.date.slice(0, 16).replace('T', ' ');
        document.getElementById('vInvCust').textContent = inv.cust;
        document.getElementById('vInvTotal').textContent = App.fmt(inv.total);
        document.getElementById('vInvPaid').textContent = App.fmt(inv.paid || inv.total);
        document.getElementById('vInvRest').textContent = App.fmt(inv.rest || 0);


        const items = (inv.items && Array.isArray(inv.items)) ? inv.items : [];
        const tbody = document.getElementById('vInvItems');
        tbody.innerHTML = items.map((it, idx) => {
            const qty = Number(it && it.qty) || 0;
            const usdUnit = App.itemPriceForDisplay(it, inv, false);
            const sypUnit = App.itemPriceForDisplay(it, inv, true);
            const usdTot = usdUnit * qty;
            const sypTot = sypUnit * qty;
            const localSym = App.getCurSymbol();


            const totalCell = (it && it.isSyrian)
                ? `${Math.round(sypTot).toLocaleString('en-US')} ${localSym}<br><small style="color:var(--text-sub)">${App.fmt(usdTot)}</small>`
                : `${App.fmt(usdTot)}<br><small style="color:var(--text-sub)">${Math.round(sypTot).toLocaleString('en-US')} ${localSym}</small>`;

            return `
            <tr>
                <td>${it.name}</td>
                <td>${it.qty}</td>
                <td>${totalCell}</td>
                <td><button class="btn-text-red" onclick="Logs.returnItem('${inv.no}', ${idx})">↩️</button></td>
            </tr>`;
        }).join('');
        

        const actionsDiv = document.getElementById('viewInvActions');
        if (actionsDiv) {
            actionsDiv.innerHTML = `
                <button class="btn-main" onclick="POS.showThermalPreview(Data.state.invoices.find(i=>i.no=='${inv.no}'))">👁️ طباعة حراري</button>
                
                <button class="btn-main" style="background:#333; color:#fff" onclick="Logs.previewStarOne('${inv.no}')">📄 معاينة PDF</button>
                
                <button class="btn-main" style="background:#25D366; color:#fff;" onclick="POS.sendWhatsAppText(Data.state.invoices.find(i=>i.no=='${inv.no}'))">
                    💬 إرسال واتساب
                </button>
            `;
        }
        

        document.getElementById('viewInvModal').showModal();
    },


    viewWallet(opId) {
        try {
            const ops = Array.isArray(Data.state.walletOps) ? Data.state.walletOps : [];
            const op = ops.find(x => x.id === opId);
            if (!op) return;

            const cur = (op.currency || '').toUpperCase();
            const amt = (cur === 'SYP') ? Math.round(op.amount||0).toLocaleString('en-US') : App.fmt(op.amount||0);
            const prof = (cur === 'SYP') ? Math.round(op.profit||0).toLocaleString('en-US') : App.fmt(op.profit||0);
            const tot = (cur === 'SYP') ? Math.round(op.total||0).toLocaleString('en-US') : App.fmt(op.total||0);
            const t = (op.date || '').slice(0,16).replace('T',' ');

            const typeLabel = (op.type === 'transfer') ? 'تحويل' : (op.type === 'buy' ? 'شراء' : (op.type === 'sell' ? 'بيع' : 'عملية'));
            const who = (op.type === 'transfer') ? `${op.wallet || '-'} → ${op.target || '-'}` : (op.wallet || '-');

            let html = `
            <div style="direction:rtl; font-family:system-ui; color:var(--text-main)">
              <div style="background:var(--nav-bg); padding:16px; border-radius:12px 12px 0 0; border-bottom:1px solid var(--border-color); margin:-20px -20px 15px -20px; text-align:center">
                <div style="font-size:1.15rem; font-weight:900; color:var(--blue)">💼 تفاصيل عملية محفظة</div>
                <div style="font-size:0.85rem; color:var(--text-sub); margin-top:4px">${typeLabel} • ${t}</div>
              </div>

              <div style="display:grid; gap:10px">
                <div class="card" style="margin:0; padding:12px; border-radius:10px">
                  <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap">
                    <div><b>النوع:</b> ${typeLabel}</div>
                    <div style="direction:ltr"><b>${amt} ${cur}</b></div>
                  </div>
                  <div style="margin-top:8px; color:var(--text-sub); font-size:0.9rem">
                    <div><b>المحفظة/الوجهة:</b> ${who}</div>
                    ${op.note ? `<div style="margin-top:6px"><b>ملاحظة:</b> ${op.note}</div>` : ''}
                  </div>
                </div>

                <div class="card" style="margin:0; padding:12px; border-radius:10px">
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:0.92rem">
                    <div><span style="color:var(--text-sub)">الربح:</span> <b style="direction:ltr">${prof} ${cur}</b></div>
                    <div><span style="color:var(--text-sub)">الإجمالي:</span> <b style="direction:ltr">${tot} ${cur}</b></div>
                  </div>
                </div>

                <div style="text-align:center; color:var(--text-sub); font-size:0.78rem">ID: ${op.id}</div>
              </div>
            </div>`;

            const modalContent = document.getElementById('receipt-body');
            const modal = document.getElementById('receiptPreviewModal');
            if (modalContent && modal) {
                modalContent.innerHTML = html;
                modal.showModal();
            } else {
                alert('تعذر فتح نافذة العرض.');
            }
        } catch(e) {
            console.error('viewWallet error', e);
        }
    },

    previewStarOne(invOrId) {
        if (typeof html2pdf === 'undefined') return alert('⚠️ مكتبة PDF غير محملة');

        let inv;
        if (typeof invOrId === 'string') {
            inv = Data.state.invoices.find(i => i.no === invOrId);
        } else {
            inv = invOrId; 
        }
        
        if (!inv) return;

        const activeModal = document.querySelector('dialog[open]');
        if(activeModal) activeModal.close();

        const conf = Data.state.config;
        const items = (inv.items && Array.isArray(inv.items)) ? inv.items : [];
        const isSyp = (inv.payCurrency === 'local');
        const rate = inv.rateAtSale || App.rate();
        const sym = isSyp ? ' ل.س' : ' $';
        const factor = isSyp ? rate : 1;
        const logoHtml = conf.logo ? `<img src="${conf.logo}" style="height:90px; max-width:100%; object-fit:contain;">` : '';
        const dateStr = inv.date.slice(0, 10);

        const overlay = document.createElement('div');
        overlay.id = 'pdf-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0,0,0,0.95); z-index: 999999;
            display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
            overflow: hidden;
        `;

        let scaleFactor = Math.min(window.innerWidth / 850, 1); 
        let currentZoom = scaleFactor;

        const invoiceContent = `
        <div id="invoice-element" class="a4-page">
            <div class="header-table">
                <div style="width:35%; text-align:right;">
                    <h2 style="margin:0; font-size:22px; color:#000;">${conf.shopName || 'اسم المتجر'}</h2>
                    <p style="margin:5px 0; font-size:12px; color:#000;">${conf.shopAddr || ''}</p>
                    <p style="margin:0; font-size:12px; color:#000;">${conf.shopPhone || ''}</p>
                </div>
                <div style="width:30%; text-align:center;">
                    ${logoHtml}
                </div>
                <div style="width:35%; text-align:left;">
                    <h2 style="margin:0; font-size:22px; color:#000; text-transform:uppercase;">INVOICE</h2>
                    <div style="margin-top:10px; font-size:12px; font-weight:bold; color:#000;">
                        رقم الفاتورة: ${inv.no}<br>
                        التاريخ: ${dateStr}
                    </div>
                </div>
            </div>
            <div style="border-bottom:2px solid #000; margin:15px 0;"></div>
            <div class="info-row">
                <div class="info-cell"><strong>المطلوب من السيد:</strong> ${inv.cust}</div>
                <div class="info-cell"><strong>طريقة الدفع:</strong> ${isSyp ? 'نقدي (SYP)' : 'نقدي (USD)'}</div>
            </div>
            <table class="star-table">
                <thead>
                    <tr>
                        <th style="width:50px">م</th>
                        <th>اسم المادة / البيان</th>
                        <th style="width:80px">الكمية</th>
                        <th style="width:100px">السعر</th>
                        <th style="width:120px">الإجمالي</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map((it, i) => {
                        let price = App.itemPriceForDisplay(it, inv, isSyp);
                        let total = price * it.qty;
                        return `
                        <tr>
                            <td style="text-align:center">${i+1}</td>
                            <td style="text-align:right; font-weight:bold">${it.name}</td>
                            <td style="text-align:center">${it.qty}</td>
                            <td style="text-align:center">${App.fmtMoney(price, isSyp)}</td>
                            <td style="text-align:center; font-weight:bold">${App.fmtMoney(total, isSyp)}</td>
                        </tr>`;
                    }).join('')}
                    ${Array(Math.max(0, 12 - items.length)).fill('').map(() => `<tr style="height:25px"><td colspan="5"></td></tr>`).join('')}
                </tbody>
            </table>
            <div style="display:flex; justify-content:space-between; margin-top:20px;">
                <div style="width:50%; font-size:11px; font-weight:bold; color:#000;">
                    <div style="margin-bottom:5px; text-decoration:underline;">تعليمات:</div>
                    <ul style="padding-right:15px; margin:0;">
                        <li>${conf.invoiceFooter || 'البضاعة المباعة لا ترد ولا تستبدل الا بوجود الفاتورة.'}</li>
                        <li>يرجى التأكد من العدد والنوع قبل المغادرة.</li>
                    </ul>
                </div>
                <div style="width:40%;">
                    <table class="star-table totals">
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold;">الإجمالي</td>
                            <td style="text-align:center; font-weight:bold;">${App.fmtMoney((inv.total + (inv.discount||0)) * factor, isSyp)} ${sym}</td>
                        </tr>
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold;">الحسم / الخصم</td>
                            <td style="text-align:center; font-weight:bold;">${inv.discount > 0 ? (App.fmtMoney(inv.discount * factor, isSyp) + ' ' + sym + ' -') : (App.fmtMoney(0, isSyp) + ' ' + sym)}</td>
                        </tr>
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold; font-size:14px;">الصافي</td>
                            <td style="text-align:center; font-weight:bold; font-size:14px;">${App.fmtMoney(inv.total * factor, isSyp)} ${sym}</td>
                        </tr>
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold;">المدفوع</td>
                            <td style="text-align:center; font-weight:bold;">${App.fmtMoney(((inv.paid ?? inv.total) * factor), isSyp)} ${sym}</td>
                        </tr>
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold;">الباقي</td>
                            <td style="text-align:center; font-weight:bold;">${App.fmtMoney((Math.max(0, (inv.paid ?? inv.total) - inv.total) * factor), isSyp)} ${sym}</td>
                        </tr>
                        <tr>
                            <td style="background:#e0e0e0; font-weight:bold;">الدين</td>
                            <td style="text-align:center; font-weight:bold;">${App.fmtMoney(((inv.rest ?? Math.max(0, inv.total - (inv.paid ?? inv.total))) * factor), isSyp)} ${sym}</td>
                        </tr>
                    </table>
                </div>
            </div>
            <div style="text-align:center; margin-top:40px; font-size:10px; border-top:1px solid #000; padding-top:5px;">
                نظام ورد للمحاسبة - 0992346502
            </div>
        </div>
        <style>
            .a4-page { width: 210mm; min-height: 297mm; background: #fff; padding: 15mm; box-sizing: border-box; font-family: sans-serif; direction: rtl; color: #000 !important; position: relative; transform-origin: top center; margin-bottom: 100px; transition: transform 0.2s ease; }
            .header-table { display: flex; justify-content: space-between; align-items: center; }
            .info-row { display: flex; justify-content: space-between; border: 1px solid #000; padding: 10px; margin-bottom: 20px; background: #fff; }
            .star-table { width: 100%; border-collapse: collapse; font-size: 12px; }
            .star-table th { background-color: #e0e0e0 !important; border: 1px solid #000 !important; color: #000 !important; padding: 8px; text-align: center; font-weight: bold; }
            .star-table td { border: 1px solid #000 !important; padding: 6px; color: #000 !important; }
            .totals td { padding: 8px; }
            * { border-color: #000 !important; }
        </style>
        `;

        overlay.innerHTML = invoiceContent;

        const btnContainer = document.createElement('div');
        btnContainer.style.cssText = `
            position: fixed; bottom: 20px; left: 0; width: 100%;
            display: flex; justify-content: center; align-items: center; gap: 10px; z-index: 1000000;
            pointer-events: none; 
        `;
        
        const btnStyle = "background:#333; color:#fff; border:1px solid #555; width:45px; height:45px; border-radius:50%; font-weight:bold; font-size:18px; cursor:pointer; pointer-events:auto; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 10px rgba(0,0,0,0.5);";
        const mainBtnStyle = "background:#10b981; color:#fff; border:none; padding:12px 25px; border-radius:30px; font-weight:bold; font-size:16px; cursor:pointer; pointer-events:auto; box-shadow:0 4px 10px rgba(0,0,0,0.5);";
        
        btnContainer.innerHTML = `
            <button id="btn-zoom-out" style="${btnStyle}">➖</button>
            <button id="btn-zoom-reset" style="${btnStyle}; font-size:12px">100%</button>
            <button id="btn-zoom-in" style="${btnStyle}">➕</button>
            <div style="width:10px"></div>
            <button id="btn-save-pdf" style="${mainBtnStyle}">💾 حفظ PDF</button>
            <button id="btn-close-pdf" style="${mainBtnStyle}; background:#ef4444;">❌ إغلاق</button>
        `;
        overlay.appendChild(btnContainer);
        document.body.appendChild(overlay);

       const element = document.getElementById('invoice-element');
        const btnZoomIn    = document.getElementById('btn-zoom-in');
        const btnZoomOut   = document.getElementById('btn-zoom-out');
        const btnZoomLabel = document.getElementById('btn-zoom-reset');
        const btnClosePdf = document.getElementById('btn-close-pdf');
        if (btnClosePdf) {
            btnClosePdf.onclick = () => {
                try { overlay.remove(); } catch(e) { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); }
            };
        }



        if (btnZoomIn)  btnZoomIn.style.display  = 'none';
        if (btnZoomOut) btnZoomOut.style.display = 'none';


        const minZoom = 0.6;
        const maxZoom = 2.5;
        const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v));


        let panX = 0;
        let panY = 0;


        currentZoom = scaleFactor;

        const applyTransform = () => {
            currentZoom = clamp(currentZoom, minZoom, maxZoom);
            if (element) {
                element.style.transformOrigin = 'top center';
                element.style.transform = `translate(${panX}px, ${panY}px) scale(${currentZoom})`;
            }
            if (btnZoomLabel) {
                btnZoomLabel.textContent = Math.round(currentZoom * 100) + '%';
            }
        };


        applyTransform();


        if (btnZoomLabel) {
            btnZoomLabel.onclick = () => {
                currentZoom = scaleFactor;
                panX = 0;
                panY = 0;
                applyTransform();
            };
        }


        let isPanning = false;
        let startX = 0, startY = 0;
        let startPanX = 0, startPanY = 0;

        overlay.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {

                isPanning = true;
                const t = e.touches[0];
                startX = t.clientX;
                startY = t.clientY;
                startPanX = panX;
                startPanY = panY;
            }
        }, { passive: false });

        overlay.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1 && isPanning) {

                e.preventDefault();
                const t = e.touches[0];
                const dx = t.clientX - startX;
                const dy = t.clientY - startY;
                panX = startPanX + dx;
                panY = startPanY + dy;
                applyTransform();
            }
        }, { passive: false });

        overlay.addEventListener('touchend', (e) => {
            if (e.touches.length === 0) {
                isPanning = false;
            }
        });


        let lastDist = null;

        overlay.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy);

                if (lastDist !== null) {
                    const delta = (dist - lastDist) / 300;
                    currentZoom += delta;
                    applyTransform();
                }
                lastDist = dist;
            } else if (e.touches.length < 2) {
                lastDist = null;
            }
        }, { passive: false });

        overlay.addEventListener('touchend', (e) => {
            if (e.touches.length < 2) {
                lastDist = null;
            }
        });
        document.getElementById('btn-save-pdf').onclick = () => {
    const suggested = `Invoice_${inv.no}.pdf`;
    let fileName = prompt("📝 اسم ملف الفاتورة PDF:", suggested);

    if (fileName === null) return;

    fileName = fileName.trim();
    if (!fileName) {
        alert("⚠️ يجب كتابة اسم للملف!");
        return;
    }

    if (!fileName.toLowerCase().endsWith('.pdf')) {
        fileName += '.pdf';
    }

    showToast('⏳ جاري حفظ ملف PDF...');
    element.style.transform = 'scale(1)'; 
    
    const opt = {
        margin: 0,
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        element.style.transform = `scale(${currentZoom})`;
        showToast('✅ تم حفظ ملف PDF بنجاح');
    }).catch(err => {
        element.style.transform = `scale(${currentZoom})`;
        console.error(err);
        alert('خطأ في الحفظ: ' + err.message);
    });
};

            
        
    },

    returnItem(invNo, idx) {
        const inv = Data.state.invoices.find(i=>i.no===invNo);
        const item = inv.items[idx];
        const qty = parseFloat(prompt(`الكمية المراد إرجاعها (من أصل ${item.qty}):`, item.qty));
        if(qty > 0 && qty <= item.qty) {
            const p = Data.state.products.find(x=>x.id===item.id || x.name===item.name);
            if(p) p.qty += qty;






            const rate = App.fxRate(inv);
            const payCur = (inv && inv.payCurrency) ? inv.payCurrency : ((String(inv.currencyNote||'').toUpperCase()==='SYP') ? 'local' : 'usd');
            const isLocalPay = (payCur === 'local');


            const oldNet = App.num(inv.total);
            const oldDisc = App.num(inv.discount);
            const oldGross = Math.max(0, oldNet + oldDisc);
            const discRate = (oldGross > 0) ? (oldDisc / oldGross) : 0; // 0..1


            const u = App.itemUSD(item, inv);
            const unitSellUSD_gross = App.num(u.sell);
            const unitSellUSD_net = unitSellUSD_gross * (1 - discRate);


            const returnNetUSD = App.round(qty * unitSellUSD_net);
            if (!(returnNetUSD > 0)) {
                showToast('⚠️ قيمة المرتجع غير صالحة');
                return;
            }


            const paidUSD = App.num(inv.paid);
            const restUSD = App.num(inv.rest);
            const cashRefundUSD = App.round(Math.min(paidUSD, returnNetUSD));
            const debtReduceUSD = App.round(Math.min(Math.max(0, returnNetUSD - cashRefundUSD), restUSD));


            if (cashRefundUSD > 0) {
                if (isLocalPay) {
                    const cashOutSYP = Math.round(cashRefundUSD * rate);
                    Data.state.money.cashLocal = Math.round((App.num(Data.state.money.cashLocal)) - cashOutSYP);
                } else {
                    Data.state.money.cashUSD = App.round((App.num(Data.state.money.cashUSD)) - cashRefundUSD);
                }
            }


            try {
                if (debtReduceUSD > 0 && inv.custId) {
                    const c = (Data.state.customers||[]).find(x => x.id === inv.custId);
                    if (c) {
                        c.bal = App.round((App.num(c.bal)) - debtReduceUSD);
                        if (Math.abs(c.bal) < 0.01) c.bal = 0;
                    }
                }
            } catch(e) {}



            item.qty -= qty;


            const sellNative_net = item.isSyrian ? Math.round(unitSellUSD_net * rate) : App.round(unitSellUSD_net);





            Data.state.invoices.unshift({
				no: Data.nextSeq('RET'), 
                type:'return', 
                date: App.getSysDate(),
                cust: inv.cust,
                custId: inv.custId,
                linkedTo: inv.no,
                total: App.round(returnNetUSD),
                paid: App.round(cashRefundUSD),
                rest: 0,
                debtReduce: App.round(debtReduceUSD),
                payCurrency: isLocalPay ? 'local' : 'usd',
                currencyNote: isLocalPay ? 'SYP' : 'USD',
                rateAtSale: inv.rateAtSale || rate,
                items:[{name:item.name, qty:qty, sell:sellNative_net, cost:item.cost, isSyrian: !!item.isSyrian}]
            });

            Data.save();
            document.getElementById('viewInvModal').close();
            App.refreshAll();
            showToast(debtReduceUSD > 0 ? '✅ تم تسجيل المرتجع (مع تخفيض دين)' : '✅ تم تسجيل المرتجع');
        }
    }
};

;
/* ===== crs/features/settings.js ===== */
const Settings = {
    tempLogo: null, 
    open() {
        try { if (window.Auth && typeof Auth.refreshStatusUI === 'function') Auth.refreshStatusUI(); } catch(e){}
        const conf = Data.state.config;
        document.getElementById('setShopName').value = conf.shopName || '';
        document.getElementById('setShopAddr').value = conf.shopAddr || ''; 
        document.getElementById('setShopPhone').value = conf.shopPhone || '';
        document.getElementById('setInvFooter').value = conf.invoiceFooter || '';
        document.getElementById('setCapital').value = conf.capital || 0;
        const countrySel = document.getElementById('setCountry');
        if(countrySel) countrySel.value = conf.countryCode || 'SYP';
        document.getElementById('setAiMode').value = conf.aiEnabled ? 'on' : 'off';
        try{ const dc=document.getElementById('setDualCurrencyDisplay'); if(dc) dc.checked = !!conf.dualCurrencyDisplay; }catch(e){}

        document.getElementById('setAdminPass').value = localStorage.getItem('ward_pass_admin') || '1234';
        document.getElementById('setEmpPass').value = localStorage.getItem('ward_pass_emp') || '0000';

        try{
            const th = document.getElementById('setTheme');
            if(th) th.value = localStorage.getItem('ward_theme') || 'royal';
        }catch(e){}
        try{
            const sel=document.getElementById('setLang');
            if(sel){
                const v = localStorage.getItem('ward_lang') || conf.lang || 'ar';
                sel.value = (String(v).toLowerCase()==='en') ? 'en' : 'ar';
            }
        }catch(e){}
        const prev = document.getElementById('setLogoPreview');
        const place = document.getElementById('setLogoPlaceholder');
        if (conf.logo) {
            prev.src = conf.logo; prev.style.display = 'block'; place.style.display = 'none';
        } else {
            prev.style.display = 'none'; place.style.display = 'block';
        }
        document.getElementById('settingsModal').showModal();
    },

    handleLogo(input) {
        if (input.files && input.files[0]) {
            const file = input.files[0];
            const reader = new FileReader();
            showToast('⏳ تصغير اللوجو...');
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const MAX_WIDTH = 100;
                    const scale = MAX_WIDTH / img.width;
                    canvas.width = MAX_WIDTH; canvas.height = img.height * scale;
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    this.tempLogo = canvas.toDataURL('image/jpeg', 0.5);
                    const prev = document.getElementById('setLogoPreview');
                    const place = document.getElementById('setLogoPlaceholder');
                    prev.src = this.tempLogo; prev.style.display = 'block'; place.style.display = 'none';
                    showToast('✅ تم اعتماد اللوجو المصغر');
                };
            };
            reader.readAsDataURL(file);
        }
    },

    clearLogo() {
        this.tempLogo = ''; 
        document.getElementById('setLogoPreview').style.display = 'none';
        document.getElementById('setLogoPlaceholder').style.display = 'block';
    },
    
    save() {
        const conf = Data.state.config;
        conf.shopName = document.getElementById('setShopName').value;
        conf.shopAddr = document.getElementById('setShopAddr').value;
        conf.shopPhone = document.getElementById('setShopPhone').value;
        conf.invoiceFooter = document.getElementById('setInvFooter').value;
        conf.capital = parseFloat(document.getElementById('setCapital').value) || 0;
        conf.aiEnabled = (document.getElementById('setAiMode').value === 'on');
        try{ const dc=document.getElementById('setDualCurrencyDisplay'); conf.dualCurrencyDisplay = dc ? !!dc.checked : false; }catch(e){ conf.dualCurrencyDisplay = false; }


        const countrySel = document.getElementById('setCountry');
        conf.countryCode = countrySel.value;
        const currencies = {
            'SYP': 'ل.س', 'LBP': 'ل.ل', 'SAR': 'ر.س', 'AED': 'د.إ', 'EGP': 'ج.م',
            'JOD': 'د.أ', 'IQD': 'د.ع', 'KWD': 'د.ك', 'OMR': 'ر.ع', 'QAR': 'ر.ق',
            'BHD': 'د.ب', 'USD_ONLY': '$'
        };
        conf.currencySym = currencies[conf.countryCode] || 'عملة';
        if (this.tempLogo !== null) conf.logo = this.tempLogo;

        localStorage.setItem('ward_pass_admin', document.getElementById('setAdminPass').value);
        localStorage.setItem('ward_pass_emp', document.getElementById('setEmpPass').value);
        localStorage.setItem('ward_theme', document.getElementById('setTheme').value);
        // Language (AR/EN)
        try{
            const langSel = document.getElementById('setLang');
            const lang = langSel ? langSel.value : (conf.lang || 'ar');
            conf.lang = (String(lang).toLowerCase()==='en') ? 'en' : 'ar';
            localStorage.setItem('ward_lang', conf.lang);
        }catch(e){}
        
        Data.save();
        document.getElementById('settingsModal').close();
        App.renderHeaderName();
        
        alert((conf.lang==='en') ? `✅ Settings saved!
Currency: ${conf.currencySym}` : `✅ تم حفظ الإعدادات!
تم اعتماد العملة: ${conf.currencySym}`);
        location.reload(); 
    }
};
;
/* ===== crs/features/home.js ===== */
const Home = {
    activeTab: 'top',

    stats() {
        Money.renderInputs(); 
        try {
            const today = App.getSysDate().slice(0, 10);
            const todayInvoices = (Data.state.invoices || []).filter(i => 
                i && i.date && i.date.startsWith(today)
            );

            


            const todaySaleInvoices = todayInvoices.filter(inv => (inv && (inv.type === 'sale' || inv.type === 'return' || !inv.type)));
            const invCountEl = document.getElementById('d-invoices');
            if (invCountEl) invCountEl.textContent = (todaySaleInvoices.length || 0).toString();
let salesUSD = 0; 
            let netProfitUSD = 0;

            todayInvoices.forEach(inv => {

                if (inv.type === 'income_ext' || inv.type === 'income') { netProfitUSD += (inv.total || 0); return; }
                if (inv.type === 'expense') { netProfitUSD -= (inv.total || 0); return; }
                if (!inv.items || !Array.isArray(inv.items)) return;

                if (inv.type === 'sale' || !inv.type) {
                    salesUSD += (inv.total || 0);
                    inv.items.forEach(it => {
                        const u = App.itemUSD(it, inv);
                        const sell = u.sell || 0;
                        const cost = u.cost || 0;
                        const qty = it.qty || 0;
                        const profitPerUnit = (sell - cost);
                        netProfitUSD += profitPerUnit * qty;
                    });
                    if (inv.discount > 0) netProfitUSD -= inv.discount;

                } else if (inv.type === 'return') {
                    salesUSD -= Math.abs(inv.total || 0);
                    inv.items.forEach(it => {
                        const u = App.itemUSD(it, inv);
                        const sell = u.sell || 0;
                        const cost = u.cost || 0;
                        const qty = it.qty || 0;
                        const profitPerUnit = (sell - cost);
                        netProfitUSD -= profitPerUnit * qty;
                    });
                }
            });

            const elSales = document.getElementById('d-sales');
            if(elSales) elSales.textContent = App.fmt(salesUSD);
            
            const elProfit = document.getElementById('d-profit');
            if(elProfit) {
                if (Auth.user === 'admin') elProfit.textContent = App.fmt(netProfitUSD);
                else elProfit.textContent = '🔒 محجوب';
            }
            
            this.renderTopProducts(todayInvoices);
            this.renderLowStock();



            this.switchTab(this.activeTab || 'top');

            if(typeof Reports !== 'undefined' && Reports.checkUrgentAlerts) {
                Reports.checkUrgentAlerts();
            }
        } catch (e) { 
            console.error("Home Stats Error", e); 
            const elSales = document.getElementById('d-sales');
            if(elSales) elSales.textContent = "---";
        }

    },


    switchTab(tab = 'top', btnEl = null) {
        try {
            this.activeTab = tab;

            const topPane = document.getElementById('homeTab-top');
            const lowPane = document.getElementById('homeTab-low');

            if (topPane) topPane.classList.toggle('active', tab === 'top');
            if (lowPane) lowPane.classList.toggle('active', tab === 'low');

            const btns = document.querySelectorAll('.home-tabs .tab-btn');
            btns.forEach(b => b.classList.remove('active'));

            if (btnEl) btnEl.classList.add('active');
            else {
                const targetBtn = document.querySelector(`.home-tabs .tab-btn[data-tab="${tab}"]`);
                if (targetBtn) targetBtn.classList.add('active');
            }


            const lowTools = document.querySelector('.home-tabs-tools .tab-tool-low');
            if (lowTools) lowTools.style.display = (tab === 'low') ? 'inline-flex' : 'none';
        } catch (e) {}
    },

    renderTopProducts(invoices) {
        const counts = {};
        invoices.forEach(inv => {
            if ((inv.type === 'sale' || !inv.type) && inv.items) {
                inv.items.forEach(it => { counts[it.name] = (counts[it.name] || 0) + it.qty; });
            }
        });
        const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, 5);
        const list = document.getElementById('topProductsList');
        if(list) {
            list.innerHTML = sorted.length ? sorted.map(([n, q], i) => `
                <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid #333">
                    <span><small style="color:var(--gold)">${i+1}.</small> ${n}</span>
                    <b>${q}</b>
                </div>`).join('') : '<div style="text-align:center; padding:10px; color:#777">لا توجد مبيعات اليوم</div>';
        }
    },


    renderLowStock() {
        const list = document.getElementById('lowStockList');
        if(!list) return;

        const products = Data.state.products || [];
        const lowAll = products
            .filter(p => {
                const qtyRaw = parseSafeNumber(p.qty);
                const minRaw = parseSafeNumber(p.minQty);
                const q = Number.isFinite(qtyRaw) ? qtyRaw : 0;
                const m = Number.isFinite(minRaw) ? minRaw : 0;
                return m > 0 && q <= m;
            });


        const lowCount = lowAll.length || 0;

        const elLowCount = document.getElementById('d-lowcount');
        if (elLowCount) elLowCount.textContent = lowCount.toString();

        const badge = document.getElementById('lowStockCountBadge');
        if (badge) badge.textContent = lowCount ? lowCount.toString() : '';

        const low = lowAll
            .map(p => {
                const qty = Number.isFinite(parseSafeNumber(p.qty)) ? parseSafeNumber(p.qty) : 0;
                const min = Number.isFinite(parseSafeNumber(p.minQty)) ? parseSafeNumber(p.minQty) : 0;
                const need = Math.max(0, Math.ceil(min - qty));
                const ratio = (min > 0) ? (qty / min) : 1;
                return { p, qty, min, need, ratio };
            })

            .sort((a,b) => {
                const ao = a.qty <= 0 ? -1 : 0;
                const bo = b.qty <= 0 ? -1 : 0;
                if (ao !== bo) return ao - bo;
                if (a.ratio !== b.ratio) return a.ratio - b.ratio;
                return a.qty - b.qty;
            })
            .slice(0, 12);

        list.innerHTML = low.length ? low.map((row, i) => {
            const p = row.p;
            const qty = row.qty;
            const min = row.min;
            const need = Math.max(1, row.need || 1);
            const isZero = qty <= 0;
            const cat = (p.cat || p.category || '').trim();
            const badgeColor = isZero ? '#ef4444' : '#fbbf24';
            const badgeBg = isZero ? 'rgba(239,68,68,.14)' : 'rgba(251,191,36,.14)';
            const badgeText = isZero ? 'نفد!' : 'ناقص';
            return `
                <div style="display:flex; gap:10px; align-items:center; justify-content:space-between; padding:10px; border:1px solid rgba(255,255,255,.08); background:rgba(255,255,255,.03); border-radius:14px; margin-bottom:10px">
                    <div style="min-width:26px; text-align:center; color:var(--text-sub); font-weight:900">${i+1}</div>
                    <div style="flex:1; min-width:0; text-align:right">
                        <div style="display:flex; gap:8px; align-items:center; justify-content:flex-start; flex-wrap:wrap">
                            <b style="color:${isZero ? 'var(--danger)' : 'var(--gold)'}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%">${(p.name || '—')}</b>
                            <span style="padding:4px 9px; border-radius:999px; background:${badgeBg}; color:${badgeColor}; font-weight:900; font-size:0.75rem">${badgeText}</span>
                        </div>
                        <div style="margin-top:4px; font-size:0.78rem; color:var(--text-sub); display:flex; gap:10px; flex-wrap:wrap">
                            <span>المتاح: <b style="color:${isZero ? 'var(--danger)' : '#fff'}; direction:ltr">${qty}</b></span>
                            <span>الحد: <b style="direction:ltr">${min}</b></span>
                            <span>المطلوب: <b style="color:var(--blue); direction:ltr">${need}</b></span>
                            ${cat ? `<span>تصنيف: <b>${cat}</b></span>` : ''}
                        </div>
                    </div>
                    <div style="display:flex; gap:8px; align-items:center">
                        <button class="btn-text" style="min-width:110px; color:var(--blue); border:1px solid var(--blue); border-radius:12px" onclick="BuyDraft.addFromLowStock('${p.id}'); BuyDraft.open();">➕ للمسودة</button>
                        <button class="btn-text" style="min-width:52px; border-radius:12px" onclick="Modal.openProd('${p.id}')">✏️</button>
                    </div>
                </div>`;
        }).join('') : '<div style="text-align:center; padding:10px; color:#777">لا توجد نواقص حالياً ✅</div>';
    },

    addIncome() { this.openModal('income', '💰 تسجيل دخل إضافي', 'var(--success)'); },
    addExpense() { this.openModal('expense', '💸 تسجيل مصروف / سحب', 'var(--danger)'); },

    openModal(type, title, color) {
        document.getElementById('movType').value = type;
        const titleEl = document.getElementById('movTitle');
        titleEl.textContent = title;
        titleEl.style.color = color;
        document.getElementById('movAmount').value = '';
        document.getElementById('movNote').value = '';
        document.getElementById('movCurrency').value = 'SYP';
        
        const catWrapper = document.getElementById('movCatWrapper');
        if(catWrapper) {
            catWrapper.style.display = (type === 'income') ? 'none' : 'block';
        }

        document.getElementById('movementModal').showModal();
    },

    executeMovement() {
        const type = document.getElementById('movType').value; 
        const amountRaw = parseSafeNumber(document.getElementById('movAmount').value);
        const currency = document.getElementById('movCurrency').value; 
        const note = document.getElementById('movNote').value.trim();
        
        let cat = document.getElementById('movCat').value;
        let catDisplay = cat;

        if (type === 'income') {
                catDisplay = 'إيراد إضافي'; 
        } else {
                if(cat === 'general') catDisplay = 'مصروف عام';
                if(cat === 'salary') catDisplay = 'رواتب';
                if(cat === 'rent') catDisplay = 'إيجار';
                if(cat === 'withdraw') catDisplay = 'مسحوبات';
                if(cat === 'gift') catDisplay = 'هدايا';
        }

        if (!amountRaw || amountRaw <= 0) return alert('⚠️ يرجى إدخال المبلغ بشكل صحيح!');
        if (!note) return alert('⚠️ يرجى كتابة بيان (سبب الحركة)!');

        const isUSD = (currency === 'USD');
        const rate = App.rate();
        const amountInUSD = isUSD ? amountRaw : (amountRaw / rate);

        if (type === 'expense') {
            if (isUSD) {
                if (Data.state.money.cashUSD < amountRaw) return alert('⚠️ رصيد الصندوق (USD) غير كافي!');
                Data.state.money.cashUSD -= amountRaw;
            } else {
                if (Data.state.money.cashLocal < amountRaw) return alert('⚠️ رصيد الصندوق (SYP) غير كافي!');
                Data.state.money.cashLocal -= amountRaw;
            }
        } else {
            if (isUSD) Data.state.money.cashUSD += amountRaw;
            else Data.state.money.cashLocal += amountRaw;
        }

	    const logEntry = {
	        no: (type === 'expense' ? Data.nextSeq('EXP') : Data.nextSeq('INC')),
            type: type === 'expense' ? 'expense' : 'income_ext', 
            date: App.getSysDate(),
            cust: note, 
            total: amountInUSD, 
            paid: amountInUSD,
            currencyNote: currency, 
            items: [{ name: catDisplay, qty: 1, sell: amountInUSD, cost: 0 }],
            note: `تصنيف: ${catDisplay} | المبلغ الأصلي: ${amountRaw.toLocaleString('en-US')} ${currency}`
        };

        Data.state.invoices.unshift(logEntry);
        Data.save(); 
        document.getElementById('movementModal').close();
        App.refreshAll(); 
        showToast(`✅ تم تسجيل ${type === 'expense' ? 'المصروف' : 'الدخل'} بنجاح`);
    },
};
;
/* ===== crs/features/modal.js ===== */
const Modal = {

    handleNameSearch(val) {
        const list = document.getElementById('prodSuggestions');
        if (!list) return;


        if (!val || val.length < 3) {
            list.style.display = 'none';
            return;
        }


        const products = Data.state.products || [];

        const matches = products.filter(p => p.name.toLowerCase().includes(val.toLowerCase()));

        if (matches.length === 0) {
            list.style.display = 'none';
            return;
        }


        list.innerHTML = matches.map(p => `
            <div class="smart-option" onclick="Modal.selectExistingProd('${p.id}')">
                <div style="display:flex; flex-direction:column; text-align:right;">
                    <span style="font-weight:bold; font-size:0.9rem;">📦 ${p.name}</span>
                    <small style="color:#aaa; font-size:0.7rem;">${p.cat || 'عام'}</small>
                </div>
                <div style="text-align:left;">
                    <b style="color:var(--gold)">${p.sell} $</b>
                </div>
            </div>
        `).join('');

        list.style.display = 'block';
    },


    selectExistingProd(id) {

        const list = document.getElementById('prodSuggestions');
        if(list) list.style.display = 'none';
        

        this.openProd(id);
        

        if(typeof Sound !== 'undefined') Sound.beep();
        showToast('⚡ تم استدعاء بيانات المنتج الموجود');
    },


    openProd(val1 = '', val2 = '') { 

        const nameList = document.getElementById('existingNames');
        if (nameList && Data.state.products) {
            nameList.innerHTML = Data.state.products.map(p => `<option value="${p.name}">`).join('');
        }
        

        const suggList = document.getElementById('prodSuggestions');
        if(suggList) suggList.style.display = 'none';


        document.getElementById('pId').value = '';
        

        const existingProd = Data.state.products.find(x => x.id === val1);

        if (existingProd) {

            const p = existingProd;
            document.getElementById('pId').value = p.id;
            document.getElementById('pName').value = p.name;
            document.getElementById('pBar').value = p.bar || '';
            document.getElementById('pCat').value = p.cat || '';
            
            if(typeof Stock !== 'undefined') Stock.fillSupSelect();
            document.getElementById('pSup').value = p.supId || '';
            

            try {
                const rate = (typeof App !== 'undefined' && App.rate) ? App.rate() : 15000;
                const costUSD = Number(p.cost) || 0;
                const costSYP = (p.costSYP != null) ? Number(p.costSYP) : Math.round(costUSD * rate);
                document.getElementById('pCost').value = (p.isSyrian ? (costSYP || 0) : (costUSD || 0));
            } catch(e) {
                document.getElementById('pCost').value = p.cost;
            }
            document.getElementById('pSell').value = p.sell;
            document.getElementById('pSellWhole').value = p.sellWhole || 0;
            document.getElementById('pQty').value = p.qty;

            document.getElementById('pMinQty').value = (Number(p.minQty) > 0 ? p.minQty : '');
            document.getElementById('pUnit').value = p.unit || 'قطعة';
            

            const imgPrev = document.getElementById('pImgPreview');
            const imgPlace = document.getElementById('pImgPlace');
            if(p.img) { 
                imgPrev.src = p.img; 
                imgPrev.style.display = 'block'; 
                imgPlace.style.display = 'none'; 
            } else { 
                imgPrev.style.display = 'none'; 
                imgPlace.style.display = 'block'; 
            }

            const chkSyrian = document.getElementById('pIsSyrian');
            if(chkSyrian) {
                chkSyrian.checked = p.isSyrian || false;
                chkSyrian.dataset.prevSyrian = (chkSyrian.checked ? '1' : '0');
            }


            if(typeof Stock !== 'undefined') { 
                Stock.calcMargin('retail'); 
                Stock.calcMargin('whole'); 
            }

        } else {

            document.getElementById('pName').value = val1 || '';
            document.getElementById('pBar').value = val2 || '';
            
            if(typeof Stock !== 'undefined') Stock.fillCatSuggestions();
            
            document.getElementById('pCat').value = '';
            if(typeof Stock !== 'undefined') Stock.fillSupSelect();
            document.getElementById('pSup').value = ''; 
            document.getElementById('pCost').value = ''; 
            document.getElementById('pSell').value = ''; 
            document.getElementById('pSellWhole').value = ''; 
            document.getElementById('pMargRetail').value = ''; 
            document.getElementById('pMargWhole').value = '20';

			document.getElementById('pQty').value = ''; 
            document.getElementById('pUnit').value = 'قطعة'; 

            document.getElementById('pMinQty').value = ''; 
            
            document.getElementById('pImgPreview').style.display = 'none'; 
            document.getElementById('pImgPlace').style.display = 'block'; 
            
            const chkSyrian = document.getElementById('pIsSyrian');
            if(chkSyrian) {
                chkSyrian.checked = false;
                chkSyrian.dataset.prevSyrian = '0';
            }
        }
        

        if(typeof Stock !== 'undefined') {
            const isSyrian = document.getElementById('pIsSyrian')?.checked || false;
            Stock.toggleLabels(isSyrian);
            Stock.updateLocalLabels();
        }


        try {
            const chk = document.getElementById('pIsSyrian');
            if (chk && !chk.dataset.boundSyrianToggle) {
                chk.addEventListener('change', () => {
                    try {
                        if (typeof Stock !== 'undefined') {
                            Stock.convertInputsForSyrianToggle(!!chk.checked);
                            Stock.toggleLabels(!!chk.checked);
                            Stock.updateLocalLabels();
                            Stock.calcMargin('retail');
                            Stock.calcMargin('whole');
                        }
                    } catch(e) {}
                });
                chk.dataset.boundSyrianToggle = '1';
            }
        } catch(e) {}

        document.getElementById('prodModal').showModal(); 
    }
};
;
/* ===== crs/boot.js ===== */
// boot.js — responsible for starting the app in the correct order
// (kept intentionally small & stable)

window.onload = async () => {
  try{ if(window.I18N && typeof I18N.init==='function'){ I18N.init(); } }catch(e){}
  try {
    if (typeof App?.initTheme === 'function') App.initTheme();

    // 1) Lock / activation first
    const ok = (typeof Auth?.init === 'function') ? await Auth.init() : true;
    if (!ok) return;

    // 2) Load data
    if (typeof Data?.init === 'function') await Data.init();

    // ✅ Sync header + exchange rate immediately on startup
    try { if (typeof App?.refreshAll === 'function') App.refreshAll(); } catch(e) {}

window.FAQ = {
  KEY: 'ward_faq_hide_forever_v1',

  shouldAutoShow() {

    return !!(window.Auth && Auth.user) && localStorage.getItem(this.KEY) !== '1';
  },

  open() {
    if (window.Help && typeof Help.open === 'function') return Help.open();
    const dlg = document.getElementById('helpModal');
    if (dlg) try { dlg.showModal(); } catch(e) { dlg.setAttribute('open',''); }
  },

  close() {
    if (window.Help && typeof Help.close === 'function') return Help.close();
    const dlg = document.getElementById('helpModal');
    if (dlg) try { dlg.close(); } catch(e) { dlg.removeAttribute('open'); }
  },

  setDontShowAgain(checked) {
    localStorage.setItem(this.KEY, checked ? '1' : '0');
  }
};

// ==========================================
// 💾 UI Session (Keep app state after force-close) — V26.4
// saves: active view, open dialogs, carts/drafts, key form fields
// ==========================================
const UISession = {
  KEY: 'ward_ui_session_v1',

  _safeClone(obj){
    try { return JSON.parse(JSON.stringify(obj)); } catch(e){ return null; }
  },

  capture(){
    const s = { v:1, ts: Date.now() };

    // Active view
    const av = document.querySelector('.view.active');
    s.activeView = av ? (av.id || '').replace('view-','') : 'home';

    // Currency view mode
    try { s.viewInSyp = !!App?.viewInSyp; } catch(e) {}

    // Open dialogs
    s.dialogs = Array.from(document.querySelectorAll('dialog[open]')).map(d => d.id).filter(Boolean);

    // POS
    if (window.POS) {
      s.pos = {
        cart: this._safeClone(POS.cart || []),
        saleMode: POS.saleMode || 'retail',
        activeCat: POS.activeCat || 'all',
        search: (document.getElementById('posSearch')?.value || '')
      };
    }

    // Suppliers (purchase invoice)
    if (window.Suppliers) {
      const buyTabEl = document.getElementById('supTabBuy');
      const tab = (buyTabEl && buyTabEl.style.display !== 'none') ? 'buy' : 'pay';
      s.sup = {
        buyCart: this._safeClone(Suppliers.buyCart || []),
        isMinimized: !!Suppliers.isMinimized,
        tab,
        supId: document.getElementById('supIdTarget')?.value || '',
        supTitle: document.getElementById('supTitle')?.textContent || ''
      };
    }

    // Product editor (prodModal)
    const prodDlgOpen = !!document.getElementById('prodModal')?.open;
    if (prodDlgOpen) {
      const ids = ['pId','pName','pBar','pCat','pSup','pIsSyrian','pCost','pSell','pSellWhole','pQty','pMinQty','pUnit','pMargRetail','pMargWhole'];
      const form = {};
      ids.forEach(id=>{
        const el = document.getElementById(id);
        if(!el) return;
        form[id] = (el.type === 'checkbox') ? !!el.checked : (el.value ?? '');
      });
      // keep placeholders for "suggested" fields
      try{
        const sellEl = document.getElementById('pSell');
        if(sellEl) form.__pSellPlaceholder = sellEl.placeholder || '';
      }catch(e){}
      s.prodForm = form;
    }

    // Checkout modal (keep it open only)
    if (document.getElementById('checkoutModal')?.open) s.checkoutOpen = true;

    return s;
  },

  save(){
    try{
      const s = this.capture();
      if(!s) return;
      localStorage.setItem(this.KEY, JSON.stringify(s));
    }catch(e){}
  },

  clear(){
    try{ localStorage.removeItem(this.KEY); }catch(e){}
  },

  restore(){
    let raw = null;
    try{ raw = localStorage.getItem(this.KEY); }catch(e){}
    if(!raw) return;

    let s = null;
    try{ s = JSON.parse(raw); }catch(e){ return; }
    if(!s || !s.ts) return;

    // ignore very old sessions (7 days)
    if(Date.now() - s.ts > 7*24*60*60*1000) return;

    // 1) restore currency view toggle
    try{
      if(typeof s.viewInSyp === 'boolean' && window.App){
        App.viewInSyp = s.viewInSyp;
        if(typeof App.updateCurrIcon === 'function') App.updateCurrIcon();
      }
    }catch(e){}

    // 2) restore active view
    try{
      if(s.activeView && window.App && typeof App.go === 'function'){
        App.go(s.activeView);
      }
    }catch(e){}

    // 3) restore POS state
    try{
      if(s.pos && window.POS){
        POS.cart = Array.isArray(s.pos.cart) ? s.pos.cart : [];
        POS.saleMode = s.pos.saleMode || POS.saleMode || 'retail';
        POS.activeCat = s.pos.activeCat || POS.activeCat || 'all';
        POS.init();
        const inp = document.getElementById('posSearch');
        if(inp) inp.value = s.pos.search || '';
        if(typeof POS.renderGrid === 'function') POS.renderGrid(true);
        if(typeof POS.renderCart === 'function') POS.renderCart();
      }
    }catch(e){}

    // 4) restore supplier purchase draft
    try{
      if(s.sup && window.Suppliers){
        Suppliers.buyCart = Array.isArray(s.sup.buyCart) ? s.sup.buyCart : [];
        Suppliers.isMinimized = false;

        const t = document.getElementById('supIdTarget');
        if(t && s.sup.supId) t.value = s.sup.supId;
        const ttl = document.getElementById('supTitle');
        if(ttl && s.sup.supTitle) ttl.textContent = s.sup.supTitle;

        if(typeof Suppliers.tab === 'function') Suppliers.tab(s.sup.tab || 'buy');

        if(s.sup.isMinimized){
          if(typeof Suppliers.minimize === 'function') Suppliers.minimize();
        } else if(Array.isArray(s.dialogs) && s.dialogs.includes('supModal')){
          const dlg = document.getElementById('supModal');
          if(dlg) { try{ dlg.showModal(); }catch(_) { dlg.setAttribute('open',''); } }
          if(typeof Suppliers.renderBuyCart === 'function') Suppliers.renderBuyCart();
        }
      }
    }catch(e){}

    // 5) restore product editor fields
    try{
      if(s.prodForm && (Array.isArray(s.dialogs) && s.dialogs.includes('prodModal'))){
        const dlg = document.getElementById('prodModal');
        if(dlg) { try{ dlg.showModal(); }catch(_) { dlg.setAttribute('open',''); } }

        Object.keys(s.prodForm).forEach(id=>{
          if(id.startsWith('__')) return;
          const el = document.getElementById(id);
          if(!el) return;
          if(el.type === 'checkbox') el.checked = !!s.prodForm[id];
          else el.value = s.prodForm[id] ?? '';
        });

        try{
          const sellEl = document.getElementById('pSell');
          if(sellEl && typeof s.prodForm.__pSellPlaceholder === 'string'){
            sellEl.placeholder = s.prodForm.__pSellPlaceholder;
          }
        }catch(e){}

        try{
          if(window.Stock){
            const isSy = !!document.getElementById('pIsSyrian')?.checked;
            Stock.toggleLabels(isSy);
            Stock.updateLocalLabels();
            Stock.calcMargin('retail');
            Stock.calcMargin('whole');
          }
        }catch(e){}
      }
    }catch(e){}

    // 6) restore checkout modal open state
    try{
      if(s.checkoutOpen){
        const dlg = document.getElementById('checkoutModal');
        if(dlg) { try{ dlg.showModal(); }catch(_) { dlg.setAttribute('open',''); } }
      }
    }catch(e){}
  },

  bind(){
    const saveNow = () => { try{ UISession.save(); }catch(e){} };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) saveNow();
    });

    window.addEventListener('pagehide', saveNow);
    window.addEventListener('beforeunload', saveNow);

    // Cordova lifecycle (if exists)
    document.addEventListener('pause', saveNow, false);
    document.addEventListener('resume', () => {}, false);
  }
};



setTimeout(() => {
  if (window.FAQ.shouldAutoShow()) window.FAQ.open();
}, 600);
    // 3) Optional AI agent (if present in future builds)
    if (typeof AI_Agent?.start === 'function') AI_Agent.start();

    // 4) Welcome modal (after unlock + data)
    if (typeof App?.checkWelcome === 'function') App.checkWelcome();

    // 💾 Restore previous UI session (after forced close)
    try { if (typeof UISession !== 'undefined') UISession.bind(); } catch(e) {}
    setTimeout(() => { try { if (typeof UISession !== 'undefined') UISession.restore(); } catch(e) {} }, 800);


    // Prevent accidental zoom by double tap
    document.addEventListener('dblclick', (event) => event.preventDefault(), { passive: false });

    console.log("✅ System Started Successfully (split build)");
  } catch (err) {
    console.error("Critical Start Error (split build):", err);
  }
};

// ==========================================
// 🔙 Smart Android Back Button (Cordova)
// ==========================================
document.addEventListener("deviceready", onDeviceReady, false);

function onDeviceReady() {
  document.addEventListener("backbutton", handleBackButton, false);
}

// Browser back prevention (History API Hack)
try {
  window.history.pushState(null, null, window.location.href);
  window.onpopstate = function () {
    handleBackButton();
    window.history.pushState(null, null, window.location.href);
  };
} catch (e) {
  // ignore
}


function handleBackButton(e) {
  if (e) e.preventDefault();

  // 1) Close any open dialog
  const openModal = document.querySelector('dialog[open]');
  if (openModal) {

    if (openModal.id === 'supModal' && typeof Suppliers !== 'undefined' && typeof Suppliers.minimize === 'function') {
      try { Suppliers.minimize(); } catch(_) { try { openModal.close(); } catch(__) {} }
      return;
    }

    openModal.close();
    if (openModal.id === 'receiptPreviewModal' && typeof POS !== 'undefined') {
      POS.tempInvoice = null;
    }
    return;
  }

  // 2) Stop scanner if open
  const scannerUI = document.getElementById('scanner-ui');
  if (scannerUI && scannerUI.style.display !== 'none') {
    if (typeof Scanner !== 'undefined' && typeof Scanner.stop === 'function') Scanner.stop();
    return;
  }

  // 3) Go back to home from sub views
  const activeView = document.querySelector('.view.active');
  if (activeView && activeView.id !== 'view-home') {
    if (typeof App !== 'undefined' && typeof App.go === 'function') App.go('home');
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const homeBtn = document.querySelector('.nav-item[onclick*="home"]');
    if (homeBtn) homeBtn.classList.add('active');
    return;
  }

  // 4) Double-press to exit (home only)
  const now = Date.now();
  window.__WARD_BACK_EXIT_AT = window.__WARD_BACK_EXIT_AT || 0;
  if (now - window.__WARD_BACK_EXIT_AT < 1500) {


  try {
    // Cordova plugin: app minimize
    if (window.cordova && cordova.plugins && cordova.plugins.appMinimize && typeof cordova.plugins.appMinimize.minimize === 'function') {
      cordova.plugins.appMinimize.minimize();
      try{ showToast('⏬ تم تصغير التطبيق'); }catch(_){ }
      return;
    }
    // Some wrappers expose minimizeApp
    if (navigator.app && typeof navigator.app.minimizeApp === 'function') {
      navigator.app.minimizeApp();
      try{ showToast('⏬ تم تصغير التطبيق'); }catch(_){ }
      return;
    }
    // Custom Android bridge (if exists)
    if (window.Android && typeof window.Android.minimizeApp === 'function') {
      window.Android.minimizeApp();
      try{ showToast('⏬ تم تصغير التطبيق'); }catch(_){ }
      return;
    }
  } catch (e) {}


  try{ showToast('ℹ️ لا يمكن إغلاق التطبيق بزر الرجوع. استخدم زر الرئيسية للتصغير.'); }catch(_){ }
  return;
}
  window.__WARD_BACK_EXIT_AT = now;
  try { showToast('اضغط مرة ثانية للتصغير'); } catch(e) { alert('اضغط مرة ثانية للتصغير'); }
}




// =====================================


// =====================================
const GL = {
    tab: 'journal',
    _rendering: false,
    _pendingRender: false,
    accounts: [
        { id:'101', name:'الصندوق - دولار', type:'asset' },
        { id:'102', name:'الصندوق - ليرة', type:'asset' },
        { id:'110', name:'أرصدة المحافظ/الخزنة', type:'asset' },
        { id:'120', name:'ذمم مدينة (زبائن)', type:'asset' },
        { id:'201', name:'ذمم دائنة (موردين)', type:'liability' },
        { id:'130', name:'المخزون', type:'asset' },
        { id:'309', name:'تسويات رأس المال', type:'equity' },
        { id:'501', name:'تكلفة بضاعة مباعة', type:'expense' },
        { id:'401', name:'إيرادات المبيعات', type:'income' },
        { id:'402', name:'مرتجعات المبيعات', type:'contra_income' },
        { id:'411', name:'إيرادات أخرى', type:'income' },
        { id:'601', name:'مصاريف تشغيلية', type:'expense' },
        { id:'403', name:'خصومات', type:'contra_income' },
    ],

    _accName(id){
        const a = this.accounts.find(x=>x.id===id);
        return a ? a.name : id;
    },

    updateTabsUI(){
        const tabs = document.querySelectorAll('#glTabs .royal-seg');
        const indicator = document.getElementById('glTabIndicator');
        if(!indicator || !tabs.length) return;
        tabs.forEach(btn=>{
            const isActive = btn.dataset.tab === this.tab;
            btn.classList.toggle('active', isActive);
            if(isActive){
                const rect = btn.getBoundingClientRect();
                const parentRect = btn.parentElement.getBoundingClientRect();
                indicator.style.left = (rect.left - parentRect.left) + 'px';
                indicator.style.width = rect.width + 'px';
            }
        });
    },

    setTab(t){
        this.tab = t;

        this.updateTabsUI();
        const tabs = [
            ['journal','glTabJournal','glPanelJournal'],
            ['ledger','glTabLedger','glPanelLedger'],
            ['trial','glTabTrial','glPanelTrial'],
        ];
        tabs.forEach(([key,btn,pnl])=>{
            const b=document.getElementById(btn);
            const p=document.getElementById(pnl);
            if(b) b.classList.toggle('active', key===t);
            if(p) p.style.display = (key===t) ? 'block' : 'none';
        });
        this.render();
    },

    onPeriodChange(){
        const p = document.getElementById('glPeriod');
        const box = document.getElementById('glCustomDates');
        if(!p || !box) return;
        box.style.display = (p.value==='custom') ? 'grid' : 'none';
        this.render();
    },

    _range(){
        const period = (document.getElementById('glPeriod')?.value) || 'month';
        const now = new Date();
        let from = new Date(now), to = new Date(now);

        const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0,0,0,0);
        const eod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23,59,59,999);

        if(period==='today'){ from=sod(now); to=eod(now); }
        else if(period==='week'){
            const day = now.getDay();
            const diff = (day + 6) % 7;
            from = sod(new Date(now.getTime() - diff*86400000));
            to = eod(now);
        }else if(period==='month'){
            from = new Date(now.getFullYear(), now.getMonth(), 1);
            to   = eod(new Date(now.getFullYear(), now.getMonth()+1, 0));
        }else if(period==='year'){
            from = new Date(now.getFullYear(),0,1);
            to = eod(new Date(now.getFullYear(),11,31));
        }else if(period==='custom'){
            const f = document.getElementById('glFrom')?.value;
            const t = document.getElementById('glTo')?.value;
            if(f) from = sod(new Date(f));
            if(t) to   = eod(new Date(t));
        }
        return {from: from.getTime(), to: to.getTime()};
    },

    _typeLabel(t){
        const map = {
            sale:'مبيعات', buy:'مشتريات', expense:'مصروف', income_ext:'دخل إضافي', income:'دخل',
            cust_payment:'قبض ديون', sup_payment:'سداد موردين', return:'مرتجع',
            deposit:'ترحيل/إيداع', cash_adjust:'ضبط صندوق'
        };
        return map[t] || t;
    },

    _asDateStr(d){
        const dt = new Date(d);
        return dt.toISOString().slice(0,16).replace('T',' ');
    },

    _safeNum(x){ return Number(x||0) || 0; },

    // ====== Journal Generator (Double-entry) ======
    // Each entry: {ts, dateStr, ref, type, desc, lines:[{acc, dr, cr}]}
    buildJournal(){
        const {from,to} = this._range();
        const typeFilter = document.getElementById('glType')?.value || 'all';
        const q = (document.getElementById('glSearch')?.value || '').trim().toLowerCase();

        const invs = (Data.state.invoices || [])
            .filter(i => i && i.date)
            .map(i => ({...i, _ts: new Date(i.date).getTime()}))
            .filter(i => i._ts>=from && i._ts<=to)
            .sort((a,b)=>a._ts-b._ts);

        const entries = [];

        const parseTextNum = (s) => {
            try {
                if (typeof parseSafeNumber === 'function') return parseSafeNumber(s);
            } catch(e) {}
            const txt = (s==null? '' : String(s)).replace(/[^0-9+\-.,]/g, '');
            // remove thousand separators (commas) but keep decimal
            const cleaned = txt.replace(/,/g,'');
            const n = Number(cleaned);
            return Number.isFinite(n) ? n : 0;
        };

        const curOf = (inv) => {
            const pc = (inv?.payCurrency || inv?.currency || '').toString().toLowerCase();
            if (pc === 'local' || pc === 'syp') return 'local';
            if (pc === 'usd') return 'usd';
            const cn = (inv?.currencyNote || '').toString().toUpperCase();
            if (cn === 'SYP' || cn === 'LOCAL' || cn === 'LS' || cn === 'L.S' || cn === 'L.S.' || cn === 'S.Y.P') return 'local';
            return 'usd';
        };

        const cashAccOf = (inv) => (curOf(inv) === 'local' ? '102' : '101');

        const calcCost = (inv) => {
            // Prefer explicit inv.cost, else compute from items snapshot (qty * cost in USD)
            const direct = this._safeNum(inv.cost);
            if (direct > 0) return direct;
            const items = Array.isArray(inv.items) ? inv.items : [];
            const sum = items.reduce((s,it)=>{
                const q = this._safeNum(it?.qty);
                const c = this._safeNum(it?.cost);
                return s + (q * c);
            },0);
            return this._safeNum(sum);
        };

        for(const inv of invs){
            const type = inv.type || 'sale';
            if(typeFilter!=='all' && type!==typeFilter) continue;

            const ref = inv.no || inv.id || '';
            const desc = (inv.cust || inv.note || inv.name || '').toString();
            const combined = (String(ref)+' '+desc+' '+type).toLowerCase();
            if(q && !combined.includes(q)) continue;

            const cashAcc = cashAccOf(inv);
            const total = this._safeNum(inv.total);
            const paid  = this._safeNum(inv.paid);
            const rest  = this._safeNum(inv.rest);
            const discount = this._safeNum(inv.discount);
            const rateAt = this._safeNum(inv.rateAtSale) || (typeof App !== 'undefined' ? this._safeNum(App.rate()) : 0) || 1;
            const cost  = calcCost(inv);

            const lines = [];
            const dr = (acc, amt) => { const a=this._safeNum(amt); if(a) lines.push({acc, dr:a, cr:0}); };
            const cr = (acc, amt) => { const a=this._safeNum(amt); if(a) lines.push({acc, dr:0, cr:a}); };

            // Helpers for missing/legacy fields
            const amtPaid = (paid>0 ? paid : (type==='cust_payment' || type==='sup_payment' || type==='deposit' ? this._safeNum(inv.paid || inv.total) : paid));
            const amtRest = (rest>0 ? rest : Math.max(0, this._safeNum(total - paid)));

            // Detect inventory adjustment expense (does not affect cash)
            const isInvAdj = (type==='expense') && (
                (String(inv.cust || '').includes('Inventory Adjustment')) ||
                (String(inv.note || '').includes('تسوية جردية')) ||
                (/^ADJ[-_]/.test(String(ref)))
            );

            if(type === 'sale'){
                // Dr Cash (paid) + Dr AR (rest) + Dr Discounts (discount), Cr Sales (gross)
                if (paid > 0) dr(cashAcc, paid);
                if (amtRest > 0) dr('120', amtRest);

                const gross = this._safeNum(total + discount);
                if (discount > 0) dr('403', discount);
                cr('401', gross>0 ? gross : total);

                // COGS & Inventory
                if(cost>0){ dr('501', cost); cr('130', cost); }
            }
            else if(type === 'buy'){
                // Dr Inventory, Cr Cash (paid) + Cr AP (rest)
                dr('130', total);
                if (paid > 0) cr(cashAcc, paid);
                const ap = (amtRest > 0 ? amtRest : Math.max(0, this._safeNum(total - paid)));
                if (ap > 0) cr('201', ap);
            }
            else if(type === 'cust_payment'){
                // Amount is stored in inv.paid (legacy total may be 0)
                const amt = this._safeNum(inv.paid || inv.total);
                if(amt<=0) continue;
                dr(cashAcc, amt);
                cr('120', amt);
            }
            else if(type === 'sup_payment'){
                const amt = this._safeNum(inv.paid || inv.total);
                if(amt<=0) continue;
                dr('201', amt);
                cr(cashAcc, amt);
            }
            else if(type === 'income_ext' || type === 'income'){
                const amt = this._safeNum(inv.paid || inv.total);
                if(amt<=0) continue;
                dr(cashAcc, amt);
                cr('411', amt);
            }
            else if(type === 'expense'){
                const amt = this._safeNum(inv.total || inv.paid);
                if(amt<=0) continue;
                dr('601', amt);
                if (isInvAdj) cr('130', amt);
                else cr(cashAcc, amt);
            }
            else if(type === 'return'){
                const amt = Math.abs(this._safeNum(inv.total || inv.paid));
                if(amt<=0) continue;
                dr('402', amt);
                cr(cashAcc, amt);
                if(cost>0){ dr('130', cost); cr('501', cost); }
            }
            else if(type === 'deposit'){
                const amt = this._safeNum(inv.paid || inv.total);
                if(amt<=0) continue;
                // Transfer from cash box to wallet/safe (asset reclass)
                dr('110', amt);
                cr(cashAcc, amt);
            }
            else if(type === 'cash_adjust'){
                // Manual cash balance adjustment: move difference to equity adjustments (does not affect profit)
                const note = String(inv.note || '');
                const mUsd = note.match(/فرق\s*الدولار\s*([-+]?\d[\d.,]*)/);
                const mSyp = note.match(/فرق\s*الليرة\s*([-+]?\d[\d.,]*)/);
                const diffUSD = mUsd ? parseTextNum(mUsd[1]) : 0;
                const diffSYP = mSyp ? parseTextNum(mSyp[1]) : 0;

                if (Math.abs(diffUSD) >= 0.01) {
                    const a = Math.abs(diffUSD);
                    if (diffUSD > 0) { dr('101', a); cr('309', a); }
                    else { dr('309', a); cr('101', a); }
                }

                if (Math.abs(diffSYP) >= 1) {
                    const aUSD = this._safeNum(Math.abs(diffSYP) / (rateAt || 1));
                    if (aUSD > 0) {
                        if (diffSYP > 0) { dr('102', aUSD); cr('309', aUSD); }
                        else { dr('309', aUSD); cr('102', aUSD); }
                    }
                }

                if (!lines.length) continue;
            }
            else {
                // Unknown type: skip
                continue;
            }

            // Balance safety (should be balanced by design)
            const sumDr = lines.reduce((s,l)=>s+this._safeNum(l.dr),0);
            const sumCr = lines.reduce((s,l)=>s+this._safeNum(l.cr),0);
            const diff = this._safeNum(sumDr - sumCr);
            if(Math.abs(diff) >= 0.01){
                // Use equity adjustments as a last-resort balancing line
                if(diff>0) cr('309', diff);
                else dr('309', Math.abs(diff));
            }

            entries.push({
                ts: inv._ts,
                dateStr: this._asDateStr(inv.date),
                ref,
                type,
                typeLabel: this._typeLabel(type),
                desc,
                lines
            });
        }
        return entries;
    },

    _flatJournalLines(entries){
        const flat=[];
        for(const e of entries){
            for(const ln of e.lines){
                flat.push({
                    dateStr:e.dateStr,
                    ref:e.ref,
                    type:e.type,
                    typeLabel:e.typeLabel,
                    desc:e.desc,
                    acc:ln.acc,
                    accName:this._accName(ln.acc),
                    dr:this._safeNum(ln.dr),
                    cr:this._safeNum(ln.cr)
                });
            }
        }
        return flat;
    },

    buildTrialBalance(entries){
        const map=new Map();
        for(const a of this.accounts){
            map.set(a.id,{id:a.id,name:a.name,dr:0,cr:0});
        }
        for(const e of entries){
            for(const ln of e.lines){
                if(!map.has(ln.acc)) map.set(ln.acc,{id:ln.acc,name:this._accName(ln.acc),dr:0,cr:0});
                const row=map.get(ln.acc);
                row.dr += this._safeNum(ln.dr);
                row.cr += this._safeNum(ln.cr);
            }
        }
        const rows = Array.from(map.values()).filter(r => (r.dr||r.cr));
        rows.sort((a,b)=>a.id.localeCompare(b.id));
        return rows;
    },

    buildLedger(entries, accId){
        const flat=this._flatJournalLines(entries).filter(x=>x.acc===accId);
        let bal=0;
        const q=(document.getElementById('glAccSearch')?.value||'').trim().toLowerCase();
        const out=[];
        for(const r of flat){
            const combined=(r.ref+' '+r.desc+' '+r.typeLabel).toLowerCase();
            if(q && !combined.includes(q)) continue;
            bal += (r.dr - r.cr);
            out.push({...r, bal});
        }
        return out;
    },

    _ensureAccountList(){
        const sel=document.getElementById('glAccount');
        if(!sel || sel.options.length) return;
        this.accounts
            .slice()
            .sort((a,b)=>a.id.localeCompare(b.id))
            .forEach(a=>{
                const opt=document.createElement('option');
                opt.value=a.id;
                opt.textContent = `${a.id} - ${a.name}`;
                sel.appendChild(opt);
            });
        sel.value = '101';
    },

    render(){
        if(this._rendering){
            if(!this._pendingRender){
                this._pendingRender = true;
                requestAnimationFrame(()=>{ this._pendingRender = false; this.render(); });
            }
            return;
        }
        this._rendering = true;
        try{
        const view=document.getElementById('view-gl');
        if(!view) return;

        this.updateTabsUI();

        // custom dates visibility (no recursion)
        {
            const p = document.getElementById('glPeriod');
            const box = document.getElementById('glCustomDates');
            if(p && box) box.style.display = (p.value==='custom') ? 'grid' : 'none';
        }

        this._ensureAccountList();

        const entries=this.buildJournal();
        const flat=this._flatJournalLines(entries);

        // KPI: journal totals
        const drSum = flat.reduce((s,r)=>s+this._safeNum(r.dr),0);
        const crSum = flat.reduce((s,r)=>s+this._safeNum(r.cr),0);
        const balanced = Math.abs((drSum-crSum)) < 0.01;

        const drEl=document.getElementById('glDrSum');
        const crEl=document.getElementById('glCrSum');
        const bEl=document.getElementById('glBalanced');
        if(drEl) drEl.textContent = App.fmtMoney(drSum,false) + ' $';
        if(crEl) crEl.textContent = App.fmtMoney(crSum,false) + ' $';
        if(bEl){
            bEl.textContent = balanced ? '✅ متوازن' : '⚠️ غير متوازن';
            bEl.style.background = balanced ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)';
            bEl.style.borderColor = balanced ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)';
            bEl.style.color = balanced ? '#86efac' : '#fecaca';
        }

        // Journal table
        const body=document.getElementById('glJournalBody');
        if(body){
            body.innerHTML = flat.map(r=>{
                const dr = r.dr ? App.fmtMoney(r.dr,false) : '-';
                const cr = r.cr ? App.fmtMoney(r.cr,false) : '-';
                return `<tr>
                    <td>${r.dateStr}</td>
                    <td>${r.ref}</td>
                    <td>${r.typeLabel}</td>
                    <td>${r.desc||''}</td>
                    <td>${r.accName}</td>
                    <td>${dr}</td>
                    <td>${cr}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="7" style="text-align:center; color:#aaa; padding:20px;">لا توجد قيود ضمن هذه الفترة</td></tr>`;
        }

        // Ledger panel
        const accId=document.getElementById('glAccount')?.value || '101';
        const ledRows=this.buildLedger(entries, accId);

        const ledBody=document.getElementById('glLedgerBody');
        if(ledBody){
            let sumDr=0,sumCr=0;
            ledBody.innerHTML = ledRows.map(r=>{
                sumDr += this._safeNum(r.dr); sumCr += this._safeNum(r.cr);
                const dr=r.dr?App.fmtMoney(r.dr,false):'-';
                const cr=r.cr?App.fmtMoney(r.cr,false):'-';
                const bal=App.fmtMoney(r.bal,false);
                return `<tr>
                    <td>${r.dateStr}</td>
                    <td>${r.ref}</td>
                    <td>${r.typeLabel}</td>
                    <td>${r.desc||''}</td>
                    <td>${dr}</td>
                    <td>${cr}</td>
                    <td style="font-weight:900;">${bal}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="7" style="text-align:center; color:#aaa; padding:20px;">لا توجد حركات لهذا الحساب ضمن الفترة</td></tr>`;

            const drA=document.getElementById('glAccDr');
            const crA=document.getElementById('glAccCr');
            const balA=document.getElementById('glAccBal');
            const bal = sumDr - sumCr;
            if(drA) drA.textContent = App.fmtMoney(sumDr,false) + ' $';
            if(crA) crA.textContent = App.fmtMoney(sumCr,false) + ' $';
            if(balA) balA.textContent = App.fmtMoney(bal,false) + ' $';
        }

        // Trial balance
        const tbRows=this.buildTrialBalance(entries);
        const tbBody=document.getElementById('glTrialBody');
        if(tbBody){
            const tDr = tbRows.reduce((s,r)=>s+this._safeNum(r.dr),0);
            const tCr = tbRows.reduce((s,r)=>s+this._safeNum(r.cr),0);
            const diff = tDr - tCr;

            const dEl=document.getElementById('glTbDr');
            const cEl=document.getElementById('glTbCr');
            const fEl=document.getElementById('glTbDiff');
            if(dEl) dEl.textContent = App.fmtMoney(tDr,false) + ' $';
            if(cEl) cEl.textContent = App.fmtMoney(tCr,false) + ' $';
            if(fEl) fEl.textContent = App.fmtMoney(diff,false) + ' $';

            tbBody.innerHTML = tbRows.map(r=>{
                const dr=r.dr?App.fmtMoney(r.dr,false):'-';
                const cr=r.cr?App.fmtMoney(r.cr,false):'-';
                const bal=App.fmtMoney(r.dr-r.cr,false);
                return `<tr>
                    <td>${r.id}</td>
                    <td>${r.name}</td>
                    <td>${dr}</td>
                    <td>${cr}</td>
                    <td style="font-weight:900;">${bal}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="5" style="text-align:center; color:#aaa; padding:20px;">لا توجد بيانات ضمن الفترة</td></tr>`;
        }
        } finally { this._rendering = false; }
    },

    exportJournalExcel(){
        try{
            if(typeof XLSX==='undefined') return showToast('⚠️ مكتبة Excel غير جاهزة');
            const entries=this.buildJournal();
            const flat=this._flatJournalLines(entries).map(r=>({
                "التاريخ": r.dateStr,
                "المرجع": r.ref,
                "النوع": r.typeLabel,
                "البيان": r.desc,
                "الحساب": r.accName,
                "مدين": r.dr,
                "دائن": r.cr
            }));
            const wb=XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flat), "قيود يومية");
            XLSX.writeFile(wb, `Journal_${new Date().toISOString().slice(0,10)}.xlsx`);
        }catch(e){ console.error(e); showToast('⚠️ فشل تصدير القيود'); }
    },

    exportTrialExcel(){
        try{
            if(typeof XLSX==='undefined') return showToast('⚠️ مكتبة Excel غير جاهزة');
            const tb=this.buildTrialBalance(this.buildJournal());
            const out=tb.map(r=>({
                "كود": r.id,
                "الحساب": r.name,
                "مدين": r.dr,
                "دائن": r.cr,
                "الرصيد": (r.dr-r.cr)
            }));
            const wb=XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), "ميزان مراجعة");
            XLSX.writeFile(wb, `TrialBalance_${new Date().toISOString().slice(0,10)}.xlsx`);
        }catch(e){ console.error(e); showToast('⚠️ فشل تصدير ميزان المراجعة'); }
    }
};

window.GL = GL;


/* === merged: help.glue.js === */
/*
  Ward POS - Help/FAQ glue
  الهدف: إصلاح فتح/إغلاق الأسئلة الشائعة بشكل طبيعي بدون الاعتماد على أي مكتبة.
*/
(function(){
  'use strict';

  const $ = (sel, root=document) => root.querySelector(sel);


  window.Help = window.Help || {};


  window.Help.open = function(){
    const dlg = document.getElementById('helpModal');
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      try { dlg.showModal(); } catch(e) { dlg.setAttribute('open',''); }
    } else {
      dlg.setAttribute('open','');
    }
  };


  window.Help.toggle = function(item){
    if (!item) return;
    const container = item.closest('.faq-container') || document;


    const isOpen = item.classList.contains('open');


    container.querySelectorAll('.faq-item.open').forEach(el => {
      if (el !== item) el.classList.remove('open');
    });


    item.classList.toggle('open', !isOpen);


    if (!isOpen) {

      setTimeout(() => {
        try { item.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch(e) {}
      }, 120);
    }
  };


  document.addEventListener('click', (ev) => {
    const dlg = ev.target;
    if (dlg && dlg.tagName === 'DIALOG' && dlg.hasAttribute('open')) {

      const rect = dlg.getBoundingClientRect();
      const inDialog = (ev.clientX >= rect.left && ev.clientX <= rect.right && ev.clientY >= rect.top && ev.clientY <= rect.bottom);
      if (!inDialog) {
        try { dlg.close(); } catch(e) { dlg.removeAttribute('open'); }
      }
    }
  });


  let touchMoved = false;
  document.addEventListener('touchmove', () => { touchMoved = true; }, {passive:true});
  document.addEventListener('touchend', () => { setTimeout(()=> touchMoved=false, 0); }, {passive:true});


  document.addEventListener('click', (ev) => {
    if (!touchMoved) return;
    const item = ev.target && ev.target.closest ? ev.target.closest('.faq-item') : null;
    if (item) {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }, true);

})();






/* =========================================================
   ✅ WardPOS Stability Patch (features guard)
   - First-run language chooser
   - AI assistant notifications + auto-hide bubble
   - Wipe all data without affecting activation
   - Help guide dialog self-healing
   ========================================================= */

(function(){
  const LS = window.localStorage;

  // ---------- 1) First-run language chooser ----------
  function ensureLangDialog(){
    if (LS.getItem('ward_lang')) return; // language already chosen
    if (document.getElementById('wardLangFirstRun')) return;

    const dlg = document.createElement('dialog');
    dlg.id = 'wardLangFirstRun';
    dlg.style.cssText = 'width:95%;max-width:520px;border-radius:20px;border:1px solid var(--gold);background:var(--bg);color:var(--text-main);padding:18px;';
    dlg.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="font-weight:800;font-size:1.15rem;text-align:center;flex:1;">Choose language / اختر اللغة 🌍</div>
        <button class="btn-text" style="font-size:1.1rem" onclick="document.getElementById('wardLangFirstRun').close()">✖</button>
      </div>
      <div style="color:#aaa;margin-top:10px;line-height:1.7;text-align:center">
        سيتم تطبيق اللغة على كامل التطبيق ويمكنك تغييرها لاحقاً من الإعدادات.<br>
        Language will apply to the whole app, and you can change it later in Settings.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px">
        <button class="btn-outline" style="padding:14px;font-weight:800" id="btnLangEN">English</button>
        <button class="btn-main" style="padding:14px;font-weight:800" id="btnLangAR">العربية</button>
      </div>
    `;
    document.body.appendChild(dlg);

    const setLang = (lang)=>{
      try{
        LS.setItem('ward_lang', lang);
        LS.setItem('ward_lang_set', '1');
        // sync settings select if exists
        const sel = document.getElementById('setLang');
        if (sel) sel.value = lang;
        if (window.I18N && typeof I18N.setLang === 'function') I18N.setLang(lang);
        dlg.close();
        showToast(lang==='en' ? '✅ Language set to English' : '✅ تم اختيار العربية');
        setTimeout(()=>location.reload(), 350);
      }catch(e){ console.error(e); }
    };
    dlg.querySelector('#btnLangEN').onclick = ()=>setLang('en');
    dlg.querySelector('#btnLangAR').onclick = ()=>setLang('ar');

    try{ dlg.showModal(); }catch(e){ dlg.setAttribute('open',''); }
  }

  // run after DOM and app init
  window.addEventListener('load', ()=>{
    // give the app a tiny moment to build UI first
    setTimeout(ensureLangDialog, 200);
  }, {once:true});

  // ---------- 2) Help guide dialog self-healing ----------
  if (window.HelpText && typeof HelpText.open === 'function') {
    const _open = HelpText.open.bind(HelpText);
    HelpText.open = function(){
      // If dialog missing (edge cases), inject it.
      if (!document.getElementById('helpTextDialog')) {
        const dlg = document.createElement('dialog');
        dlg.id = 'helpTextDialog';
        dlg.style.cssText = 'width:95%;max-width:560px;height:85vh;border-radius:20px;border:1px solid var(--gold);background: var(--bg);padding:0;';
        dlg.innerHTML = `
          <div style="display:flex;flex-direction:column;height:100%">
            <div style="padding:12px 14px;border-bottom:1px solid #333;display:flex;align-items:center;gap:10px;justify-content:space-between;background:var(--nav-bg)">
              <h3 id="helpTextTitle" style="color:var(--gold);margin:0;font-size:1.15rem">📘 الدليل الشامل</h3>
              <button class="btn-text" style="color:#aaa" onclick="document.getElementById('helpTextDialog').close()">✖</button>
            </div>
            <div style="padding:12px;border-bottom:1px dashed #333;display:flex;gap:10px;align-items:center;">
              <input id="helpTextSearch" placeholder="بحث..." style="flex:1;padding:10px;border-radius:10px;border:1px solid #444;background:var(--surface);color:#fff" />
              <small id="helpTextInfo" style="color:#aaa"></small>
            </div>
            <div id="helpTextBody" style="flex:1;overflow:auto;padding:12px;line-height:1.85"></div>
            <button class="btn-text" style="width:100%;padding:12px" onclick="document.getElementById('helpTextDialog').close()">إغلاق النافذة</button>
          </div>
        `;
        document.body.appendChild(dlg);
      }
      try{ return _open(); }catch(e){ console.error(e); showToast('⚠️ تعذر فتح الدليل'); }
    };
  }

  // ---------- 3) Wipe data without affecting activation ----------
  if (window.Data && typeof Data === 'object') {
    Data.wipeAllKeepActivation = async function(){
      const ok = confirm('⚠️ سيتم حذف جميع بيانات التطبيق (فواتير/مخزون/زبائن/موردين/سيولة/محافظ)\n\n✅ لن يتم حذف التفعيل أو اللغة أو الإعدادات الحساسة.\n\nهل تريد المتابعة؟');
      if (!ok) return;

      try{
        // Close open DB
        try{ if (window.WardDB?.db) WardDB.db.close(); }catch(e){}

        // Delete IndexedDB database
        await new Promise((res)=>{
          const req = indexedDB.deleteDatabase(window.WardDB?.dbName || 'Ward_Accountant_DB_V1');
          req.onsuccess = ()=>res(true);
          req.onerror = ()=>res(true);
          req.onblocked = ()=>res(true);
        });

        // Clear legacy localStorage DB if exists
        try{
          if (typeof DB_NAME !== 'undefined') localStorage.removeItem(DB_NAME);
        }catch(e){}

        showToast('✅ تم محو البيانات بنجاح');
        setTimeout(()=>location.reload(), 500);
      } catch(e){
        console.error(e);
        alert('حدث خطأ أثناء محو البيانات.\nرجاء أعد المحاولة.');
      }
    };
  }

  // ---------- 4) AI Assistant: toasts + bubble auto-hide ----------
  const AI = window.AI_Agent || (window.AI_Agent = {});
  const state = AI.__state || (AI.__state = { notes: [], unread: 0, lastMsgAt: 0 });

  function setBubble(text){
    const b = document.getElementById('ai-bubble');
    if(!b) return;
    b.textContent = text;
    b.style.opacity = '1';
    b.style.transform = 'translateY(0)';
    state.lastMsgAt = Date.now();
    clearTimeout(AI.__hideT);
    AI.__hideT = setTimeout(()=>{
      // auto-hide
      if(Date.now() - state.lastMsgAt >= 3500){
        b.style.opacity = '0';
        b.style.transform = 'translateY(8px)';
      }
    }, 3800);
  }

  AI.pushNote = function(msg, kind='info'){
    try{
      const t = String(msg || '').trim();
      if(!t) return;
      state.notes.unshift({ t, kind, ts: Date.now() });
      state.unread++;
      setBubble(t);
      if (typeof showToast === 'function') showToast('🤖 ' + t);
    }catch(e){ console.error(e); }
  };




  AI.open = function(){
    try{
      if (typeof App !== 'undefined' && App && typeof App.go === 'function') {
        App.go('reports');

        setTimeout(()=>{
          try{ if (window.Reports && typeof Reports.render === 'function') Reports.render(); }catch(e){}

          try{
            const target = document.getElementById('shop-score') || document.getElementById('view-reports');
            if (target && target.scrollIntoView) target.scrollIntoView({behavior:'smooth', block:'start'});
          }catch(e){}
        }, 60);
        return;
      }
    }catch(e){ console.error(e); }

    // fallback: open a small dialog with recent notes
    return AI.openNotes();
  };


  AI.openNotes = function(){
    let dlg = document.getElementById('aiNotesDialog');
    if(!dlg){
      dlg = document.createElement('dialog');
      dlg.id = 'aiNotesDialog';
      dlg.style.cssText = 'width:95%;max-width:520px;border-radius:18px;border:1px solid var(--gold);background:var(--bg);color:var(--text-main);padding:0;';
      dlg.innerHTML = `
        <div style="padding:14px 16px;border-bottom:1px solid #333;display:flex;align-items:center;justify-content:space-between;background:var(--nav-bg)">
          <div style="font-weight:900;color:var(--gold)">🤖 مستشارك</div>
          <button class="btn-text" onclick="document.getElementById('aiNotesDialog').close()">✖</button>
        </div>
        <div id="aiNotesBody" style="padding:14px;max-height:70vh;overflow:auto;line-height:1.8"></div>
        <div style="display:flex;gap:10px;padding:12px 14px;border-top:1px dashed #333;">
          <button class="btn-outline" style="flex:1" id="aiClearBtn">مسح</button>
          <button class="btn-main" style="flex:1" onclick="document.getElementById('aiNotesDialog').close()">إغلاق</button>
        </div>
      `;
      document.body.appendChild(dlg);
      dlg.querySelector('#aiClearBtn').onclick = ()=>{
        state.notes = []; state.unread = 0;
        render();
        showToast('✅ تم مسح ملاحظات المستشار');
      };
    }

    function render(){
      const body = dlg.querySelector('#aiNotesBody');
      const lang = (localStorage.getItem('ward_lang') || 'ar');
      if(!state.notes.length){
        body.innerHTML = `<div style="color:#aaa;text-align:center;padding:20px">${lang==='en'?'No notes yet.':'لا توجد ملاحظات بعد.'}</div>`;
      } else {
        body.innerHTML = state.notes.slice(0,50).map(n=>{
          const d = new Date(n.ts);
          const hh = String(d.getHours()).padStart(2,'0');
          const mm = String(d.getMinutes()).padStart(2,'0');
          return `<div style="padding:10px 12px;border:1px solid #333;border-radius:12px;background:var(--surface);margin-bottom:10px">
                    <div style="color:#aaa;font-size:.85rem">${hh}:${mm}</div>
                    <div style="font-weight:700">${n.t.replace(/</g,'&lt;')}</div>
                  </div>`;
        }).join('');
      }
      state.unread = 0;
    }

    render();
    try{ dlg.showModal(); }catch(e){ dlg.setAttribute('open',''); }
  };

  AI.start = function(){
    // ensure bubble starts hidden after first message
    setTimeout(()=>{
      const b = document.getElementById('ai-bubble');
      if(b){ b.style.opacity = '0'; b.style.transform = 'translateY(8px)'; }
    }, 2500);
  };

  // ---------- 5) Sensitivity rules (expense/cash drop) ----------
  // Hook: whenever we save money movement, we evaluate today's cashflow.
  function todayKey(){
    const d = new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }

  function evaluateCashAdvisor(){
    try{
      if (!window.Data?.state?.invoices || !window.Data?.state?.money) return;
      const cfg = Data.state.config || {};
      if (cfg.aiEnabled === false) return;

      const invs = Array.isArray(Data.state.invoices) ? Data.state.invoices : [];
      const logs = Array.isArray(Data.state.money.logs) ? Data.state.money.logs : []; // if exists in some builds

      // compute today's sales cash (approx) and today's expenses (from movements)
      const tk = todayKey();
      let salesUSD = 0;
      invs.forEach(inv=>{
        if(!inv || inv.type!=='sell') return;
        const dateStr = (inv.date||'').slice(0,10);
        if(dateStr!==tk) return;
        // only cash-like payments
        const paid = parseSafeNumber(inv.paid);
        if(Number.isFinite(paid)) salesUSD += paid;
      });

      // expenses: look into money movements list if available
      let expUSD = 0;
      (Array.isArray(Data.state.money.movements)?Data.state.money.movements:[]).forEach(m=>{
        const dateStr = (m.date||'').slice(0,10);
        if(dateStr!==tk) return;
        if(m.type==='expense'){
          const amt = parseSafeNumber(m.amountUSD);
          if(Number.isFinite(amt)) expUSD += amt;
        }
      });

      // Trigger if expenses are high relative to sales
      if (salesUSD > 0 && expUSD >= salesUSD * 0.6) {
        AI.pushNote('انتبه! مصروف اليوم صار كبير مقارنة بالمبيعات.');
      }

      // Trigger if cashUSD drops too low
      const cash = parseSafeNumber(Data.state.money.cashUSD);
      if (Number.isFinite(cash) && cash <= 0.5 && (salesUSD+expUSD)>0) {
        AI.pushNote('ملاحظة: رصيد صندوق الدولار منخفض جداً.');
      }

    }catch(e){ /* silent */ }
  }

  // Patch Data.save to evaluate after save
  if (window.Data && typeof Data.save === 'function' && !Data.__aiPatched){
    Data.__aiPatched = true;
    const _save = Data.save.bind(Data);
    Data.save = async function(){
      const r = await _save();
      try{ evaluateCashAdvisor(); }catch(e){}
      return r;
    };
  }

})();


(function(){
  const LS = window.localStorage;

  // =============== 1) Language chooser (first run) ===============
  function ensureLangChoice(){
    try{
      const key = 'ward_lang';
      const chosen = (LS.getItem(key)||'').trim();
      const already = LS.getItem('ward_lang_chosen')==='1';
      if(already && chosen) return;
      if(chosen) { LS.setItem('ward_lang_chosen','1'); return; }

      // build modal once
      if(document.getElementById('langFirstDialog')) return;
      const dlg = document.createElement('dialog');
      dlg.id = 'langFirstDialog';
      dlg.style.cssText = 'width:92%;max-width:520px;border-radius:18px;border:1px solid var(--gold);background:var(--bg);color:var(--text-main);padding:18px;';
      dlg.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="font-weight:900;color:var(--gold);font-size:1.1rem">Choose language / اختر اللغة 🌍</div>
          <button class="btn-text" style="font-size:1.3rem" onclick="this.closest('dialog').close()">✖</button>
        </div>
        <div style="margin-top:10px;color:#aaa;line-height:1.6">
          سيتم تطبيق اللغة على كامل التطبيق ويمكنك تغييرها لاحقاً من الإعدادات.<br>
          Language will apply to the whole app, and you can change it later in Settings.
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
          <button class="btn-outline" style="padding:14px;font-weight:900" id="btnLangEn">English</button>
          <button class="btn-main" style="padding:14px;font-weight:900" id="btnLangAr">العربية</button>
        </div>
      `;
      document.body.appendChild(dlg);

      const apply = (lang)=>{
        try{
          LS.setItem(key, lang);
          LS.setItem('ward_lang_chosen','1');
          // if I18N exists, apply instantly without reload
          if(window.I18N && typeof I18N.set==='function'){
            I18N.set(lang);
          }
        }catch(e){}
        try{ dlg.close(); }catch(e){}
        // soft refresh UI
        setTimeout(()=>{ try{ location.reload(); }catch(e){} }, 150);
      };

      dlg.querySelector('#btnLangEn').onclick = ()=>apply('en');
      dlg.querySelector('#btnLangAr').onclick = ()=>apply('ar');

      // show after DOM is ready
      if(typeof dlg.showModal==='function') dlg.showModal(); else dlg.setAttribute('open','');
    }catch(e){ console.warn('Lang chooser failed', e); }
  }

  // call after app boot (a bit later so it doesn't block DB init)
  window.addEventListener('load', ()=> setTimeout(ensureLangChoice, 350));

  // =============== 2) Wipe data (keep activation) ===============
  window.Data = window.Data || {};
  if(typeof Data.wipeAllKeepActivation !== 'function'){
    Data.wipeAllKeepActivation = async function(){
      const msg = (window.I18N && I18N.t) ? I18N.t('هل أنت متأكد؟ سيتم حذف جميع بيانات المحل (مواد/فواتير/ديون/سجلات) مع الحفاظ على التفعيل واللغة.') :
        'تأكيد؟ سيتم حذف جميع بيانات المحل مع الحفاظ على التفعيل واللغة.';
      if(!confirm(msg)) return;
      try{
        // close dialogs to avoid weird state
        document.querySelectorAll('dialog[open]').forEach(d=>{ try{d.close();}catch(e){} });
      }catch(e){}
      try{
        // delete IndexedDB main DB
        if(window.WardDB && WardDB.dbName){
          await new Promise((res)=>{
            try{
              const req = indexedDB.deleteDatabase(WardDB.dbName);
              req.onsuccess = ()=>res(true);
              req.onerror = ()=>res(false);
              req.onblocked = ()=>res(false);
            }catch(e){ res(false); }
          });
        }
      }catch(e){ console.warn('DB delete failed', e); }
      try{
        // remove legacy localStorage db if exists
        if(typeof window.DB_NAME === 'string') localStorage.removeItem(window.DB_NAME);
        // keep activation/license keys intentionally
        // remove only volatile caches
        ['ward_last_backup','ward_last_backup_ms','ward_autosave'].forEach(k=>{ try{localStorage.removeItem(k);}catch(e){} });
      }catch(e){}
      try{ showToast && showToast('✅ تم حذف البيانات بنجاح'); }catch(e){}
      setTimeout(()=>{ try{ location.reload(); }catch(e){} }, 300);
    };
  }

  // =============== 3) Help guide self-healing ===============
  window.HelpText = window.HelpText || {};
  const _open = HelpText.open;
  HelpText.open = function(q){
    // if dialog missing, inject it (prevents "Help dialog missing")
    try{
      if(!document.getElementById('helpTextDialog')){
        const dlg = document.createElement('dialog');
        dlg.id='helpTextDialog';
        dlg.style.cssText='width:95%;max-width:560px;height:85vh;border-radius:20px;border:1px solid var(--gold);background:var(--bg);padding:0;';
        dlg.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 12px;border-bottom:1px solid #333;background:var(--nav-bg)">
            <h3 id="helpTextTitle" style="color:var(--gold);margin:0;font-size:1.15rem">📘 الدليل الشامل</h3>
            <button class="btn-text" style="font-size:1.2rem" onclick="document.getElementById('helpTextDialog').close()">✖</button>
          </div>
          <div style="padding:12px">
            <input id="helpTextSearch" placeholder="بحث" style="width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:var(--surface);color:#fff;" />
            <div id="helpTextInfo" style="margin-top:8px;color:#aaa;font-size:0.9rem"></div>
            <div id="helpTextBody" style="margin-top:12px;overflow:auto;max-height:62vh;line-height:1.7"></div>
          </div>
          <div style="padding:12px;border-top:1px solid #333">
            <button class="btn-text" style="width:100%" onclick="document.getElementById('helpTextDialog').close()">إغلاق</button>
          </div>
        `;
        document.body.appendChild(dlg);
      }
    }catch(e){}
    try{ return _open ? _open.call(HelpText, q) : null; }catch(e){
      try{ (showToast||alert)('⚠️ حصل خطأ بفتح الدليل'); }catch(_){}
    }
  };

  // =============== 4) AI Agent (floating assistant + toast notes) ===============
  const agent = window.AI_Agent || (window.AI_Agent = {});
  const state = {
    ready:true,
    queue:[],
    lastMsgAt:0,
    aiMode:'on'
  };

  function getAiMode(){
    try{
      // try settings select if exists
      const sel = document.getElementById('setAiMode');
      if(sel && sel.value) return sel.value;
      const cfg = (window.Data && Data.state && Data.state.config) ? Data.state.config : null;
      if(cfg && cfg.aiEnabled===false) return 'off';
    }catch(e){}
    return 'on';
  }

  function bubble(msg){
    const b = document.getElementById('ai-bubble');
    if(!b) return;
    b.textContent = msg;
    b.style.opacity = '1';
    b.style.transform = 'translateY(0)';
    clearTimeout(b._t);
    b._t = setTimeout(()=>{
      b.style.opacity = '0';
      b.style.transform = 'translateY(8px)';
    }, 4200);
  }

  function toast(msg){
    try{ if(typeof showToast==='function') showToast(msg); else alert(msg); }catch(e){}
  }

  agent.init = agent.init || function(){
    try{ state.aiMode = getAiMode(); }catch(e){}
  };

  agent.start = agent.start || function(){
    agent.init();
    bubble((window.I18N && I18N.t) ? I18N.t('أنا جاهز للمساعدة!') : 'أنا جاهز للمساعدة!');
  };

  agent.open = agent.open || function(){
    // open reports tab but keep toast behavior
    try{ bubble((I18N&&I18N.t)?I18N.t('مرحباً! قل لي ما تريد تحليله 👇'):'مرحباً!'); }catch(e){}
    try{ if(window.App && typeof App.go==='function') App.go('reports', null); }catch(e){}
    // also show latest queued insight if any
    if(state.queue.length){
      const m = state.queue[state.queue.length-1];
      toast('🤖 ' + m);
    }
  };

  agent.notify = agent.notify || function(message, opts){
    if(getAiMode()==='off') return;
    const now = Date.now();
    if(!message) return;
    state.queue.push(message);
    // rate limit to avoid spam
    if(now - state.lastMsgAt < 1200) return;
    state.lastMsgAt = now;
    bubble(message);
    // toast from floating button context
    toast('🤖 ' + message);
  };

  // smart finance hints: trigger on key actions
  agent.onCashEvent = agent.onCashEvent || function(evt){
    if(getAiMode()==='off') return;
    try{
      // evt: {type:'EXP'|'INC'|'ADJ'|'DEP', amountUSD, amountLocal, note}
      const t = (evt && evt.type) ? evt.type : '';
      // compute quick day stats from logs if available
      const invs = (window.Data && Array.isArray(Data.state?.invoices)) ? Data.state.invoices : [];
      const today = new Date().toISOString().slice(0,10);
      let sales = 0, exp = 0;
      invs.forEach(i=>{
        const d = (i.date||i.time||'').toString().slice(0,10);
        if(d===today){
          const tot = Number(i.total)||0;
          if(i.type==='sale') sales += tot;
          if(i.type==='purchase') exp += 0; // ignore purchases here
        }
      });
      // For expenses (cash movements), compare with cash balance
      const money = window.Data?.state?.money || {};
      const cashUSD = Number(money.cashUSD)||0;
      const cashLocal = Number(money.cashLocal)||0;

      if(t==='EXP'){
        const a = Number(evt.amountUSD||0);
        const al = Number(evt.amountLocal||0);
        // big expense relative to available cash
        const ratio = (a>0 && cashUSD>0) ? (a/cashUSD) : 0;
        const ratioL = (al>0 && cashLocal>0) ? (al/cashLocal) : 0;
        if(ratio>=0.5 || ratioL>=0.5){
          agent.notify((I18N&&I18N.t)?I18N.t('⚠️ مصروف كبير! راجع السبب حتى ما يضغط على السيولة.'):'⚠️ مصروف كبير! راجع السبب.');
        }
      }

      if(t==='ADJ'){
        agent.notify((I18N&&I18N.t)?I18N.t('✅ تم ضبط الرصيد. الأفضل تكتب سبب الضبط ليكون الحساب دقيق.'):'✅ Cash adjusted. Add a reason for accuracy.');
      }

      if(t==='DEP'){
        agent.notify((I18N&&I18N.t)?I18N.t('🏦 تم ترحيل إيراد اليوم. ممتاز لإغلاق الحساب بشكل احترافي.'):'🏦 Deposit recorded. Great daily reconciliation.');
      }

    }catch(e){}
  };

  // hook into existing logger if present
  // we patch Money.logMovement / Money.addExpense / Money.addIncome when available
  function hook(){
    try{
      const Money = window.Money;
      if(!Money || Money._aiHooked) return;
      const wrap = (fnName, type)=>{
        const orig = Money[fnName];
        if(typeof orig !== 'function') return;
        Money[fnName] = function(){
          const res = orig.apply(this, arguments);
          try{
            const args = arguments[0] || {};
            agent.onCashEvent({
              type,
              amountUSD: args.usd || args.amountUSD || args.amount || 0,
              amountLocal: args.local || args.amountLocal || 0,
              note: args.note || args.desc || ''
            });
          }catch(e){}
          return res;
        };
      };

      wrap('addExpense','EXP');
      wrap('addIncome','INC');
      wrap('adjustStartCash','ADJ');
      wrap('makeDeposit','DEP');

      Money._aiHooked = true;
    }catch(e){}
  }

  // try hook multiple times during boot
  let tries = 0;
  const t = setInterval(()=>{
    hook();
    tries++;
    if(tries>20) clearInterval(t);
  }, 250);

})();
