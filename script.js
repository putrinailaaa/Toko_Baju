// Product Data
const products = [
    {
        id: 1,
        name: 'Crop Top Pink Candy',
        category: 'crop-top',
        price: 89000,
        description: 'Crop top dengan bahan katun lembut',
        icon: '👚',
        badge: 'Terlaris'
    },
    {
        id: 2,
        name: 'Rok Mini Pink Floral',
        category: 'rok',
        price: 95000,
        description: 'Rok pendek dengan motif bunga',
        icon: '👗',
        badge: 'Baru'
    },
    {
        id: 3,
        name: 'Set Crop Top & Rok',
        category: 'set',
        price: 165000,
        description: 'Set lengkap hemat dan matching',
        icon: '👔',
        badge: 'Hemat'
    },
    {
        id: 4,
        name: 'Crop Top Lace Pink',
        category: 'crop-top',
        price: 105000,
        description: 'Crop top dengan detail renda cantik',
        icon: '👚',
        badge: null
    },
    {
        id: 5,
        name: 'Rok Plisket Pink',
        category: 'rok',
        price: 110000,
        description: 'Rok plisket dengan pinggang elastis',
        icon: '👗',
        badge: 'Terlaris'
    },
    {
        id: 6,
        name: 'Crop Top Off Shoulder',
        category: 'crop-top',
        price: 98000,
        description: 'Crop top sabrina model off shoulder',
        icon: '👚',
        badge: null
    },
    {
        id: 7,
        name: 'Set Premium Pink Rose',
        category: 'set',
        price: 185000,
        description: 'Set premium dengan detail bordir',
        icon: '👔',
        badge: 'Premium'
    },
    {
        id: 8,
        name: 'Rok A-Line Pink',
        category: 'rok',
        price: 88000,
        description: 'Rok A-line simple dan elegan',
        icon: '👗',
        badge: null
    },
    {
        id: 9,
        name: 'Crop Top Knit Pink',
        category: 'crop-top',
        price: 115000,
        description: 'Crop top rajut untuk musim sejuk',
        icon: '👚',
        badge: 'Baru'
    },
    {
        id: 10,
        name: 'Rok Denim Pink',
        category: 'rok',
        price: 125000,
        description: 'Rok denim warna pink pastel',
        icon: '👗',
        badge: null
    },
    {
        id: 11,
        name: 'Set Party Pink Glam',
        category: 'set',
        price: 195000,
        description: 'Set glamor untuk acara special',
        icon: '👔',
        badge: 'Premium'
    },
    {
        id: 12,
        name: 'Crop Top Tie Front',
        category: 'crop-top',
        price: 92000,
        description: 'Crop top dengan ikatan di depan',
        icon: '👚',
        badge: null
    }
];

// State Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentFilter = 'all';
let currentSort = 'default';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartCount();
    updateWishlistCount();
    initEventListeners();
});

// Event Listeners
function initEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Cart Toggle
    document.getElementById('cartBtn').addEventListener('click', toggleCart);
    document.getElementById('closeCart').addEventListener('click', toggleCart);

    // Wishlist Toggle
    document.getElementById('wishlistBtn').addEventListener('click', toggleWishlist);
    document.getElementById('closeWishlist').addEventListener('click', toggleWishlist);

    // Overlay
    document.getElementById('overlay').addEventListener('click', closeAllSidebars);

    // Filter Buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.category;
            renderProducts();
        });
    });

    // Sort Select
    document.getElementById('sortSelect').addEventListener('change', function() {
        currentSort = this.value;
        renderProducts();
    });

    // Checkout
    document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
    document.getElementById('closeCheckout').addEventListener('click', closeCheckout);

    // Checkout Form
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);

    // Success Modal
    document.getElementById('closeSuccess').addEventListener('click', closeSuccess);
}

// Render Products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    let filteredProducts = products;

    // Apply Filter
    if (currentFilter !== 'all') {
        filteredProducts = products.filter(p => p.category === currentFilter);
    }

    // Apply Sort
    if (currentSort === 'price-low') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-high') {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'name') {
        filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    }

    grid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.icon}
                ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
            </div>
            <div class="product-info">
                <div class="product-category">${getCategoryName(product.category)}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">Rp ${formatPrice(product.price)}</div>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Tambah
                    </button>
                    <button class="btn-wishlist ${isInWishlist(product.id) ? 'active' : ''}" onclick="toggleWishlistItem(${product.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Cart Functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartCount();
    renderCart();
    showNotification('Produk ditambahkan ke keranjang!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-shopping-cart"></i>
                <p>Keranjang belanja kosong</p>
            </div>
        `;
        cartTotal.textContent = 'Rp 0';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">${item.icon}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rp ${formatPrice(item.price)}</div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    const total = calculateTotal();
    cartTotal.textContent = `Rp ${formatPrice(total)}`;
}

function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    
    cartSidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    if (cartSidebar.classList.contains('active')) {
        renderCart();
        closeWishlist();
    }
}

// Wishlist Functions
function toggleWishlistItem(productId) {
    const index = wishlist.findIndex(id => id === productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showNotification('Dihapus dari wishlist');
    } else {
        wishlist.push(productId);
        showNotification('Ditambahkan ke wishlist!');
    }
    
    saveWishlist();
    updateWishlistCount();
    renderWishlist();
    renderProducts();
}

function isInWishlist(productId) {
    return wishlist.includes(productId);
}

function renderWishlist() {
    const wishlistItems = document.getElementById('wishlistItems');
    
    if (wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-heart"></i>
                <p>Wishlist kosong</p>
            </div>
        `;
        return;
    }

    const wishlistProducts = products.filter(p => wishlist.includes(p.id));
    
    wishlistItems.innerHTML = wishlistProducts.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">${item.icon}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rp ${formatPrice(item.price)}</div>
                <div class="cart-item-controls">
                    <button class="btn-add-cart" onclick="addToCart(${item.id})" style="margin-top: 10px; width: 100%;">
                        <i class="fas fa-shopping-cart"></i> Tambah ke Keranjang
                    </button>
                </div>
            </div>
            <button class="remove-btn" onclick="toggleWishlistItem(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function updateWishlistCount() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
}

function toggleWishlist() {
    const wishlistSidebar = document.getElementById('wishlistSidebar');
    const overlay = document.getElementById('overlay');
    
    wishlistSidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    if (wishlistSidebar.classList.contains('active')) {
        renderWishlist();
        closeCart();
    }
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function closeWishlist() {
    document.getElementById('wishlistSidebar').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function closeAllSidebars() {
    closeCart();
    closeWishlist();
}

// Checkout Functions
function openCheckout() {
    if (cart.length === 0) {
        showNotification('Keranjang belanja kosong!');
        return;
    }

    closeCart();
    
    const modal = document.getElementById('checkoutModal');
    modal.classList.add('active');
    document.getElementById('overlay').classList.add('active');
    
    renderOrderSummary();
}

function closeCheckout() {
    document.getElementById('checkoutModal').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function renderOrderSummary() {
    const orderSummary = document.getElementById('orderSummary');
    const subtotal = calculateTotal();
    const shipping = 15000;
    const total = subtotal + shipping;

    orderSummary.innerHTML = cart.map(item => `
        <div class="summary-item">
            <span>${item.name} x${item.quantity}</span>
            <span>Rp ${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    document.getElementById('summarySubtotal').textContent = `Rp ${formatPrice(subtotal)}`;
    document.getElementById('summaryShipping').textContent = `Rp ${formatPrice(shipping)}`;
    document.getElementById('summaryTotal').textContent = `Rp ${formatPrice(total)}`;
}

function handleCheckout(e) {
    e.preventDefault();
    
    const orderNumber = 'ORD-' + Date.now().toString().slice(-8);
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();
    
    // Close checkout modal
    closeCheckout();
    
    // Show success modal
    document.getElementById('orderNumber').textContent = orderNumber;
    document.getElementById('successModal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

function closeSuccess() {
    document.getElementById('successModal').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
    
    // Reset form
    document.getElementById('checkoutForm').reset();
}

// Utility Functions
function formatPrice(price) {
    return price.toLocaleString('id-ID');
}

function getCategoryName(category) {
    const categories = {
        'crop-top': 'Crop Top',
        'rok': 'Rok Pendek',
        'set': 'Set Lengkap'
    };
    return categories[category] || category;
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #FF69B4, #FFB6D9);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(255, 105, 180, 0.3);
        z-index: 4000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});