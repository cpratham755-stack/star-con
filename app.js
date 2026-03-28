/* ============================================================
   APP.JS — Main POS Application Logic
   Star Confectionery POS 2026
   ============================================================ */

/* ===================== STATE ===================== */
const STATE = {
    cart: {},           // { [product_id]: { product, qty } }
    products: [],       // loaded from DB
    total: 0,
    discountedTotal: 0,
    royalDiscount: false,
    currentCategory: 'All',
    currentSearch: '',
    agMode: false,
    pinUnlocked: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    currentSaleMethod: null,
};
const CATEGORIES = ['All', 'Snacks', 'Sweets', 'Drinks', 'Bakery', 'IceCream', 'Misc'];
const PIN = '1234'; // default PIN — in prod, store hashed in IndexedDB
let pinBuffer = '';

/* ===================== VFX UTILS ===================== */
function ripple(el, e) {
    if (STATE.reducedMotion) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX || r.left + r.width / 2) - r.left;
    const y = (e.clientY || r.top + r.height / 2) - r.top;
    const rip = document.createElement('div');
    rip.className = 'ripple';
    const size = Math.max(r.width, r.height);
    Object.assign(rip.style, { width: size + 'px', height: size + 'px', left: x + 'px', top: y + 'px', marginLeft: (-size / 2) + 'px', marginTop: (-size / 2) + 'px' });
    el.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
}
document.addEventListener('pointerdown', e => {
    const el = e.target.closest('button,.pcard,.orb-card,.qty-btn,.cat-tab,.hdr-btn,.pin-key');
    if (el) ripple(el, e);
});

let toastTimer = null;
function toast(msg, duration = 2500) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), duration);
}

function showSuccess() {
    const f = document.getElementById('success-flash');
    f.classList.remove('active');
    void f.offsetWidth;
    f.classList.add('active');
}

/* ===================== SPARKLES ===================== */
let sparkleRAF = null, sparkleParticles = [];
function startSparkles() {
    if (STATE.reducedMotion) return;
    const cvs = document.getElementById('sparkle-cvs');
    const ctx = cvs.getContext('2d');
    const footer = document.getElementById('cart-footer');
    const r = footer.getBoundingClientRect();
    cvs.width = r.width; cvs.height = r.height;
    cvs.style.display = 'block';
    if (!sparkleParticles.length) sparkleParticles = Array.from({ length: 28 }, () => newSP(cvs));
    if (!sparkleRAF) runSP(cvs, ctx);
}
function stopSparkles() {
    const cvs = document.getElementById('sparkle-cvs');
    cvs.style.display = 'none';
    if (sparkleRAF) { cancelAnimationFrame(sparkleRAF); sparkleRAF = null; }
    sparkleParticles = [];
}
function newSP(cvs) {
    return { x: Math.random() * cvs.width, y: cvs.height + Math.random() * 20, r: Math.random() * 3 + 1, a: Math.random(), da: (Math.random() * .04 + .01) * (Math.random() < .5 ? 1 : -1), vy: -(Math.random() * .6 + .2), col: Math.random() < .5 ? '#f5c518' : '#ffffff' };
}
function runSP(cvs, ctx) {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    sparkleParticles.forEach(s => {
        s.y += s.vy; s.a += s.da;
        if (s.a <= 0 || s.a >= 1) s.da *= -1;
        if (s.y < -10) Object.assign(s, newSP(cvs));
        ctx.globalAlpha = Math.max(0, Math.min(1, s.a));
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.col; ctx.fill();
    });
    ctx.globalAlpha = 1;
    sparkleRAF = requestAnimationFrame(() => runSP(cvs, ctx));
}

/* ===================== PRODUCT PARTICLES ===================== */
function spawnProductParticles(e, card) {
    if (STATE.reducedMotion) return;
    const rect = card.getBoundingClientRect();
    const cartHead = document.getElementById('cart-head').getBoundingClientRect();
    
    // Target position (cart header)
    const tx = cartHead.left + cartHead.width / 2;
    const ty = cartHead.top + cartHead.height / 2;

    const numParticles = 35;
    
    for (let i = 0; i < numParticles; i++) {
        const p = document.createElement('div');
        p.className = 'prod-particle';
        
        // Random start position near center of the card
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const sx = cx + (Math.random() - 0.5) * (rect.width * 0.4);
        const sy = cy + (Math.random() - 0.5) * (rect.height * 0.4);
        
        p.style.left = sx + 'px';
        p.style.top = sy + 'px';
        
        // Premium particle colors (violet, cyan, emerald, gold, platinum)
        const colors = ['#8b5cf6', '#22d3ee', '#10b981', '#f5c518', '#ef4444', '#ffffff'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        p.style.background = col;
        p.style.boxShadow = `0 0 15px ${col}, 0 0 5px ${col}`;
        p.style.width = p.style.height = (Math.random() * 6 + 4) + 'px';
        
        document.body.appendChild(p);
        
        // 1. Explode outward (Marvel style dissolve)
        const angle = Math.random() * Math.PI * 2;
        const dist = 50 + Math.random() * 80;
        const midX = sx + Math.cos(angle) * dist;
        const midY = sy + Math.sin(angle) * dist;
        
        // 2. Fly to cart
        p.animate([
            { transform: `translate(0, 0) scale(1)`, opacity: 1 },
            { transform: `translate(${midX - sx}px, ${midY - sy}px) scale(1.8)`, opacity: 0.9, offset: 0.3 },
            { transform: `translate(${midX - sx}px, ${midY - sy}px) scale(1.5)`, opacity: 0.8, offset: 0.5 },
            { transform: `translate(${tx - sx}px, ${ty - sy}px) scale(0)`, opacity: 0 }
        ], {
            duration: 700 + Math.random() * 500,
            easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
            fill: 'forwards'
        }).onfinish = () => p.remove();
    }
}

/* ===================== PRODUCTS ===================== */
async function loadProducts() {
    STATE.products = await getAllProducts(STATE.currentSearch, STATE.currentCategory);
    renderGrid();
}
function renderGrid() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    const prods = STATE.products;
    if (!prods.length) { grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;opacity:.35;font-size:16pt;">No items found</div>'; return; }

    prods.forEach(p => {
        const card = document.createElement('button');
        card.className = 'pcard';
        card.setAttribute('data-id', p.id);
        card.onclick = (e) => { 
            Audio.addItem(); 
            spawnProductParticles(e, card);
            addToCart(p); 
        };

        const low = p.stock <= (p.reorder || 5);
        let html = '';

        if (p.bogo) {
            html += `<div class="bogo-shell"><div class="bogo-shader"></div><div class="bogo-inner"></div></div>
               <div class="pcard-offer">B1G1 FREE</div>`;
        }
        const gFrom = p.bogo ? '#7c3aedcc' : '#1d4ed844';
        const gTo = p.bogo ? '#9333ea66' : '#080810';
        html += `
      <div class="pcard-glow" style="background:radial-gradient(circle at 50% 20%,${gFrom} 0%,${gTo} 75%)"></div>
      <div class="pcard-stock ${low ? 'low' : ''}">${p.stock > 0 ? (low ? '⚠ ' + p.stock : p.stock) : '❌ OUT'}</div>
      <div class="pcard-emoji">${p.emoji || '🍬'}</div>
      <div class="te" style="position:relative;z-index:2;">${p.name_en}</div>
      <div class="th" style="position:relative;z-index:2;">${p.name_hi}</div>
      <div class="pcard-price">₹${p.price}</div>
    `;
        card.innerHTML = html;
        card.style.pointerEvents = p.stock <= 0 ? 'none' : 'auto';
        if (p.stock <= 0) card.style.opacity = '0.4';
        grid.appendChild(card);
    });
}

/* ===================== CART ===================== */
function addToCart(product) {
    const id = product.id;
    if (!STATE.cart[id]) {
        STATE.cart[id] = { product, qty: 0 };
    }
    STATE.cart[id].qty++;
    // Decrement stock in DB async (non-blocking)
    decrementStock(id, 1);
    // Update local product stock for UI
    const p = STATE.products.find(x => x.id === id);
    if (p) p.stock--;
    renderGrid();
    renderCart();
    toast(`✅ ${product.name_en} added — Stock: ${Math.max(0, (p?.stock ?? 0))}`);
}

function removeFromCart(id) {
    if (!STATE.cart[id]) return;
    Audio.click();
    STATE.cart[id].qty--;
    const p = STATE.products.find(x => x.id === id);
    if (p) p.stock++;
    if (STATE.cart[id].qty <= 0) delete STATE.cart[id];
    renderGrid();
    renderCart();
}

function clearCart() {
    Audio.heavy();
    // Restore stock
    Object.values(STATE.cart).forEach(e => {
        const p = STATE.products.find(x => x.id === e.product.id);
        if (p) p.stock += e.qty;
    });
    STATE.cart = {};
    renderGrid();
    renderCart();
}

function holdCart() {
    Audio.click();
    toast('🛑 Bill held for later');
}

function calcTotals() {
    let sub = 0;
    const entries = Object.values(STATE.cart);
    entries.forEach(e => {
        const p = e.product;
        // B1G1: for every 2 items you pay for 1
        const paidQty = p.bogo ? Math.ceil(e.qty / 2) : e.qty;
        sub += p.price * paidQty;
    });
    const royal = sub >= 500;
    const disc = royal ? Math.round(sub * 0.10) : 0;
    STATE.total = sub;
    STATE.discountedTotal = sub - disc;
    STATE.royalDiscount = royal;
    return { sub, disc, final: STATE.discountedTotal, royal };
}

function renderCart() {
    const container = document.getElementById('cart-items');
    container.innerHTML = '';

    const entries = Object.values(STATE.cart);

    if (!entries.length) {
        container.appendChild(createEmptyCart());
        updateTotalUI(0, 0, false);
        return;
    }

    const { sub, disc, final, royal } = calcTotals();

    entries.forEach(({ product: p, qty }) => {
        const paidQty = p.bogo ? Math.ceil(qty / 2) : qty;
        const freeQty = qty - paidQty;
        const lineBase = p.price * paidQty;
        const lineDisc = royal ? Math.round(lineBase * 0.10) : 0;
        const lineTotal = lineBase - lineDisc;
        const item = document.createElement('div');
        item.className = 'citem';
        item.innerHTML = `
      <div class="citem-name">
        <div class="citem-en">${p.name_en}${freeQty > 0 ? ` <span style="color:var(--violet);font-size:9pt;">+${freeQty} FREE 🎁</span>` : ''}</div>
        <div class="citem-hi">${p.name_hi}</div>
        ${lineDisc ? `<div class="citem-disc">−₹${lineDisc} (Royal 10%)</div>` : ''}
        ${freeQty ? `<div class="citem-disc" style="color:var(--violet);">B1G1 saves ₹${p.price * freeQty}</div>` : ''}
      </div>
      <div class="citem-amt">₹${lineTotal}</div>
      <div class="qty-ctrl">
        <button class="qty-btn qb-plus" onclick="Audio.addItem();addByProductId(${p.id})">+</button>
        <span class="qty-num">${qty}</span>
        <button class="qty-btn qb-minus" onclick="removeFromCart(${p.id})">−</button>
      </div>
    `;
        container.appendChild(item);
    });

    updateTotalUI(final, disc, royal);
}

function addByProductId(id) {
    const p = STATE.products.find(x => x.id === id);
    if (p && p.stock > 0) addToCart(p);
}

function createEmptyCart() {
    const el = document.createElement('div');
    el.id = 'cart-empty';
    el.className = 'cart-empty';
    el.innerHTML = `<div class="emoji">🛒</div>
    <div style="font-family:var(--font-en);font-weight:800;font-size:14pt;">CART IS EMPTY</div>
    <div style="font-family:var(--font-hi);font-weight:700;font-size:13pt;color:var(--gold);">कार्ट खाली है</div>`;
    Object.assign(el.style, { padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: '.25' });
    return el;
}

let royalPlayed = false;
function updateTotalUI(final, disc, royal) {
    const el = document.getElementById('total-amt');
    el.textContent = `₹${final}`;
    el.classList.toggle('total-royal', royal);

    const discEl = document.getElementById('total-disc');
    const seal = document.getElementById('royal-seal');
    if (royal) {
        discEl.textContent = `Royal 10% Off — You save ₹${disc}`;
        discEl.style.display = 'block';
        seal.classList.add('show');
        if (!royalPlayed) { Audio.royalDiscount(); royalPlayed = true; }
        startSparkles();
    } else {
        discEl.style.display = 'none';
        seal.classList.remove('show');
        royalPlayed = false;
        stopSparkles();
    }
}

/* ===================== PAYMENT ===================== */
function openPaymentUPI() {
    if (!Object.keys(STATE.cart).length) { Audio.error(); toast('🛒 Add items first!'); return; }
    Audio.scan();
    STATE.currentSaleMethod = 'UPI';
    const { final } = calcTotals();
    document.getElementById('pay-total-disp').textContent = `₹${final}`;

    // Always regenerate QR with fresh amount
    const qrEl = document.getElementById('qr-canvas');
    qrEl.innerHTML = '';

    const upiUrl = `upi://pay?pa=prathammc859%40okaxis&pn=Star%20Confectionery&am=${final}&cu=INR&tn=StarPOS`;

    if (window.QRCode) {
        try {
            new QRCode(qrEl, {
                text: upiUrl,
                width: 196,
                height: 196,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.H
            });
        } catch (err) {
            qrEl.innerHTML = `<div style="color:#ef4444;font-size:10pt;padding:10px;text-align:center;">QR generation failed.<br>Use UPI ID below.</div>`;
        }
    } else {
        qrEl.innerHTML = `<div style="color:#22d3ee;font-size:9pt;padding:10px;text-align:center;">prathammc859@okaxis<br>₹${final}</div>`;
    }

    const deepLink = `upi://pay?pa=prathammc859@okaxis&pn=Star+Confectionery&am=${final}&cu=INR`;
    document.getElementById('pay-upi-id').innerHTML =
        `prathammc859@okaxis &nbsp;|&nbsp; ` +
        `<a href="${deepLink}" style="color:var(--cyan);text-decoration:none;" target="_blank">Open App ↗</a>`;

    openModal('payment-modal');
}

function openPaymentCash() {
    if (!Object.keys(STATE.cart).length) { Audio.error(); toast('Cart is empty!'); return; }
    Audio.click();
    STATE.currentSaleMethod = 'CASH';
    const { final } = calcTotals();
    document.getElementById('cash-amt-disp').textContent = `₹${final}`;
    openModal('cash-modal');
}

function openUdhaarFlow() {
    if (!Object.keys(STATE.cart).length) { Audio.error(); toast('Cart is empty!'); return; }
    STATE.currentSaleMethod = 'UDHAAR';
    Audio.click();
    openModal('udhaar-modal');
    loadUdhaarLedger();
}

async function confirmPayment(method) {
    if (!Object.keys(STATE.cart).length) { closeAllModals(); return; }
    if (window.setStarState) setStarState('processing');
    const { final, disc, sub } = calcTotals();
    const items = Object.values(STATE.cart).map(e => ({
        id: e.product.id,
        name_en: e.product.name_en,
        name_hi: e.product.name_hi,
        qty: e.qty,
        price: e.product.price,
        bogo: e.product.bogo,
    }));
    const txnId = await saveSale({ items, total: final, discount: disc, method });
    closeAllModals();
    Audio.success();
    showSuccess();
    showReceipt({ items, total: final, disc, sub, method, txnId });
    clearCartAfterSale();
    
    // Reset star to live after processing
    setTimeout(() => { if (window.setStarState && navigator.onLine) setStarState('live'); }, 3000);
}

function clearCartAfterSale() {
    STATE.cart = {};
    STATE.products.forEach(p => { /* stock already decremented */ });
    renderCart();
    loadProducts();
}

/* ===================== RECEIPT ===================== */
function showReceipt({ items, total, disc, sub, method, txnId }) {
    const now = new Date().toLocaleString('en-IN');
    const ol = document.getElementById('receipt-overlay');
    const box = document.getElementById('receipt-box');
    const bogo_saves = items.filter(i => i.bogo).reduce((a, i) => a + i.price * Math.floor(i.qty / 2), 0);

    const whatsappText = encodeURIComponent(
        `🛍️ *Star Confectionery Receipt*\n` +
        `📅 ${now}\n` +
        items.map(i => `▪ ${i.name_en} x${i.qty} = ₹${i.price * i.qty}`).join('\n') +
        `\n${disc ? `🔖 Royal Discount: −₹${disc}\n` : ''}` +
        `💰 *Total: ₹${total}*\n` +
        `💳 Via ${method}\n` +
        `📌 TXN: ${txnId.slice(-8)}`
    );

    box.innerHTML = `
    <div class="rcpt-title">⭐ STAR CONFECTIONERY</div>
    <div class="rcpt-sub">स्टार कन्फेक्शनरी, सिवान, हरियाणा</div>
    <div style="text-align:center;font-size:8pt;color:#999;margin-top:2px;">prathammc859@okaxis</div>
    <div class="rcpt-div"></div>
    <div class="rcpt-row"><span>📅 ${now}</span></div>
    <div class="rcpt-row"><span>TXN#</span><span style="font-size:8pt;">${txnId.slice(-10)}</span></div>
    <div class="rcpt-div"></div>
    ${items.map(i => {
        const paid = i.bogo ? Math.ceil(i.qty / 2) : i.qty;
        const free = i.qty - paid;
        return `<div class="rcpt-row">
        <span>${i.name_en}${free ? ' (+' + free + ' free)' : ''} ×${paid}</span>
        <span>₹${i.price * paid}</span>
      </div>`;
    }).join('')}
    <div class="rcpt-div"></div>
    <div class="rcpt-row"><span>Subtotal</span><span>₹${sub}</span></div>
    ${bogo_saves ? `<div class="rcpt-row" style="color:#7c3aed"><span>B1G1 Savings</span><span>−₹${bogo_saves}</span></div>` : ''}
    ${disc ? `<div class="rcpt-row" style="color:#059669"><span>Royal 10% Off 👑</span><span>−₹${disc}</span></div>` : ''}
    <div class="rcpt-row rcpt-total" style="margin-top:4px;"><span>TOTAL</span><span>₹${total}</span></div>
    <div class="rcpt-row"><span>Payment</span><span style="font-weight:800;">${method}</span></div>
    <div class="rcpt-div"></div>
    <div style="text-align:center;font-size:10pt;color:#555;">धन्यवाद! Thank you 🙏</div>
    <div style="text-align:center;font-size:8pt;color:#bbb;margin-top:2px;">Powered by Star POS 2026</div>
    <div class="rcpt-btn-row" style="margin-top:14px;display:flex;flex-wrap:wrap;gap:6px;">
      <button class="rcpt-btn rcpt-print" style="flex:1;" onclick="window.print()">🖨️ PRINT</button>
      <button class="rcpt-btn" style="flex:1;background:#ef4444;color:#fff;" onclick="window.print()">📄 PDF</button>
      <a href="https://wa.me/?text=${whatsappText}" target="_blank" style="flex:1;">
        <button class="rcpt-btn" style="width:100%;height:100%;background:#25d366;color:#fff;">💬 WA</button>
      </a>
      <button class="rcpt-btn rcpt-close" style="flex:1;" onclick="closeReceipt()">✕ CLOSE</button>
    </div>
  `;
    ol.classList.add('open');
}
function printReceipt() { window.print(); }
function closeReceipt() { document.getElementById('receipt-overlay').classList.remove('open'); }

/* ===================== UDHAAR ===================== */
async function loadUdhaarLedger(search = '') {
    const entries = await getAllUdhaar(search);
    const ledger = document.getElementById('ud-ledger');
    if (!ledger) return;
    ledger.innerHTML = entries.length ? '' : '<div style="opacity:.3;padding:20px;text-align:center;font-family:var(--font-en)">No udhaar entries</div>';
    entries.forEach(u => {
        const isHigh = u.priority === 'high';
        const row = document.createElement('div');
        row.className = 'ud-entry ' + (isHigh ? 'high' : '');
        row.innerHTML = `
      <div>
        <div class="ud-en">${u.customer_name}</div>
        <div class="ud-hi">${u.phone || ''} · Due: ${u.due_date || 'ASAP'}</div>
      </div>
      <div style="text-align:right;">
        <div class="ud-amt ${isHigh ? 'high' : 'reg'}">₹${u.amount}</div>
        <div class="ud-date">${new Date(u.created_at).toLocaleDateString('en-IN')}</div>
        <button onclick="markUdhaarPaid(${u.id});loadUdhaarLedger()" style="border:none;background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.3);color:var(--emerald);border-radius:6px;padding:2px 10px;cursor:pointer;font-family:var(--font-en);font-weight:700;font-size:9pt;margin-top:4px;">PAID ✓</button>
      </div>
    `;
        ledger.appendChild(row);
    });
}

async function addUdhaarEntry() {
    const name = document.getElementById('ud-name-inp').value.trim();
    const phone = document.getElementById('ud-phone-inp').value.trim();
    const due = document.getElementById('ud-due-inp').value;
    const { final } = calcTotals();
    if (!name) { Audio.error(); toast('Enter customer name!'); return; }
    Audio.success();
    await addUdhaar({ customer_name: name, phone, amount: final, due_date: due });
    const items = Object.values(STATE.cart).map(e => ({ id: e.product.id, name_en: e.product.name_en, qty: e.qty, price: e.product.price }));
    const txnId = await saveSale({ items, total: final, discount: 0, method: 'UDHAAR' });
    toast(`📒 Udhaar added for ${name}`);
    closeAllModals();
    showReceipt({ items, total: final, disc: 0, method: 'UDHAAR (' + name + ')', txnId });
    clearCartAfterSale();
}

/* ===================== MODALS ===================== */
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}
function openUdhaarModal() { openModal('udhaar-modal'); loadUdhaarLedger(); }
function openInventoryModal() { Audio.click(); loadInventoryModal(); openModal('inv-modal'); }

/* ===================== INVENTORY ===================== */
async function loadInventoryModal() {
    const body = document.getElementById('inv-body');
    if (!body) return;
    const prods = await db.products.toArray();
    body.innerHTML = prods.map(p => `
    <div class="inv-row">
      <div>
        <div style="font-family:var(--font-en);font-weight:800;color:#fff;font-size:12pt;">${p.name_en}</div>
        <div style="font-family:var(--font-hi);color:var(--gold);font-size:10pt;">${p.name_hi}</div>
      </div>
      <input class="inv-qty" type="number" value="${p.stock}" id="inv-${p.id}" min="0" onchange="updateStock(${p.id}, this.value)">
      <div style="font-family:var(--font-en);color:${p.stock <= (p.reorder || 5) ? '#f87171' : '#4ade80'};font-weight:800;">₹${p.price}</div>
      <div style="font-family:var(--font-en);font-size:9pt;color:rgba(255,255,255,.4);">${p.sku}</div>
    </div>
  `).join('');
}
async function updateStock(id, val) {
    const newQty = parseInt(val);
    await db.products.update(id, { stock: newQty });
    await db.inventory.add({ product_id: id, type: 'manual_adjust', qty_change: newQty, note: 'Manual', timestamp: Date.now() });
    const p = STATE.products.find(x => x.id === id);
    if (p) p.stock = newQty;
}

async function importProductsCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    const text = await file.text();
    const rows = text.split('\n').map(r => r.split(','));
    let added = 0;
    // Assume CSV: sku,category,name_en,name_hi,price,stock
    for (let i = 1; i < rows.length; i++) { // Skip header
        if (rows[i].length < 6) continue;
        const [sku, cat, name_en, name_hi, price, stock] = rows[i].map(x => x?.trim() || '');
        if (!sku || !name_en) continue;
        const exists = await db.products.where('sku').equals(sku).first();
        if (exists) {
            await db.products.update(exists.id, { stock: exists.stock + parseInt(stock) });
        } else {
            await db.products.add({ sku, category: cat, name_en, name_hi, price: parseFloat(price), stock: parseInt(stock), bogo: false, emoji: '📦', reorder: 5 });
        }
        added++;
    }
    toast(`📥 Imported/Updated ${added} products`);
    event.target.value = '';
    loadProducts();
    loadInventoryModal();
}

/* ===================== ADMIN DASHBOARD ===================== */
async function openDashboardModal() {
    Audio.click();
    openModal('dashboard-modal');
    
    // Get today's start timestamp
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfDay = today.getTime();

    // 1. Analytics
    const sales = await db.sales.where('timestamp').aboveOrEqual(startOfDay).toArray();
    let total = 0, cash = 0, upi = 0, udhaar = 0;
    
    sales.forEach(s => {
        total += s.total;
        if (s.method === 'CASH') cash += s.total;
        else if (s.method === 'UPI') upi += s.total;
        else if (s.method.includes('UDHAAR')) udhaar += s.total;
    });

    document.getElementById('dash-total').textContent = `₹${total}`;
    document.getElementById('dash-cash').textContent = `₹${cash}`;
    document.getElementById('dash-upi').textContent = `₹${upi}`;
    document.getElementById('dash-udhaar').textContent = `₹${udhaar}`;

    // 2. Low Stock Alerts
    const allProds = await db.products.toArray();
    const lowStock = allProds.filter(p => p.stock <= (p.reorder || 5)).sort((a,b)=>a.stock-b.stock);
    const lowStockContainer = document.getElementById('dash-low-stock');
    
    if (lowStock.length === 0) {
        lowStockContainer.innerHTML = '<div style="opacity:0.5;text-align:center;padding:10px;">All stock levels healthy ✅</div>';
    } else {
        lowStockContainer.innerHTML = lowStock.map(p => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:rgba(255,255,255,0.05);border-radius:8px;">
                <div>
                    <div style="font-family:var(--font-en);font-weight:700;color:#fff;">${p.name_en}</div>
                    <div style="font-family:var(--font-en);font-size:10px;color:rgba(255,255,255,0.4);">${p.sku}</div>
                </div>
                <div style="font-family:var(--font-en);font-weight:900;font-size:14pt;color:#f87171;">${p.stock} left</div>
            </div>
        `).join('');
    }
}

async function exportData(type) {
    Audio.click();
    const sales = await db.sales.toArray();
    const todayStr = new Date().toLocaleDateString('en-GB').replace(/\//g,'-');
    
    if (type === 'csv') {
        let csv = 'TXN_ID,DATE,TIME,TOTAL,METHOD,DISCOUNT\n';
        sales.forEach(s => {
            const d = new Date(s.timestamp);
            csv += `${s.txn_id},${d.toLocaleDateString('en-IN')},${d.toLocaleTimeString('en-IN')},${s.total},${s.method},${s.discount}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `StarPOS_Sales_${todayStr}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast('📊 CSV Exported');
    } else if (type === 'pdf') {
        const win = window.open('', '_blank');
        let html = `<html><head><title>Daily Report</title><style>body{font-family:sans-serif;padding:20px;} table{width:100%;border-collapse:collapse;margin-top:20px;} th,td{border:1px solid #ccc;padding:8px;text-align:left;} th{background:#eee;}</style></head><body>`;
        html += `<h2>Star Confectionery - Sales Report (${todayStr})</h2>`;
        html += `<table><tr><th>TXN</th><th>Time</th><th>Method</th><th>Total</th></tr>`;
        sales.forEach(s => {
            const d = new Date(s.timestamp);
            html += `<tr><td>${s.txn_id}</td><td>${d.toLocaleTimeString('en-IN')}</td><td>${s.method}</td><td>Rs. ${s.total}</td></tr>`;
        });
        html += `</table><script>window.print();</script></body></html>`;
        win.document.write(html);
        win.document.close();
    }
}

async function confirmReset() {
    Audio.heavy();
    if(confirm('Are you sure you want to end the day and reset all sales data? (Products and Udhaar will remain)')) {
        await db.sales.clear();
        await db.sale_items.clear();
        closeAllModals();
        toast('🔄 End of day reset complete');
    }
}

/* ===================== CATEGORIES ===================== */
function renderCats() {
    const tabs = document.getElementById('cat-tabs');
    tabs.innerHTML = CATEGORIES.map(c => `<button class="cat-tab${c === STATE.currentCategory ? ' active' : ''}" onclick="setCategory('${c}')">${c}</button>`).join('');
}
function setCategory(c) {
    STATE.currentCategory = c;
    renderCats();
    loadProducts();
}

/* ===================== SEARCH ===================== */
function handleSearch(val) {
    STATE.currentSearch = val;
    loadProducts();
}

/* ===================== ANTIGRAVITY ===================== */
function toggleAG() {
    STATE.agMode = !STATE.agMode;
    document.body.classList.toggle('ag-mode', STATE.agMode);
    Audio.click();
    toast(STATE.agMode ? '🌌 Antigravity MODE ON' : '⬇ Antigravity MODE OFF');
}

/* ===================== REDUCED MOTION ===================== */
function toggleReducedMotion() {
    STATE.reducedMotion = !STATE.reducedMotion;
    Audio.click();
    toast(STATE.reducedMotion ? '♿ Reduced Motion ON' : '✨ Full VFX ON');
}

/* ===================== SYNC ===================== */
function syncWithServer() {
    if (window.setStarState && navigator.onLine) setStarState('syncing');
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SYNC_REQUEST' });
    }
}
setInterval(syncWithServer, 60000); // auto sync every 60s

/* ===================== PIN SCREEN ===================== */
function initPIN() {
    const screen = document.getElementById('pin-screen');
    if (!screen) return;
    screen.style.display = 'flex';
    document.getElementById('app').style.display = 'none';
}

function pinPress(val) {
    Audio.pin();
    if (val === 'DEL') { pinBuffer = pinBuffer.slice(0, -1); }
    else { pinBuffer += val; }
    const dots = document.querySelectorAll('.pin-dot');
    dots.forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length));
    if (pinBuffer.length === 4) {
        if (pinBuffer === PIN) {
            STATE.pinUnlocked = true;
            document.getElementById('pin-screen').style.display = 'none';
            document.getElementById('app').style.display = 'flex';
            Audio.success(); toast('🔓 Welcome!');
        } else {
            Audio.error(); toast('❌ Wrong PIN');
            pinBuffer = '';
            dots.forEach(d => d.classList.remove('filled'));
        }
    }
}

/* ===================== BARCODE SCANNER ===================== */
let barcodeBuffer = '';
let barcodeTimeout = null;

window.addEventListener('keydown', async (e) => {
    // Ignore if typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    
    // Ignore modifiers
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    
    // Barcode scanners usually end with Enter
    if (e.key === 'Enter') {
        if (barcodeBuffer.length > 2) {
            e.preventDefault();
            const sku = barcodeBuffer;
            barcodeBuffer = '';
            
            // Search for product by SKU
            const prod = await db.products.where('sku').equalsIgnoreCase(sku).first();
            if (prod) {
                if (prod.stock > 0) {
                    Audio.addItem();
                    addToCart(prod);
                    toast(`🛒 Scanned: ${prod.name_en}`);
                } else {
                    Audio.error();
                    toast(`❌ Out of stock: ${prod.name_en}`);
                }
            } else {
                Audio.error();
                toast(`❓ Unknown Barcode: ${sku}`);
            }
        }
        return;
    }
    
    // Alphanumeric standard keys
    if (e.key.length === 1) {
        barcodeBuffer += e.key;
        clearTimeout(barcodeTimeout);
        // Clear buffer if it takes too long between keystrokes (human vs scanner)
        barcodeTimeout = setTimeout(() => { barcodeBuffer = ''; }, 100);
    }
});

/* ===================== INIT ===================== */
window.addEventListener('load', async () => {
    await initDB();
    renderCats();
    await loadProducts();
    renderCart();
    // Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').then(() => console.log('[SW] Registered'));
        navigator.serviceWorker.addEventListener('message', e => {
            if (e.data?.type === 'SYNC_STATUS') {
                if (e.data.status === 'synced') {
                    if (window.setStarState && navigator.onLine) setStarState('normal');
                    toast('☁ All sales synced');
                }
            }
        });
    }
    initBgCanvas();
    initStar3D();
    initPIN();
});
