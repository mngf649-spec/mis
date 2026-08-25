/**
 * STITCH LUXURY PERSIAN INTERACTIVE ENGINE
 * Pure Vanilla JavaScript - Ready for Instant GitHub Pages Deployment
 */

// Configuration
const TELEGRAM_ADMIN_USERNAME = "stitch_atelier"; // Your Telegram handle / channel / bot
const BRAND_NAME_FA = "استیچ | استودیو خیاطی و مد لوکس";

// State
let cart = JSON.parse(localStorage.getItem('stitch_cart') || '[]');

// Utility: Persian Number Formatter
function toPersianDigits(n) {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return n.toString().replace(/\d/g, x => farsiDigits[x]);
}

function formatPricePersian(amount) {
  const formatted = amount.toLocaleString('en-US');
  return toPersianDigits(formatted) + ' تومان';
}

// Toast Notification
function showToast(message, type = 'gold') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = 'toast glass-panel';
  toast.innerHTML = `
    <span style="color: ${type === 'gold' ? '#d4af37' : '#38bdf8'}; font-size: 1.2rem;">✦</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Cart System
function saveCart() {
  localStorage.setItem('stitch_cart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId, size = null, color = null) {
  const product = STITCH_PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  
  const selectedSize = size || product.sizes[0];
  const selectedColor = color || product.colors[0];
  
  const existingIndex = cart.findIndex(item => item.id === productId && item.size === selectedSize && item.color === selectedColor);
  
  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    });
  }
  
  saveCart();
  showToast(`«${product.title}» به سبد سفارشات شما اضافه شد.`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
}

function updateCartUI() {
  const countBadges = document.querySelectorAll('.cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  countBadges.forEach(badge => {
    badge.textContent = toPersianDigits(totalItems);
  });
  
  const cartList = document.querySelector('.cart-items-list');
  const cartTotalPriceEl = document.querySelector('.cart-total-price');
  
  if (cartList) {
    if (cart.length === 0) {
      cartList.innerHTML = `
        <div style="text-align: center; padding: 40px 10px; color: var(--text-secondary);">
          <div style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.5;">🛍️</div>
          <p>سبد سفارشات شما در حال حاضر خالی است.</p>
        </div>
      `;
    } else {
      cartList.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" />
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">
              سایز: ${item.size} | رنگ: ${item.color} | تعداد: ${toPersianDigits(item.quantity)}
            </div>
            <div class="cart-item-price">${formatPricePersian(item.price * item.quantity)}</div>
          </div>
          <button onclick="removeFromCart(${index})" class="btn-icon" style="width: 32px; height: 32px; color: #ef4444;" title="حذف">
            ✕
          </button>
        </div>
      `).join('');
    }
  }
  
  if (cartTotalPriceEl) {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPriceEl.textContent = formatPricePersian(total);
  }
}

// Telegram Direct Order Link Generator
function openTelegramDirectOrder(productId) {
  const product = STITCH_PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  
  const msg = `👑 سفارش محصول از وب‌سایت استیچ (STITCH LUXURY)
━━━━━━━━━━━━━━━━━━
🛍 نام محصول: ${product.title}
🔖 کد محصول: ${product.id}
💰 قیمت واحد: ${product.priceFormatted}
🏷 دسته‌بندی: ${product.categoryLabel}
━━━━━━━━━━━━━━━━━━
لطفاً جهت هماهنگی سایز، تاییدیه پیش‌فاکتور و زمان ارسال راهنمایی بفرمایید.`;

  const encodedMsg = encodeURIComponent(msg);
  const telegramUrl = `https://t.me/${TELEGRAM_ADMIN_USERNAME}?text=${encodedMsg}`;
  window.open(telegramUrl, '_blank');
}

function checkoutCartViaTelegram() {
  if (cart.length === 0) {
    showToast('سبد سفارشات شما خالی است.', 'blue');
    return;
  }
  
  let itemsText = '';
  let grandTotal = 0;
  
  cart.forEach((item, idx) => {
    const itemTotal = item.price * item.quantity;
    grandTotal += itemTotal;
    itemsText += `\n${idx + 1}. ${item.title}\n   سایز: ${item.size} | رنگ: ${item.color} | تعداد: ${item.quantity} عدد\n   مبلغ: ${formatPricePersian(itemTotal)}\n`;
  });
  
  const msg = `👑 ثبت سفارش کامل از سبد خرید وب‌سایت استیچ
━━━━━━━━━━━━━━━━━━
اقلام سفارش داده شده:${itemsText}
━━━━━━━━━━━━━━━━━━
💎 جمع کل سفارش: ${formatPricePersian(grandTotal)}
━━━━━━━━━━━━━━━━━━
لطفاً اطلاعات پرداخت و هماهنگی ارسال را برای من ارسال نمایید.`;

  const encodedMsg = encodeURIComponent(msg);
  const telegramUrl = `https://t.me/${TELEGRAM_ADMIN_USERNAME}?text=${encodedMsg}`;
  window.open(telegramUrl, '_blank');
}

// Drawer Toggles
function toggleCartDrawer(show = null) {
  const drawer = document.querySelector('.cart-drawer');
  const backdrop = document.querySelector('.drawer-backdrop');
  if (!drawer) return;
  
  const isOpen = show !== null ? show : !drawer.classList.contains('open');
  if (isOpen) {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('active');
  } else {
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
  }
}

function toggleMobileMenu(show = null) {
  const drawer = document.querySelector('.mobile-nav-drawer');
  const backdrop = document.querySelector('.drawer-backdrop');
  if (!drawer) return;
  
  const isOpen = show !== null ? show : !drawer.classList.contains('open');
  if (isOpen) {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('active');
  } else {
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
  }
}

// Quick View Modal
function openQuickView(productId) {
  const product = STITCH_PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  
  let modalBackdrop = document.querySelector('.modal-backdrop');
  if (!modalBackdrop) {
    modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'modal-backdrop';
    modalBackdrop.onclick = (e) => {
      if (e.target === modalBackdrop) closeQuickView();
    };
    document.body.appendChild(modalBackdrop);
  }
  
  modalBackdrop.innerHTML = `
    <div class="modal-box glass-panel" onclick="event.stopPropagation()">
      <div class="modal-grid">
        <img src="${product.image}" alt="${product.title}" class="modal-image" />
        <div class="modal-details">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span class="badge badge-${product.badgeType}">${product.badge}</span>
              <button onclick="closeQuickView()" class="btn-icon" style="width: 32px; height: 32px;">✕</button>
            </div>
            <h3 style="font-size: 1.4rem; font-weight: 800; margin-bottom: 8px;">${product.title}</h3>
            <div style="font-size: 0.85rem; color: var(--gold-primary); margin-bottom: 14px;">${product.categoryLabel}</div>
            <p style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.6; margin-bottom: 20px;">${product.description}</p>
            
            <div style="margin-bottom: 16px;">
              <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">مشخصات فنی:</div>
              <ul style="font-size: 0.85rem; color: var(--text-secondary); list-style: disc; padding-right: 18px;">
                ${product.specs.map(s => `<li>${s}</li>`).join('')}
              </ul>
            </div>
            
            <div style="margin-bottom: 16px;">
              <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">سایزهای در دسترس:</div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                ${product.sizes.map((s, i) => `<span class="badge" style="background: rgba(255,255,255,0.06); border: 1px solid var(--border-glass);">${s}</span>`).join('')}
              </div>
            </div>
          </div>
          
          <div style="padding-top: 20px; border-top: 1px solid var(--border-glass); display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: var(--text-secondary);">قیمت رسمی:</span>
              <span style="font-size: 1.3rem; font-weight: 800; color: var(--gold-light);">${product.priceFormatted}</span>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <button onclick="addToCart('${product.id}'); closeQuickView();" class="btn btn-outline">
                🛒 افزودن به سبد
              </button>
              <button onclick="openTelegramDirectOrder('${product.id}')" class="btn btn-telegram">
                ✈ سفارش مستقیم تلگرام
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  modalBackdrop.classList.add('active');
}

function closeQuickView() {
  const modalBackdrop = document.querySelector('.modal-backdrop');
  if (modalBackdrop) modalBackdrop.classList.remove('active');
}

// Product Rendering for Grid
function renderProducts(filterCategory = 'all', searchQuery = '') {
  const grid = document.querySelector('.products-grid');
  if (!grid) return;
  
  let list = STITCH_PRODUCTS;
  
  if (filterCategory !== 'all') {
    list = list.filter(p => p.category === filterCategory);
  }
  
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    list = list.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q));
  }
  
  if (list.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;" class="glass-panel">
        <p style="color: var(--text-secondary); font-size: 1.1rem;">هیچ محصولی با معیارهای جستجوی شما یافت نشد.</p>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = list.map(product => `
    <div class="product-card glass-panel">
      <div class="product-image-container">
        <img src="${product.image}" alt="${product.title}" loading="lazy" />
        <div class="product-badge-overlay">
          <span class="badge badge-${product.badgeType}">${product.badge}</span>
        </div>
        <div class="product-quick-actions">
          <button onclick="openQuickView('${product.id}')" class="btn btn-outline btn-sm" style="flex: 1; backdrop-filter: blur(8px); background: rgba(15,23,42,0.85);">
            مشاهده سریع
          </button>
          <button onclick="openTelegramDirectOrder('${product.id}')" class="btn btn-telegram btn-sm" style="flex: 1;" title="سفارش تلگرام">
            سفارش تلگرام
          </button>
        </div>
      </div>
      <div class="product-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <div class="product-price">${product.priceFormatted}</div>
          <button onclick="addToCart('${product.id}')" class="btn-icon" title="افزودن به سبد">
            🛒
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Custom Order Telegram Form Handler (Contact Screen)
function handleCustomOrderSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.customerName.value;
  const phone = form.customerPhone.value;
  const category = form.orderCategory.value;
  const fabric = form.fabricType.value;
  const details = form.orderNotes.value;
  const delivery = form.deliverySpeed.value;
  
  const msg = `👑 ثبت سفارش دوخت اختصاصی - استودیو استیچ
━━━━━━━━━━━━━━━━━━
👤 نام و نام‌خانوادگی: ${name}
📞 شماره تماس: ${phone}
🏷 نوع سفارش: ${category}
🧵 پارچه مدنظر: ${fabric}
⚡ اولویت تحویل: ${delivery}
━━━━━━━━━━━━━━━━━━
📝 توضیحات و سایزها:
${details || 'توضیحاتی ثبت نشده'}
━━━━━━━━━━━━━━━━━━
لطفاً جهت هماهنگی وقت پرو حضوری یا ارسال نمونه پارچه اقدام فرمایید.`;

  const encodedMsg = encodeURIComponent(msg);
  const telegramUrl = `https://t.me/${TELEGRAM_ADMIN_USERNAME}?text=${encodedMsg}`;
  window.open(telegramUrl, '_blank');
  showToast('در حال انتقال به تلگرام جهت نهایی‌سازی سفارش اختصاصی...');
}

// Accordion Toggles
function initAccordions() {
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });
}

// DOM Initialization
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  initAccordions();
  
  // Close drawers when clicking backdrop
  const backdrop = document.querySelector('.drawer-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      toggleCartDrawer(false);
      toggleMobileMenu(false);
    });
  }
  
  // If product grid is on page
  const grid = document.querySelector('.products-grid');
  if (grid) {
    renderProducts();
    
    // Filter chips
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const category = chip.getAttribute('data-category') || 'all';
        const searchInput = document.querySelector('#productSearch');
        renderProducts(category, searchInput ? searchInput.value : '');
      });
    });
    
    // Search input
    const searchInput = document.querySelector('#productSearch');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const activeChip = document.querySelector('.filter-chip.active');
        const category = activeChip ? activeChip.getAttribute('data-category') : 'all';
        renderProducts(category, e.target.value);
      });
    }
  }
});
