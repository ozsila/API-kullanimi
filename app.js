/**
 * SportFuel Store - Core API and Application Layer
 * Real-world simulation using modular Service approach
 */

// 1. Gerçekçi Ürün Havuzu (Görseller Revize Edildi - Eldiven Düzenlendi)
// 1. Nokta Atışı Ürün Görselleri ile Yenilenmiş Ürün Havuzu
const INITIAL_PRODUCTS = [
    { id: 1, name: "Adidas Ultraboost 22 Koşu Ayakkabısı", price: 1899, category: "Koşu", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60" },
    { id: 2, name: "Nike Air Zoom Pegasus 40", price: 2199, category: "Koşu", image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&auto=format&fit=crop&q=60" },
    { id: 3, name: "Garmin Forerunner Akıllı Nabız Saati", price: 4500, category: "Koşu", image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&auto=format&fit=crop&q=60" },
    
    { id: 4, name: "Hexagon Kauçuk Dumbbell Seti 20KG", price: 649, category: "Fitness", image: "https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=500&auto=format&fit=crop&q=60" },
    { id: 5, name: "Pro-Form Ayarlanabilir Mekik Sehpası", price: 1450, category: "Fitness", image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=500&auto=format&fit=crop&q=60" },
    // Egzersiz Bandı Görseli Düzeltildi (Turkuaz/Yeşil Direnç Bandı)
    { id: 6, name: "Kumaş Direnç ve Kalça Egzersiz Bandı", price: 189, category: "Fitness", image: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=500&auto=format&fit=crop&q=60" },
    
    // Futbol Topu Görseli Düzeltildi (Çim Üzerinde Klasik/Modern Futbol Topu)
    { id: 7, name: "Nike Flight Maç Futbol Topu Pro", price: 899, category: "Futbol", image: "https://images.unsplash.com/photo-1510566337590-2fc1f21d0faa?w=500&auto=format&fit=crop&q=60" },
    { id: 8, name: "Puma Future Ultimate Krampon", price: 2650, category: "Futbol", image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=500&auto=format&fit=crop&q=60" },
    { id: 9, name: "Adidas Predator Kemikli Kaleci Eldiveni", price: 640, category: "Futbol", image: "https://images.unsplash.com/photo-1516567727245-ad8c68f3ec93?w=500&auto=format&fit=crop&q=60" },
    
    { id: 10, name: "Wilson Evolution Salon Basketbol Topu", price: 1250, category: "Basketbol", image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&auto=format&fit=crop&q=60" },
    { id: 11, name: "Under Armour Curry Flow 10", price: 3450, category: "Basketbol", image: "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=500&auto=format&fit=crop&q=60" },
    // Dirseklik/Dizlik Seti Görseli Düzeltildi (Siyah Koruyucu Sporcu Ekipmanı)
    { id: 12, name: "McDavid Kompresyon Dirseklik Seti", price: 320, category: "Basketbol", image: "https://images.unsplash.com/photo-1607962837359-5e7eaf562642?w=500&auto=format&fit=crop&q=60" }
];

// Simüle Veri Servis Katmanı
const SportsApi = {
    getProducts: async () => {
        await new Promise(resolve => setTimeout(resolve, 300)); // Network gecikme simülasyonu
        if (!localStorage.getItem('sf_api_products')) {
            localStorage.setItem('sf_api_products', JSON.stringify(INITIAL_PRODUCTS));
        }
        return JSON.parse(localStorage.getItem('sf_api_products'));
    },
    saveProducts: (productsList) => {
        localStorage.setItem('sf_api_products', JSON.stringify(productsList));
    }
};

// Uygulama Durumu (State)
let state = {
    products: [],
    cart: [],
    isEditing: false,
    currentFilter: 'all',
    searchQuery: ''
};

// DOM Elemanları Yükleyicisi
const elements = {
    productList: document.getElementById('product-list'),
    productForm: document.getElementById('product-form'),
    productId: document.getElementById('product-id'),
    productName: document.getElementById('product-name'),
    productPrice: document.getElementById('product-price'),
    productCategory: document.getElementById('product-category'),
    productImage: document.getElementById('product-image'),
    formTitle: document.getElementById('form-title'),
    btnSubmit: document.getElementById('btn-submit'),
    btnCancel: document.getElementById('btn-cancel'),
    searchInput: document.getElementById('search-input'),
    filterCategorySelect: document.getElementById('filter-category-select'),
    loading: document.getElementById('loading'),
    themeToggle: document.getElementById('theme-toggle'),
    cartCount: document.getElementById('cart-count'),
    cartDrawerCount: document.getElementById('cart-drawer-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartTrigger: document.getElementById('cart-trigger'),
    cartClose: document.getElementById('cart-close'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    cartTotalPrice: document.getElementById('cart-total-price'),
    btnClearCart: document.getElementById('btn-clear-cart'),
    logoRefresh: document.getElementById('logo-refresh')
};

// --- BAŞLANGIÇ TETİKLEYİCİLERİ ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    appInit();
});

async function appInit() {
    toggleLoading(true);
    state.products = await SportsApi.getProducts();
    loadCartFromStorage();
    renderCatalog();
    initEventListeners();
    toggleLoading(false);
}

// --- CORE EVENT LISTENERS ---
function initEventListeners() {
    // Sepet Panel Açılış ve Kapanış Girişleri
    elements.cartTrigger.addEventListener('click', () => elements.cartDrawer.classList.remove('hidden'));
    elements.cartClose.addEventListener('click', () => elements.cartDrawer.classList.add('hidden'));
    elements.cartDrawer.addEventListener('click', (e) => {
        if(e.target === elements.cartDrawer) elements.cartDrawer.classList.add('hidden');
    });

    // Arama ve Filtre Dinamik Girişleri
    elements.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase();
        renderCatalog();
    });

    elements.filterCategorySelect.addEventListener('change', (e) => {
        state.currentFilter = e.target.value;
        syncActiveNavbarCategory(state.currentFilter);
        renderCatalog();
    });

    // Üst Kategori Linkleri Yönetimi
    document.querySelectorAll('.nav-cat-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const selected = link.getAttribute('data-category');
            state.currentFilter = selected;
            elements.filterCategorySelect.value = selected;
            document.querySelectorAll('.nav-cat-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            renderCatalog();
        });
    });

    // CRUD: Form Gönderimi
    elements.productForm.addEventListener('submit', handleFormSubmit);
    elements.btnCancel.addEventListener('click', resetFormState);

    // Temizleme & Logo Sıfırlama
    elements.btnClearCart.addEventListener('click', clearWholeCart);
    elements.logoRefresh.addEventListener('click', () => {
        localStorage.removeItem('sf_api_products');
        window.location.reload();
    });
}

// --- VITRIN KATALOG LISTELEME (RENDER) ---
function renderCatalog() {
    elements.productList.innerHTML = '';
    
    const filtered = state.products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(state.searchQuery);
        const matchesCategory = state.currentFilter === 'all' || product.category === state.currentFilter;
        return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
        elements.productList.innerHTML = `<div class="loading-state"><p style="opacity:0.5;">Aradığınız kriterlere uygun spor ekipmanı bulunamadı.</p></div>`;
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="card-img-box">
                <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500'">
            </div>
            <div class="card-details">
                <span class="card-badge">${product.category}</span>
                <h3>${product.name}</h3>
                <div class="card-price">${product.price.toLocaleString('tr-TR')} TL</div>
                <div class="card-actions-wrapper">
                    <button class="btn-action btn-buy" onclick="addProductToCart(${product.id})"><i class="fa-solid fa-basket-shopping"></i> Sepete Ekle</button>
                    <button class="btn-action btn-edit" onclick="enterEditMode(${product.id})" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-action btn-delete" onclick="removeItemFromVitrin(${product.id})" title="Sil"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
        elements.productList.appendChild(card);
    });
}

// --- MODERN SEPET SERVISI (CART ENGINE) ---
function addProductToCart(id) {
    const p = state.products.find(prod => prod.id === id);
    if (!p) return;

    const existingIndex = state.cart.findIndex(item => item.product.id === id);
    if (existingIndex > -1) {
        state.cart[existingIndex].quantity += 1;
    } else {
        state.cart.push({ product: p, quantity: 1 });
    }

    updateCartUIAndStorage();
    showToast(`${p.name} sepete başarıyla eklendi.`, 'success');
}

function changeCartQuantity(index, amount) {
    state.cart[index].quantity += amount;
    if (state.cart[index].quantity <= 0) {
        state.cart.splice(index, 1);
    }
    updateCartUIAndStorage();
}

function updateCartUIAndStorage() {
    localStorage.setItem('sf_cart_state', JSON.stringify(state.cart));
    
    // Sayaçları Güncelle
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    elements.cartCount.innerText = totalItems;
    elements.cartDrawerCount.innerText = totalItems;

    // Listeyi Render Et
    elements.cartItemsContainer.innerHTML = '';
    let grandTotal = 0;

    if (state.cart.length === 0) {
        elements.cartItemsContainer.innerHTML = `<p style="text-align:center; padding:3rem 0; opacity:0.4; font-size:0.9rem;">Sepetiniz şu an boş.</p>`;
    } else {
        state.cart.forEach((item, index) => {
            const rowCost = item.product.price * item.quantity;
            grandTotal += rowCost;

            const div = document.createElement('div');
            div.className = 'cart-item-card';
            div.innerHTML = `
                <div class="cart-item-meta">
                    <h4>${item.product.name}</h4>
                    <p>${item.product.price.toLocaleString('tr-TR')} TL</p>
                </div>
                <div class="quantity-controls">
                    <button class="btn-qty" onclick="changeCartQuantity(${index}, -1)">-</button>
                    <span style="font-size:0.9rem; font-weight:700;">${item.quantity}</span>
                    <button class="btn-qty" onclick="changeCartQuantity(${index}, 1)">+</button>
                </div>
            `;
            elements.cartItemsContainer.appendChild(div);
        });
    }

    elements.cartTotalPrice.innerText = `${grandTotal.toLocaleString('tr-TR')} TL`;
}

function clearWholeCart() {
    if (state.cart.length === 0) return;
    state.cart = [];
    updateCartUIAndStorage();
    showToast('Sepet tamamen boşaltıldı.', 'danger');
}

function loadCartFromStorage() {
    const saved = localStorage.getItem('sf_cart_state');
    if (saved) {
        state.cart = JSON.parse(saved);
        updateCartUIAndStorage();
    }
}

// --- VİTRİN CRUD İŞLEMLERİ ---
async function handleFormSubmit(e) {
    e.preventDefault();
    if (!elements.productForm.checkValidity()) return;

    const fallbackImg = "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500";
    const data = {
        name: elements.productName.value,
        price: parseFloat(elements.productPrice.value),
        category: elements.productCategory.value,
        image: elements.productImage.value || fallbackImg
    };

    if (state.isEditing) {
        const editId = parseInt(elements.productId.value);
        state.products = state.products.map(p => p.id === editId ? { ...p, ...data } : p);
        showToast('Ürün vitrin bilgileri güncellendi.', 'success');
        resetFormState();
    } else {
        const newId = state.products.length > 0 ? Math.max(...state.products.map(p => p.id)) + 1 : 1;
        state.products.unshift({ id: newId, ...data });
        showToast('Yeni ürün reyonlara başarıyla eklendi.', 'success');
        elements.productForm.reset();
    }

    SportsApi.saveProducts(state.products);
    renderCatalog();
}

function enterEditMode(id) {
    const p = state.products.find(prod => prod.id === id);
    if (!p) return;

    state.isEditing = true;
    elements.formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Ürünü Düzenle`;
    elements.btnSubmit.innerText = "Değişiklikleri Vitrine Bas";
    elements.btnCancel.classList.remove('hidden');

    elements.productId.value = p.id;
    elements.productName.value = p.name;
    elements.productPrice.value = p.price;
    elements.productCategory.value = p.category;
    elements.productImage.value = p.image.startsWith('http') ? p.image : '';
    
    elements.productName.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function removeItemFromVitrin(id) {
    if (!confirm('Bu ürünü mağaza portföyünden tamamen silmek istediğinize emin misiniz?')) return;
    state.products = state.products.filter(p => p.id !== id);
    SportsApi.saveProducts(state.products);
    
    // Sepette varsa oradan da temizle
    state.cart = state.cart.filter(item => item.product.id !== id);
    updateCartUIAndStorage();
    
    renderCatalog();
    showToast('Ürün vitrinden kalıcı olarak kaldırıldı.', 'danger');
}

function resetFormState() {
    state.isEditing = false;
    elements.formTitle.innerHTML = `<i class="fa-solid fa-square-plus"></i> Ürün Yönetimi`;
    elements.btnSubmit.innerText = "Vitrini Güncelle";
    elements.btnCancel.classList.add('hidden');
    elements.productForm.reset();
    elements.productId.value = '';
}

// --- TEMA VE UTILITY SİSTEMİ (DARK MODE FIX) ---
elements.themeToggle.addEventListener('click', () => {
    const current = document.body.getAttribute('data-theme');
    const target = current === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', target);
    localStorage.setItem('sf_theme_state', target);
    updateThemeIcon(target);
});

function initTheme() {
    const saved = localStorage.getItem('sf_theme_state') || 'light';
    document.body.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
}

function updateThemeIcon(theme) {
    elements.themeToggle.innerHTML = theme === 'dark' ? `<i class="fa-solid fa-sun"></i>` : `<i class="fa-solid fa-moon"></i>`;
}

function syncActiveNavbarCategory(cat) {
    document.querySelectorAll('.nav-cat-link').forEach(link => {
        if(link.getAttribute('data-category') === cat) link.classList.add('active');
        else link.classList.remove('active');
    });
}

function toggleLoading(show) {
    if(show) elements.loading.classList.remove('hidden');
    else elements.loading.classList.add('hidden');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 20);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}