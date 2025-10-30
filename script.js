/* script.js
   يحتوي على بيانات المنتجات و وظائف العرض و السلة (localStorage)
*/

const DB_KEY = 'mehran_demo_cart_v1';

/* ----- بيانات المنتجات ----- */
const PRODUCTS = [
  {
    id: 'p1',
    title: 'سماعة بلوتوث محمولة',
    price: 450.00,
    category: 'إلكترونيات',
    img: 'modern-wireless-earphones-with-case-displayed-round-podium-with-soft-shadows.jpg',
    description: 'سماعة بلوتوث صغيرة بجودة صوت جيدة و بطارية تدوم طويلاً.'
  },
  {
    id: 'p2',
    title: 'قميص قطن كلاسيك',
    price: 220.00,
    category: 'ملابس',
    img: 'close-up-flannel-shirt-detail.jpg',
    description: 'قميص قطن خفيف مناسب للصيف ومتوفر بعدة مقاسات.'
  },
  {
    id: 'p3',
    title: 'حامل هاتف مكتبي',
    price: 75.00,
    category: 'إكسسوارات',
    img: 'close-up-hand-holding-phone.jpg',
    description: 'حامل قابل للتعديل لجلع الهاتف في زاوية مريحة للمشاهدة.'
  },
  {
    id: 'p4',
    title: 'كوب سيراميك أنيق',
    price: 60.00,
    category: 'مطبخ',
    img: '11415011.png',
    description: 'كوب سيراميك تصميم عصري قابل للغسيل في غسالة الصحون.'
  },
  {
    id: 'p5',
    title: 'كتاب تطوير ذاتي',
    price: 120.00,
    category: 'كتب',
    img: 'book.jpg',
    description: 'كتاب يساعدك على تحسين الإنتاجية وبناء عادات أفضل.'
  },
  {
    id: 'p6',
    title: 'شنطة ظهر صغيرة',
    price: 340.00,
    category: 'حقائب',
    img: 'bag.jpg',
    description: 'شنطة ظهر عملية مع جيوب داخلية لحماية اللاب توب.'
  }
];

/* ----- وظائف السلة في localStorage ----- */
function getCart(){
  const raw = localStorage.getItem(DB_KEY);
  try{
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.error('خطأ في قراءة السلة من localStorage', e);
    return [];
  }
}
function saveCart(cart){
  localStorage.setItem(DB_KEY, JSON.stringify(cart));
  updateCartCountUI();
}
function addToCart(productId, qty = 1){
  const cart = getCart();
  const found = cart.find(i => i.id === productId);
  if(found){
    found.qty += qty;
  } else {
    cart.push({ id: productId, qty: qty });
  }
  saveCart(cart);
}
function removeFromCart(productId){
  let cart = getCart();
  cart = cart.filter(i => i.id !== productId);
  saveCart(cart);
}
function updateQty(productId, qty){
  const cart = getCart();
  const found = cart.find(i => i.id === productId);
  if(found){
    found.qty = qty > 0 ? qty : 0;
    if(found.qty === 0) removeFromCart(productId);
    else saveCart(cart);
  }
}
function clearCart(){
  localStorage.removeItem(DB_KEY);
  updateCartCountUI();
}

/* ----- واجهات مساعدة ----- */
function findProductById(id){
  return PRODUCTS.find(p => p.id === id);
}
function formatPrice(n){
  // تأكدنا من حساب الأرقام رقماً
  return Number(n).toFixed(2);
}
function updateCartCountUI(){
  const cart = getCart();
  const totalItems = cart.reduce((s,i)=>s+i.qty,0);
  const els = document.querySelectorAll('#cart-count');
  els.forEach(el => el.textContent = totalItems);
}

/* ----- صفحة المنتجات ----- */
function initProductsPage(){
  // populate categories
  const catSelect = document.getElementById('category-filter');
  const cats = Array.from(new Set(PRODUCTS.map(p=>p.category)));
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    catSelect.appendChild(opt);
  });

  const grid = document.getElementById('products-grid');
  const search = document.getElementById('search');
  const sort = document.getElementById('sort');

  function renderList(){
    const q = search.value.trim().toLowerCase();
    const cat = catSelect.value;
    const s = sort.value;

    let list = PRODUCTS.filter(p => {
      const matchQ = p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      const matchCat = (cat === 'all') || p.category === cat;
      return matchQ && matchCat;
    });

    if(s === 'price-asc') list.sort((a,b)=>a.price-b.price);
    if(s === 'price-desc') list.sort((a,b)=>b.price-a.price);

    grid.innerHTML = '';
    if(list.length === 0){
      grid.innerHTML = '<p class="small">لا توجد منتجات مطابقة.</p>';
      return;
    }
    list.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <img src="${p.img}" alt="${p.title}" loading="lazy" />
        <div class="card-body">
          <h4>${p.title}</h4>
          <p class="small">${p.category}</p>
          <p>${p.description.slice(0,70)}${p.description.length>70 ? '...' : ''}</p>
          <div class="price-row">
            <div>
              <strong>${formatPrice(p.price)}</strong> <span class="small">ج.م</span>
            </div>
            <div>
              <button class="btn add-btn" data-id="${p.id}">أضف إلى السلة</button>
              <a class="btn" href="product-details.html?id=${p.id}" style="background:#666;margin-left:8px">التفاصيل</a>
            </div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    // attach add-to-cart listeners
    document.querySelectorAll('.add-btn').forEach(btn=>{
      btn.addEventListener('click', e=>{
        const id = e.currentTarget.dataset.id;
        addToCart(id,1);
        animateAddToCart(e.currentTarget);
      });
    });
  }

  search.addEventListener('input', renderList);
  catSelect.addEventListener('change', renderList);
  sort.addEventListener('change', renderList);
  renderList();
}

/* simple animation when adding to cart */
function animateAddToCart(btn){
  btn.textContent = 'تم الإضافة ✓';
  setTimeout(()=> btn.textContent = 'أضف إلى السلة', 900);
  updateCartCountUI();
}

/* ----- صفحة تفاصيل المنتج ----- */
function initProductDetailsPage(){
  const container = document.getElementById('product-detail');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const p = findProductById(id);
  if(!p){
    container.innerHTML = '<p>المنتج غير موجود.</p>';
    return;
  }

  container.innerHTML = `
    <div class="img"><img src="${p.img}" alt="${p.title}" /></div>
    <div class="meta">
      <h2>${p.title}</h2>
      <p class="small">${p.category}</p>
      <p>${p.description}</p>
      <p style="margin-top:12px"><strong>السعر: ${formatPrice(p.price)} ج.م</strong></p>

      <div class="qty">
        <label>الكمية:</label>
        <button id="qty-de">-</button>
        <input id="qty-input" value="1" style="width:40px; text-align:center; padding:6px; border-radius:8px; border:1px solid #e6e9ee" />
        <button id="qty-in">+</button>
      </div>

      <div style="margin-top:8px">
        <button id="add-to-cart" class="btn">أضف إلى السلة</button>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById('qty-input');
  document.getElementById('qty-in').addEventListener('click', ()=> qtyInput.value = Number(qtyInput.value) + 1);
  document.getElementById('qty-de').addEventListener('click', ()=> { if(Number(qtyInput.value) > 1) qtyInput.value = Number(qtyInput.value) - 1; });

  document.getElementById('add-to-cart').addEventListener('click', ()=>{
    const qty = Math.max(1, parseInt(qtyInput.value) || 1);
    addToCart(p.id, qty);
    animateAddToCart(document.getElementById('add-to-cart'));
  });
}

/* ----- صفحة السلة ----- */
function initCartPage(){
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  function renderCart(){
    const cart = getCart();
    if(cart.length === 0){
      container.innerHTML = '<p class="small">السلة فارغة.</p>';
      totalEl.textContent = '0.00';
      return;
    }

    container.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
      const p = findProductById(item.id);
      if(!p) return;
      const row = document.createElement('div');
      row.className = 'cart-row';
      const subtotal = p.price * item.qty;
      total += subtotal;
      row.innerHTML = `
        <img src="${p.img}" alt="${p.title}" />
        <div class="meta">
          <h4>${p.title}</h4>
          <p class="small">${p.category}</p>
          <p>سعر الوحدة: ${formatPrice(p.price)} ج.م</p>
          <div style="margin-top:8px">
            <label>الكمية: </label>
            <button class="qty-de" data-id="${p.id}">-</button>
            <input class="qty-input" data-id="${p.id}" value="${item.qty}" style="width:44px; text-align:center;"/>
            <button class="qty-in" data-id="${p.id}">+</button>
            <button class="btn remove-item" data-id="${p.id}" style="background:#ef4444; margin-left:10px">حذف</button>
          </div>
        </div>
        <div style="min-width:110px; text-align:left">
          <strong>${formatPrice(subtotal)}</strong><div class="small">ج.م</div>
        </div>
      `;
      container.appendChild(row);
    });

    totalEl.textContent = formatPrice(total);

    // add listeners
    document.querySelectorAll('.qty-in').forEach(b=>{
      b.addEventListener('click', e=>{
        const id = e.currentTarget.dataset.id;
        const cart = getCart();
        const item = cart.find(i=>i.id===id);
        if(item){ item.qty++; saveCart(cart); renderCart(); updateCartCountUI(); }
      });
    });
    document.querySelectorAll('.qty-de').forEach(b=>{
      b.addEventListener('click', e=>{
        const id = e.currentTarget.dataset.id;
        const cart = getCart();
        const item = cart.find(i=>i.id===id);
        if(item){
          item.qty = Math.max(0, item.qty - 1);
          if(item.qty === 0) removeFromCart(id);
          else saveCart(cart);
          renderCart(); updateCartCountUI();
        }
      });
    });
    document.querySelectorAll('.qty-input').forEach(inp=>{
      inp.addEventListener('change', e=>{
        const id = e.currentTarget.dataset.id;
        const v = parseInt(e.currentTarget.value) || 1;
        updateQty(id, Math.max(0, v));
        renderCart(); updateCartCountUI();
      });
    });
    document.querySelectorAll('.remove-item').forEach(b=>{
      b.addEventListener('click', e=>{
        const id = e.currentTarget.dataset.id;
        removeFromCart(id);
        renderCart(); updateCartCountUI();
      });
    });
  }

  renderCart();

  document.getElementById('checkout-btn').addEventListener('click', ()=>{
    alert('وظيفة الدفع تجريبية — هذه مجرد واجهة. سيتم مسح السلة كعرض توضيحي.');
    clearCart();
    renderCart();
  });
}

/* ----- Utils for other pages ----- */
document.addEventListener('DOMContentLoaded', ()=>{
  // nothing here by default
});
