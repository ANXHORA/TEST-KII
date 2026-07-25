// ========================================
// ANXHORA Premium - Main JavaScript
// Created by ANSHPREET SINGH
// ========================================

// Initialize GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Cart State
let cart = [];
let effectsEnabled = true;

// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const effectsToggle = document.getElementById('effects-toggle');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalAmount = document.getElementById('cart-total-amount');
const cartCount = document.querySelector('.cart-count');
const inquiryForm = document.getElementById('inquiry-form');
const body = document.body;

// Theme Toggle
themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-theme');
    body.classList.toggle('light-theme');
    
    const icon = themeToggle.querySelector('i');
    if (body.classList.contains('light-theme')) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
    
    // Update 3D scene colors
    updateSceneColors();
});

// Effects Toggle
effectsToggle.addEventListener('click', () => {
    effectsEnabled = !effectsEnabled;
    body.classList.toggle('no-effects');
    
    const icon = effectsToggle.querySelector('i');
    if (effectsEnabled) {
        icon.classList.remove('fa-slash');
        startCursorEffect();
    } else {
        icon.classList.add('fa-slash');
        stopCursorEffect();
    }
});

// Custom Cursor
const cursorDot = document.getElementById('cursor-dot');
const cursorFollower = document.getElementById('cursor-follower');

function startCursorEffect() {
    document.addEventListener('mousemove', (e) => {
        cursorDot.style.left = e.clientX + 'px';
        cursorDot.style.top = e.clientY + 'px';
        
        setTimeout(() => {
            cursorFollower.style.left = e.clientX + 'px';
            cursorFollower.style.top = e.clientY + 'px';
        }, 50);
    });
}

function stopCursorEffect() {
    // Cursor will be hidden via CSS class
}

// Initialize cursor effect
startCursorEffect();

// Cart Functions
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    
    updateCart();
    showNotification(`${name} added to cart!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    // Update cart count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalCount;
    
    // Update cart items display
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotalAmount.textContent = '₹0';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>₹${item.price.toLocaleString()} x ${item.quantity}</p>
                </div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
        
        // Update total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalAmount.textContent = `₹${total.toLocaleString()}`;
    }
    
    // Save to localStorage
    localStorage.setItem('anxhora_cart', JSON.stringify(cart));
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Cart Modal
cartBtn.addEventListener('click', () => openModal('cart-modal'));

// Membership Selection
function selectMembership(plan, price) {
    addToCart(`membership_${plan}`, `${plan} Membership`, price);
    showNotification(`${plan} membership selected!`);
}

// Inquiry Form
inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(inquiryForm);
    const data = Object.fromEntries(formData);
    
    // Store inquiry in localStorage for admin panel
    const inquiries = JSON.parse(localStorage.getItem('anxhora_inquiries') || '[]');
    inquiries.push({
        ...data,
        id: Date.now(),
        date: new Date().toISOString(),
        status: 'pending'
    });
    localStorage.setItem('anxhora_inquiries', JSON.stringify(inquiries));
    
    showNotification('Thank you! Your inquiry has been submitted.');
    inquiryForm.reset();
});

// Notification System
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--accent-gradient);
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
    .btn-remove {
        background: #ff4757;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    .btn-remove:hover {
        background: #ff6b81;
        transform: scale(1.1);
    }
`;
document.head.appendChild(style);

// Load cart from localStorage
const savedCart = localStorage.getItem('anxhora_cart');
if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCart();
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'var(--card-bg)';
        navbar.style.boxShadow = '0 5px 20px var(--shadow-color)';
    } else {
        navbar.style.background = 'var(--card-bg)';
        navbar.style.boxShadow = 'none';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.product-card, .membership-card, .stat-card, .info-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});

// Console credit
console.log('%c ANXHORA Premium ', 'background: linear-gradient(135deg, #ffd700, #ff6b35); color: white; font-size: 20px; padding: 10px 20px; border-radius: 5px;');
console.log('%c Created by ANSHPREET SINGH ', 'background: #1a1a2e; color: #ffd700; font-size: 14px; padding: 5px 10px; border-radius: 3px;');
