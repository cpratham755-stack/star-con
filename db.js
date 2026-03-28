/* ============================================================
   DB.JS — Dexie.js IndexedDB Schema
   Star Confectionery POS 2026
   ============================================================ */

const db = new Dexie('StarPOS_v4');
db.version(4).stores({
    products: '++id, sku, category, name_en, name_hi, price, stock, bogo',
    cart: '++id, session_id, product_id, qty, discount',
    sales: '++id, txn_id, timestamp, total, method, synced',
    sale_items: '++id, sale_id, product_id, qty, price, discount',
    udhaar: '++id, customer_name, phone, amount, due_date, paid, priority, created_at',
    inventory: '++id, product_id, type, qty_change, note, timestamp',
    audit: '++id, action, user, data, timestamp',
    sessions: '++id, cashier, started_at, closed_at',
    pending_sync: '++id, type, payload, created_at',
});

/* ---- 100+ Seed Products ---- */
const SEED_PRODUCTS = [
    /* -------- SNACKS -------- */
    { sku: 'S001', category: 'Snacks', name_en: 'MOMOS', name_hi: 'मॉमोज़', price: 60, stock: 50, bogo: false, emoji: '🥟', reorder: 10 },
    { sku: 'S002', category: 'Snacks', name_en: 'ALOO PATTIES', name_hi: 'आलू पैटीज़', price: 20, stock: 80, bogo: true, emoji: '🥔', reorder: 15 },
    { sku: 'S003', category: 'Snacks', name_en: 'CHOWMEIN', name_hi: 'चाउमीन', price: 50, stock: 40, bogo: false, emoji: '🍜', reorder: 8 },
    { sku: 'S004', category: 'Snacks', name_en: 'BURGER', name_hi: 'बर्गर', price: 45, stock: 25, bogo: false, emoji: '🍔', reorder: 5 },
    { sku: 'S005', category: 'Snacks', name_en: 'SAMOSA', name_hi: 'समोसा', price: 15, stock: 100, bogo: false, emoji: '🔶', reorder: 20 },
    { sku: 'S006', category: 'Snacks', name_en: 'SPRING ROLL', name_hi: 'स्प्रिंग रोल', price: 50, stock: 35, bogo: true, emoji: '🌯', reorder: 6 },
    { sku: 'S007', category: 'Snacks', name_en: 'PANEER PATTY', name_hi: 'पनीर पैटी', price: 35, stock: 20, bogo: false, emoji: '🧀', reorder: 5 },
    { sku: 'S008', category: 'Snacks', name_en: 'KACHORI', name_hi: 'कचौरी', price: 12, stock: 80, bogo: false, emoji: '🫓', reorder: 15 },
    { sku: 'S009', category: 'Snacks', name_en: 'HOT DOG', name_hi: 'हॉट डॉग', price: 60, stock: 18, bogo: false, emoji: '🌭', reorder: 4 },
    { sku: 'S010', category: 'Snacks', name_en: 'VEG WRAP', name_hi: 'वेज रैप', price: 70, stock: 22, bogo: false, emoji: '🫔', reorder: 5 },
    { sku: 'S011', category: 'Snacks', name_en: 'BREAD PAKORA', name_hi: 'ब्रेड पकोड़ा', price: 25, stock: 60, bogo: false, emoji: '🍞', reorder: 12 },
    { sku: 'S012', category: 'Snacks', name_en: 'PANI PURI', name_hi: 'पानी पूरी', price: 30, stock: 50, bogo: false, emoji: '🫧', reorder: 10 },
    { sku: 'S013', category: 'Snacks', name_en: 'BHEL PURI', name_hi: 'भेल पूरी', price: 25, stock: 40, bogo: false, emoji: '🍿', reorder: 8 },
    { sku: 'S014', category: 'Snacks', name_en: 'SEWA PURI', name_hi: 'सेव पूरी', price: 25, stock: 35, bogo: false, emoji: '🌾', reorder: 7 },
    { sku: 'S015', category: 'Snacks', name_en: 'DAHI PURI', name_hi: 'दही पूरी', price: 35, stock: 30, bogo: false, emoji: '🥛', reorder: 6 },
    { sku: 'S016', category: 'Snacks', name_en: 'ALOO TIKKI', name_hi: 'आलू टिक्की', price: 20, stock: 55, bogo: true, emoji: '🥙', reorder: 10 },
    { sku: 'S017', category: 'Snacks', name_en: 'PAPDI CHAAT', name_hi: 'पापड़ी चाट', price: 35, stock: 40, bogo: false, emoji: '🫕', reorder: 8 },
    { sku: 'S018', category: 'Snacks', name_en: 'VEG CUTLET', name_hi: 'वेज कटलेट', price: 30, stock: 25, bogo: false, emoji: '🫘', reorder: 5 },
    { sku: 'S019', category: 'Snacks', name_en: 'RAGDA PATTIES', name_hi: 'रगड़ा पैटीज़', price: 40, stock: 20, bogo: false, emoji: '🫙', reorder: 4 },
    { sku: 'S020', category: 'Snacks', name_en: 'FRENCH FRIES', name_hi: 'फ्रेंच फ्राइज़', price: 60, stock: 30, bogo: false, emoji: '🍟', reorder: 6 },
    { sku: 'S021', category: 'Snacks', name_en: 'MANCHURIAN', name_hi: 'मंचूरियन', price: 80, stock: 20, bogo: false, emoji: '🥢', reorder: 4 },
    { sku: 'S022', category: 'Snacks', name_en: 'HAKKA NOODLES', name_hi: 'हक्का नूडल्स', price: 70, stock: 22, bogo: false, emoji: '🍝', reorder: 4 },
    { sku: 'S023', category: 'Snacks', name_en: 'FRIED RICE', name_hi: 'फ्राइड राइस', price: 70, stock: 18, bogo: false, emoji: '🍚', reorder: 4 },
    { sku: 'S024', category: 'Snacks', name_en: 'VADA PAV', name_hi: 'वड़ा पाव', price: 20, stock: 70, bogo: true, emoji: '🍛', reorder: 14 },
    { sku: 'S025', category: 'Snacks', name_en: 'PAV BHAJI', name_hi: 'पाव भाजी', price: 60, stock: 25, bogo: false, emoji: '🥘', reorder: 5 },

    /* -------- SWEETS -------- */
    { sku: 'W001', category: 'Sweets', name_en: 'PASTRIES', name_hi: 'पेस्ट्री', price: 40, stock: 30, bogo: true, emoji: '🍰', reorder: 5 },
    { sku: 'W002', category: 'Sweets', name_en: 'PIZZA', name_hi: 'पिज्जा', price: 120, stock: 15, bogo: false, emoji: '🍕', reorder: 3 },
    { sku: 'W003', category: 'Sweets', name_en: 'SANDWICH', name_hi: 'सैंडविच', price: 30, stock: 45, bogo: false, emoji: '🥪', reorder: 8 },
    { sku: 'W004', category: 'Sweets', name_en: 'GULAB JAMUN', name_hi: 'गुलाब जामुन', price: 25, stock: 60, bogo: false, emoji: '🟤', reorder: 10 },
    { sku: 'W005', category: 'Sweets', name_en: 'CAKE SLICE', name_hi: 'केक स्लाइस', price: 55, stock: 12, bogo: false, emoji: '🎂', reorder: 3 },
    { sku: 'W006', category: 'Sweets', name_en: 'ICE CREAM', name_hi: 'आइस क्रीम', price: 40, stock: 25, bogo: true, emoji: '🍦', reorder: 5 },
    { sku: 'W007', category: 'Sweets', name_en: 'BARFI', name_hi: 'बर्फी', price: 30, stock: 50, bogo: false, emoji: '🟦', reorder: 10 },
    { sku: 'W008', category: 'Sweets', name_en: 'JALEBI', name_hi: 'जलेबी', price: 20, stock: 60, bogo: false, emoji: '🌀', reorder: 12 },
    { sku: 'W009', category: 'Sweets', name_en: 'HALWA', name_hi: 'हलवा', price: 30, stock: 40, bogo: false, emoji: '🟠', reorder: 8 },
    { sku: 'W010', category: 'Sweets', name_en: 'RASGULLA', name_hi: 'रसगुल्ला', price: 20, stock: 50, bogo: false, emoji: '⚪', reorder: 10 },
    { sku: 'W011', category: 'Sweets', name_en: 'LADOO', name_hi: 'लड्डू', price: 20, stock: 60, bogo: false, emoji: '🟡', reorder: 12 },
    { sku: 'W012', category: 'Sweets', name_en: 'KHEER', name_hi: 'खीर', price: 35, stock: 20, bogo: false, emoji: '🍮', reorder: 4 },
    { sku: 'W013', category: 'Sweets', name_en: 'RABRI', name_hi: 'रबड़ी', price: 40, stock: 18, bogo: false, emoji: '🏺', reorder: 4 },
    { sku: 'W014', category: 'Sweets', name_en: 'KAJU KATLI', name_hi: 'काजू कतली', price: 50, stock: 30, bogo: false, emoji: '💎', reorder: 6 },
    { sku: 'W015', category: 'Sweets', name_en: 'BROWNIE', name_hi: 'ब्राउनी', price: 45, stock: 20, bogo: true, emoji: '🟫', reorder: 4 },
    { sku: 'W016', category: 'Sweets', name_en: 'MUFFIN', name_hi: 'मफ़िन', price: 40, stock: 18, bogo: false, emoji: '🧁', reorder: 4 },
    { sku: 'W017', category: 'Sweets', name_en: 'DOUGHNUT', name_hi: 'डोनट', price: 35, stock: 22, bogo: false, emoji: '🍩', reorder: 5 },
    { sku: 'W018', category: 'Sweets', name_en: 'COOKIE', name_hi: 'कुकी', price: 15, stock: 80, bogo: true, emoji: '🍪', reorder: 16 },
    { sku: 'W019', category: 'Sweets', name_en: 'WAFER', name_hi: 'वेफर', price: 10, stock: 100, bogo: false, emoji: '🫓', reorder: 20 },
    { sku: 'W020', category: 'Sweets', name_en: 'CANDY BAR', name_hi: 'कैंडी बार', price: 20, stock: 60, bogo: false, emoji: '🍫', reorder: 12 },
    { sku: 'W021', category: 'Sweets', name_en: 'LOLLIPOP', name_hi: 'लॉलीपॉप', price: 10, stock: 100, bogo: false, emoji: '🍭', reorder: 20 },
    { sku: 'W022', category: 'Sweets', name_en: 'CHOCO PIE', name_hi: 'चोको पाई', price: 25, stock: 40, bogo: true, emoji: '🍫', reorder: 8 },
    { sku: 'W023', category: 'Sweets', name_en: 'KULFI', name_hi: 'कुल्फी', price: 30, stock: 35, bogo: false, emoji: '🍧', reorder: 7 },
    { sku: 'W024', category: 'Sweets', name_en: 'PEDA', name_hi: 'पेड़ा', price: 20, stock: 50, bogo: false, emoji: '🟤', reorder: 10 },
    { sku: 'W025', category: 'Sweets', name_en: 'IMARTI', name_hi: 'इमरती', price: 25, stock: 40, bogo: false, emoji: '🌸', reorder: 8 },

    /* -------- DRINKS -------- */
    { sku: 'D001', category: 'Drinks', name_en: 'COLD DRINK 250ml', name_hi: 'कोल्ड ड्रिंक', price: 25, stock: 80, bogo: false, emoji: '🥤', reorder: 16 },
    { sku: 'D002', category: 'Drinks', name_en: 'COLD DRINK 600ml', name_hi: 'बड़ी कोल्ड ड्रिंक', price: 50, stock: 60, bogo: false, emoji: '🧃', reorder: 12 },
    { sku: 'D003', category: 'Drinks', name_en: 'LASSI', name_hi: 'लस्सी', price: 35, stock: 30, bogo: false, emoji: '🥛', reorder: 6 },
    { sku: 'D004', category: 'Drinks', name_en: 'FRESH JUICE', name_hi: 'ताजा जूस', price: 50, stock: 20, bogo: false, emoji: '🍹', reorder: 4 },
    { sku: 'D005', category: 'Drinks', name_en: 'MANGO SHAKE', name_hi: 'मैंगो शेक', price: 60, stock: 18, bogo: false, emoji: '🥭', reorder: 4 },
    { sku: 'D006', category: 'Drinks', name_en: 'WATER BOTTLE', name_hi: 'पानी की बोतल', price: 15, stock: 100, bogo: false, emoji: '💧', reorder: 20 },
    { sku: 'D007', category: 'Drinks', name_en: 'CHAI', name_hi: 'चाय', price: 10, stock: 200, bogo: false, emoji: '☕', reorder: 40 },
    { sku: 'D008', category: 'Drinks', name_en: 'COFFEE', name_hi: 'कॉफ़ी', price: 30, stock: 50, bogo: false, emoji: '☕', reorder: 10 },
    { sku: 'D009', category: 'Drinks', name_en: 'MILKSHAKE', name_hi: 'मिल्कशेक', price: 70, stock: 15, bogo: false, emoji: '🍼', reorder: 3 },
    { sku: 'D010', category: 'Drinks', name_en: 'LEMON SODA', name_hi: 'नींबू सोडा', price: 30, stock: 40, bogo: false, emoji: '🍋', reorder: 8 },
    { sku: 'D011', category: 'Drinks', name_en: 'ROSE SHARBAT', name_hi: 'गुलाब शरबत', price: 25, stock: 35, bogo: false, emoji: '🌹', reorder: 7 },
    { sku: 'D012', category: 'Drinks', name_en: 'BUTTERMILK', name_hi: 'छाछ', price: 15, stock: 60, bogo: false, emoji: '🥛', reorder: 12 },
    { sku: 'D013', category: 'Drinks', name_en: 'COCONUT WATER', name_hi: 'नारियल पानी', price: 40, stock: 25, bogo: false, emoji: '🥥', reorder: 5 },
    { sku: 'D014', category: 'Drinks', name_en: 'GREEN TEA', name_hi: 'ग्रीन टी', price: 30, stock: 30, bogo: false, emoji: '🍵', reorder: 6 },
    { sku: 'D015', category: 'Drinks', name_en: 'ENERGY DRINK', name_hi: 'एनर्जी ड्रिंक', price: 80, stock: 20, bogo: false, emoji: '⚡', reorder: 4 },

    /* -------- BAKERY -------- */
    { sku: 'B001', category: 'Bakery', name_en: 'PLAIN BREAD', name_hi: 'सादी ब्रेड', price: 30, stock: 40, bogo: false, emoji: '🍞', reorder: 8 },
    { sku: 'B002', category: 'Bakery', name_en: 'PUFF', name_hi: 'पफ्फ', price: 25, stock: 50, bogo: true, emoji: '🥐', reorder: 10 },
    { sku: 'B003', category: 'Bakery', name_en: 'CROISSANT', name_hi: 'क्रोसाँ', price: 45, stock: 20, bogo: false, emoji: '🥐', reorder: 4 },
    { sku: 'B004', category: 'Bakery', name_en: 'PIZZA BREAD', name_hi: 'पिज्जा ब्रेड', price: 35, stock: 25, bogo: false, emoji: '🍕', reorder: 5 },
    { sku: 'B005', category: 'Bakery', name_en: 'GARLIC BREAD', name_hi: 'लहसुन ब्रेड', price: 50, stock: 20, bogo: false, emoji: '🧄', reorder: 4 },
    { sku: 'B006', category: 'Bakery', name_en: 'RUSK', name_hi: 'रस्क', price: 10, stock: 80, bogo: false, emoji: '🍪', reorder: 16 },
    { sku: 'B007', category: 'Bakery', name_en: 'BISCUITS PKT', name_hi: 'बिस्किट', price: 20, stock: 60, bogo: true, emoji: '🍪', reorder: 12 },
    { sku: 'B008', category: 'Bakery', name_en: 'CAKE (SLICE)', name_hi: 'केक', price: 50, stock: 15, bogo: false, emoji: '🎂', reorder: 3 },
    { sku: 'B009', category: 'Bakery', name_en: 'CUPCAKE', name_hi: 'कपकेक', price: 40, stock: 18, bogo: true, emoji: '🧁', reorder: 4 },
    { sku: 'B010', category: 'Bakery', name_en: 'NAN KHATAI', name_hi: 'नान खटाई', price: 15, stock: 70, bogo: false, emoji: '🫙', reorder: 14 },

    /* -------- ICECREAM -------- */
    { sku: 'I001', category: 'IceCream', name_en: 'VANILLA CONE', name_hi: 'वनीला कोन', price: 30, stock: 40, bogo: false, emoji: '🍦', reorder: 8 },
    { sku: 'I002', category: 'IceCream', name_en: 'CHOCO CONE', name_hi: 'चोको कोन', price: 35, stock: 35, bogo: true, emoji: '🍫', reorder: 7 },
    { sku: 'I003', category: 'IceCream', name_en: 'STRAWBERRY CUP', name_hi: 'स्ट्राबेरी कप', price: 40, stock: 30, bogo: false, emoji: '🍓', reorder: 6 },
    { sku: 'I004', category: 'IceCream', name_en: 'BUTTER SCOTCH', name_hi: 'बटर स्कॉच', price: 40, stock: 25, bogo: false, emoji: '🟡', reorder: 5 },
    { sku: 'I005', category: 'IceCream', name_en: 'MANGO ICE CREAM', name_hi: 'मैंगो कुल्फी', price: 35, stock: 30, bogo: false, emoji: '🥭', reorder: 6 },
    { sku: 'I006', category: 'IceCream', name_en: 'ICE CREAM BAR', name_hi: 'आइस क्रीम बार', price: 30, stock: 40, bogo: true, emoji: '🍫', reorder: 8 },
    { sku: 'I007', category: 'IceCream', name_en: 'ORANGE CHUP ICE', name_hi: 'ऑरेंज चुप आइस', price: 15, stock: 60, bogo: false, emoji: '🍊', reorder: 12 },
    { sku: 'I008', category: 'IceCream', name_en: 'PISTA KULFI', name_hi: 'पिस्ता कुल्फी', price: 40, stock: 20, bogo: false, emoji: '🟢', reorder: 4 },
    { sku: 'I009', category: 'IceCream', name_en: 'CASSATA SLICE', name_hi: 'कसाटा स्लाइस', price: 45, stock: 15, bogo: false, emoji: '🍨', reorder: 3 },
    { sku: 'I010', category: 'IceCream', name_en: 'CHOCO BAR', name_hi: 'चोको बार', price: 20, stock: 50, bogo: false, emoji: '🍫', reorder: 10 },

    /* -------- TOBACCO & MISC -------- */
    { sku: 'M001', category: 'Misc', name_en: 'CIGARETTE (10)', name_hi: 'सिगरेट (10)', price: 15, stock: 50, bogo: false, emoji: '🚬', reorder: 10 },
    { sku: 'M002', category: 'Misc', name_en: 'MOUTH FRESHENER', name_hi: 'माउथ फ्रेशनर', price: 10, stock: 80, bogo: false, emoji: '🟢', reorder: 16 },
    { sku: 'M003', category: 'Misc', name_en: 'MATCHES', name_hi: 'माचिस', price: 5, stock: 100, bogo: false, emoji: '🔥', reorder: 20 },
    { sku: 'M004', category: 'Misc', name_en: 'RUBBER BAND', name_hi: 'रबर बैंड', price: 10, stock: 50, bogo: false, emoji: '🔗', reorder: 10 },
    { sku: 'M005', category: 'Misc', name_en: 'PAPER BAG', name_hi: 'पेपर बैग', price: 5, stock: 200, bogo: false, emoji: '🛍️', reorder: 40 },
    { sku: 'M006', category: 'Misc', name_en: 'CHEWING GUM', name_hi: 'च्यूइंग गम', price: 5, stock: 100, bogo: false, emoji: '🫧', reorder: 20 },
    { sku: 'M007', category: 'Misc', name_en: 'MINT CANDY', name_hi: 'पुदीना कैंडी', price: 5, stock: 150, bogo: false, emoji: '🟢', reorder: 30 },
    { sku: 'M008', category: 'Misc', name_en: 'TOFFEE MIXED', name_hi: 'मिली जुली टॉफी', price: 5, stock: 200, bogo: false, emoji: '🍬', reorder: 40 },
    { sku: 'M009', category: 'Misc', name_en: 'DIGESTIVE TABLET', name_hi: 'पाचन गोली', price: 5, stock: 100, bogo: false, emoji: '💊', reorder: 20 },
    { sku: 'M010', category: 'Misc', name_en: 'HAJMOLA', name_hi: 'हाजमोला', price: 5, stock: 120, bogo: false, emoji: '🟠', reorder: 24 },
];

async function initDB() {
    const count = await db.products.count();
    if (count === 0) {
        await db.products.bulkAdd(SEED_PRODUCTS);
        console.log('[StarPOS] DB seeded:', SEED_PRODUCTS.length, 'products');
    } else if (count < SEED_PRODUCTS.length) {
        // Add any missing products (by SKU)
        const existing = await db.products.toArray();
        const existingSkus = new Set(existing.map(p => p.sku));
        const toAdd = SEED_PRODUCTS.filter(p => !existingSkus.has(p.sku));
        if (toAdd.length > 0) {
            await db.products.bulkAdd(toAdd);
            console.log('[StarPOS] Added', toAdd.length, 'missing products');
        }
    }
}

async function getAllProducts(search = '', category = 'All') {
    const all = await db.products.toArray();
    return all.filter(p => {
        const matchCat = category === 'All' || p.category === category;
        const s = search.toLowerCase();
        const matchSearch = !s
            || p.name_en.toLowerCase().includes(s)
            || p.name_hi.includes(s)
            || p.sku.toLowerCase().includes(s);
        return matchCat && matchSearch;
    });
}

async function decrementStock(product_id, qty = 1) {
    const p = await db.products.get(product_id);
    if (!p) return;
    const newStock = Math.max(0, p.stock - qty);
    await db.products.update(product_id, { stock: newStock });
    await db.inventory.add({ product_id, type: 'sale', qty_change: -qty, note: 'POS Sale', timestamp: Date.now() });
    return newStock;
}

async function saveSale({ items, total, discount, method, cashier = 'cashier' }) {
    const txn_id = 'TXN' + Date.now();
    const sale_id = await db.sales.add({ txn_id, timestamp: Date.now(), total, discount, method, cashier, synced: 0 });
    for (const item of items) {
        await db.sale_items.add({ sale_id, product_id: item.id, qty: item.qty, price: item.price, discount: item.disc || 0 });
    }
    await db.pending_sync.add({ type: 'sale', payload: { txn_id, items, total, method }, created_at: Date.now() });
    await db.audit.add({ action: 'sale', user: cashier, data: { txn_id, total }, timestamp: Date.now() });
    return txn_id;
}

async function addUdhaar({ customer_name, phone, amount, due_date, note = '' }) {
    const id = await db.udhaar.add({
        customer_name, phone, amount: parseFloat(amount), due_date,
        paid: false, priority: amount >= 1000 ? 'high' : 'reg',
        created_at: Date.now(), note
    });
    await db.audit.add({ action: 'udhaar_add', user: 'cashier', data: { customer_name, amount }, timestamp: Date.now() });
    return id;
}

async function getAllUdhaar(search = '') {
    const all = await db.udhaar.where('paid').equals(0).toArray();
    if (!search) return all.sort((a, b) => (b.amount - a.amount));
    const s = search.toLowerCase();
    return all.filter(u =>
        u.customer_name.toLowerCase().includes(s) || (u.phone || '').includes(s)
    ).sort((a, b) => (b.amount - a.amount));
}

async function markUdhaarPaid(id) {
    await db.udhaar.update(id, { paid: true });
    await db.audit.add({ action: 'udhaar_paid', user: 'cashier', data: { id }, timestamp: Date.now() });
}
