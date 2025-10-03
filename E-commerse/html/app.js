/* app.js
   Shared JS to simulate products, cart, C2C listings, B2B quotes, C2B jobs & services.
   Uses localStorage for persistence in the browser.
*/

const STORAGE_KEYS = {
  CART: 'um_cart_v1',
  PRODUCTS: 'um_products_v1',
  C2C: 'um_c2c_v1',
  ORDERS: 'um_orders_v1',
  BULK: 'um_bulk_v1',
  QUOTES: 'um_quotes_v1',
  JOBS: 'um_jobs_v1',
  SERVICES: 'um_services_v1'
};

function getLS(k, def){ try{ const v = localStorage.getItem(k); return v?JSON.parse(v):def }catch(e){return def} }
function setLS(k,v){ localStorage.setItem(k, JSON.stringify(v)) }

// ---- initialize demo data if missing ----
function seedDemoData(){
  if(!getLS(STORAGE_KEYS.PRODUCTS, null)){
    const demo = [
      {id:'P101',title:'Wireless Headphones',price:2499,stock:50,desc:'Comfortable,long battery',category:'Electronics'},
      {id:'P102',title:'Smartwatch Pro',price:4999,stock:30,desc:'Health tracking & calls',category:'Wearables'},
      {id:'P103',title:'Laptop Sleeve 13"',price:799,stock:120,desc:'Water-resistant sleeve',category:'Accessories'},
      {id:'P104',title:'Ergonomic Mouse',price:1299,stock:200,desc:'Quiet clicks',category:'Peripherals'}
    ];
    setLS(STORAGE_KEYS.PRODUCTS, demo);
  }
  if(!getLS(STORAGE_KEYS.C2C, null)){
    setLS(STORAGE_KEYS.C2C, []);
  }
  if(!getLS(STORAGE_KEYS.ORDERS, null)){
    setLS(STORAGE_KEYS.ORDERS, []);
  }
  if(!getLS(STORAGE_KEYS.BULK, null)){
    setLS(STORAGE_KEYS.BULK, []);
  }
  if(!getLS(STORAGE_KEYS.QUOTES, null)){
    setLS(STORAGE_KEYS.QUOTES, []);
  }
  if(!getLS(STORAGE_KEYS.JOBS, null)){
    setLS(STORAGE_KEYS.JOBS, []);
  }
  if(!getLS(STORAGE_KEYS.SERVICES, null)){
    setLS(STORAGE_KEYS.SERVICES, []);
  }
  if(!getLS(STORAGE_KEYS.CART, null)){
    setLS(STORAGE_KEYS.CART, []);
  }
}
seedDemoData();

// ---- Utilities to render elements ----
function el(tag, text, cls){ const e = document.createElement(tag); if(text) e.textContent = text; if(cls) e.className = cls; return e; }

// ---- B2C rendering ----
function renderB2CProducts(){
  const container = document.getElementById('b2c-products');
  if(!container) return;
  const products = getLS(STORAGE_KEYS.PRODUCTS, []);
  container.innerHTML = '';
  products.forEach(p=>{
    const card = el('div','', 'product-card');
    const title = el('h4', p.title);
    const desc = el('div', p.desc, 'product-meta');
    const price = el('div', '₹ ' + p.price, 'product-price');
    const meta = el('div', `In stock: ${p.stock}`, 'product-meta');
    const add = el('button','Add to cart','btn');
    add.style.marginTop = '8px';
    add.onclick = ()=> addToCart({id:p.id,title:p.title,price:p.price,qty:1});
    card.appendChild(title); card.appendChild(desc); card.appendChild(price); card.appendChild(meta); card.appendChild(add);
    container.appendChild(card);
  });
  // update landing page stats if present
  const tp = document.getElementById('total-products');
  if(tp) tp.textContent = products.length;
}

// ---- B2B rendering ----
function renderB2BProducts(){
  const container = document.getElementById('b2b-products');
  if(!container) return;
  const products = getLS(STORAGE_KEYS.PRODUCTS, []);
  container.innerHTML = '';
  products.forEach(p=>{
    const card = el('div','', 'card');
    const title = el('h4', p.title);
    const price = el('div', `Retail: ₹${p.price} | Wholesale (50+): ₹${Math.round(p.price*0.85)}`, 'product-meta');
    const req = el('button','Request Quote','btn');
    req.onclick = ()=> {
      document.querySelector('input[name="productId"]').value = p.id;
      window.scrollTo({top:document.getElementById('bulk-form').offsetTop-20, behavior:'smooth'});
    };
    card.appendChild(title); card.appendChild(price); card.appendChild(req);
    container.appendChild(card);
  });
}

// ---- Cart functions ----
function getCart(){ return getLS(STORAGE_KEYS.CART, []) }
function saveCart(c){ setLS(STORAGE_KEYS.CART, c); updateCartUI() }

function addToCart(item){
  const cart = getCart();
  const existing = cart.find(i=>i.id===item.id);
  if(existing) existing.qty += item.qty;
  else cart.push(item);
  saveCart(cart);
  showToast('Added to cart');
}

function removeFromCart(id){
  const cart = getCart().filter(i=>i.id!==id);
  saveCart(cart);
}

function clearCart(){
  saveCart([]);
  showToast('Cart cleared');
}

function placeOrderFromCart(){
  const cart = getCart();
  if(!cart.length){ showToast('Cart empty'); return; }
  const orders = getLS(STORAGE_KEYS.ORDERS, []);
  const order = { id:'O'+Date.now(), items:cart, total: cart.reduce((s,i)=>s+i.price*i.qty,0), created:new Date().toISOString(), type:'B2C' };
  orders.push(order);
  setLS(STORAGE_KEYS.ORDERS, orders);
  clearCart();
  showToast('Order placed — simulated');
  // reflect on UI
  if(document.getElementById('checkout-msg')) document.getElementById('checkout-msg').textContent = 'Order placed. Order ID: ' + order.id;
}

function renderCartUI(){
  const listEl = document.getElementById('cart-items');
  if(!listEl) return;
  const cart = getCart();
  listEl.innerHTML = '';
  if(!cart.length){ listEl.textContent = 'Cart is empty.'; return; }
  cart.forEach(i=>{
    const row = el('div','', 'product-card');
    row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center';
    row.innerHTML = `<div><strong>${i.title}</strong><div class="muted">₹${i.price} × ${i.qty}</div></div>`;
    const remove = el('button','Remove','btn');
    remove.onclick = ()=> { removeFromCart(i.id); renderCartUI(); };
    row.appendChild(remove);
    listEl.appendChild(row);
  });
  document.getElementById('checkout-btn')?.addEventListener('click', ()=> placeOrderFromCart());
  document.getElementById('clear-cart')?.addEventListener('click', ()=> { clearCart(); renderCartUI();});
  updateCartUI();
}

function updateCartUI(){
  const count = getCart().reduce((s,i)=>s+i.qty,0);
  const el1 = document.getElementById('cart-count');
  if(el1) el1.textContent = count;
  const el2 = document.getElementById('cart-count-2');
  if(el2) el2.textContent = count;
  const el3 = document.getElementById('cart-count-b2c');
  if(el3) el3.textContent = count;
}

// ---- C2C functions ----
function getC2C(){ return getLS(STORAGE_KEYS.C2C, []) }
function addC2CListing(item){
  const arr = getC2C();
  arr.unshift(item);
  setLS(STORAGE_KEYS.C2C, arr);
  updateLandingCounts();
}
function renderC2CListings(){
  const container = document.getElementById('c2c-listings');
  if(!container) return;
  const arr = getC2C();
  container.innerHTML = '';
  if(!arr.length) container.textContent = 'No listings yet.';
  arr.forEach(item=>{
    const card = el('div','', 'product-card');
    const title = el('h4', item.title);
    const seller = el('div', `Seller: ${item.seller}`, 'product-meta');
    const desc = el('div', item.desc || '', 'product-meta');
    const price = el('div', `₹${item.price}`, 'product-price');
    const buy = el('button','Buy','btn primary');
    buy.onclick = ()=> {
      // create an order
      const orders = getLS(STORAGE_KEYS.ORDERS, []);
      const order = { id:'O'+Date.now(), items:[{id:item.id,title:item.title,price:item.price,qty:1}], total:item.price, created:new Date().toISOString(), type:'C2C', seller:item.seller };
      orders.push(order);
      setLS(STORAGE_KEYS.ORDERS, orders);
      showToast('Purchased (simulated). Order ID: ' + order.id);
      renderC2COrders();
    };
    card.appendChild(title); card.appendChild(seller); card.appendChild(desc); card.appendChild(price); card.appendChild(buy);
    container.appendChild(card);
  });
  updateLandingCounts();
}
function renderC2COrders(){
  const el = document.getElementById('c2c-orders');
  if(!el) return;
  const orders = getLS(STORAGE_KEYS.ORDERS, []);
  const c2c = orders.filter(o=>o.type==='C2C');
  if(!c2c.length){ el.textContent = 'No orders yet.'; return;}
  el.innerHTML = '';
  c2c.forEach(o=>{
    const d = el.appendChild(document.createElement('div'));
    d.className = 'muted';
    d.textContent = `${o.id} — ₹${o.total} — ${new Date(o.created).toLocaleString()}`;
  });
}

// ---- B2B bulk requests ----
function saveBulkRequest(req){
  const arr = getLS(STORAGE_KEYS.BULK, []);
  arr.unshift(req);
  setLS(STORAGE_KEYS.BULK, arr);
  // create a simulated quote from vendor
  const quotes = getLS(STORAGE_KEYS.QUOTES, []);
  const q = { id:'Q'+Date.now(), requestId: req.id, productId:req.productId, approvedPrice: Math.round((Math.random()*0.2+0.8)*1000)/1000 *  (Math.random()*1000+1000), qty:req.qty, created:new Date().toISOString() };
  quotes.unshift(q);
  setLS(STORAGE_KEYS.QUOTES, quotes);
}

function renderQuotes(){
  const el = document.getElementById('quotes-list');
  if(!el) return;
  const quotes = getLS(STORAGE_KEYS.QUOTES, []);
  if(!quotes.length){ el.textContent = 'No quotes.'; return; }
  el.innerHTML = '';
  quotes.forEach(q=>{
    const d = el.appendChild(document.createElement('div'));
    d.className = 'muted';
    d.textContent = `${q.id} — Product ${q.productId} — Qty ${q.qty} — Suggested price: ₹${Math.round(q.approvedPrice)} — ${new Date(q.created).toLocaleString()}`;
  });
}

// ---- C2B jobs & services ----
function addJob(j){ const arr = getLS(STORAGE_KEYS.JOBS, []); arr.unshift(j); setLS(STORAGE_KEYS.JOBS,arr); renderJobs(); updateLandingCounts();}
function getJobs(){ return getLS(STORAGE_KEYS.JOBS,[]) }
function renderJobs(){
  const el = document.getElementById('jobs-list');
  if(!el) return;
  const arr = getJobs();
  el.innerHTML = '';
  if(!arr.length) el.textContent = 'No open jobs.';
  arr.forEach(j=>{
    const card = el.appendChild(document.createElement('div'));
    card.className = 'card';
    const title = card.appendChild(document.createElement('h4'));
    title.textContent = j.title;
    const meta = card.appendChild(document.createElement('div'));
    meta.className = 'muted';
    meta.textContent = `${j.company} | Budget: ${j.budget || 'N/A'}`;
    const desc = card.appendChild(document.createElement('div'));
    desc.textContent = j.desc;
    const apply = card.appendChild(document.createElement('button'));
    apply.className = 'btn';
    apply.textContent = 'Apply (simulate)';
    apply.onclick = ()=> {
      showToast('Applied (simulated). Vendor will contact business.');
    };
  });
}

function addService(s){ const arr = getLS(STORAGE_KEYS.SERVICES, []); arr.unshift(s); setLS(STORAGE_KEYS.SERVICES,arr); renderServices(); updateLandingCounts();}
function renderServices(){
  const el = document.getElementById('services-list');
  if(!el) return;
  const arr = getLS(STORAGE_KEYS.SERVICES, []);
  el.innerHTML = '';
  if(!arr.length) el.textContent = 'No services.';
  arr.forEach(s=>{
    const card = el.appendChild(document.createElement('div'));
    card.className = 'product-card';
    const title = card.appendChild(document.createElement('h4')); title.textContent = s.title;
    const meta = card.appendChild(document.createElement('div')); meta.className = 'muted'; meta.textContent = `${s.freelancer} — ₹${s.rate}`;
    const desc = card.appendChild(document.createElement('div')); desc.className = 'product-meta'; desc.textContent = s.desc;
    const hire = card.appendChild(document.createElement('button')); hire.className='btn primary'; hire.textContent='Hire';
    hire.onclick = ()=> {
      const orders = getLS(STORAGE_KEYS.ORDERS,[]);
      const order = {id:'O'+Date.now(), items:[{id:s.id,title:s.title,price:s.rate,qty:1}], total:s.rate, created:new Date().toISOString(), type:'C2B', vendor:s.freelancer};
      orders.push(order); setLS(STORAGE_KEYS.ORDERS,orders);
      showToast('Service hired (simulated). Order ID: ' + order.id);
    };
  });
}

// ---- Orders ----
function getOrders(){ return getLS(STORAGE_KEYS.ORDERS,[]) }

// ---- Helpers ----
function showToast(msg){
  // simple top-right toast
  const t = document.createElement('div'); t.textContent = msg;
  t.style.position='fixed'; t.style.right='18px'; t.style.bottom='18px'; t.style.background='rgba(11,103,255,0.95)'; t.style.color='#fff';
  t.style.padding='10px 14px'; t.style.borderRadius='10px'; t.style.boxShadow='0 10px 30px rgba(11,103,255,0.18)';
  document.body.appendChild(t);
  setTimeout(()=> { t.style.transition='opacity 400ms'; t.style.opacity=0; setTimeout(()=>t.remove(),400) }, 2200);
}

function updateLandingCounts(){
  const totalProd = getLS(STORAGE_KEYS.PRODUCTS,[]).length;
  const totalC2C = getLS(STORAGE_KEYS.C2C,[]).length;
  const totalSvc = getLS(STORAGE_KEYS.SERVICES,[]).length;
  const t1 = document.getElementById('total-products'); if(t1) t1.textContent = totalProd;
  const t2 = document.getElementById('total-listings'); if(t2) t2.textContent = totalC2C;
  const t3 = document.getElementById('total-services'); if(t3) t3.textContent = totalSvc;
}

// initial UI updates
renderB2CProducts();
renderCartUI();
renderC2CListings();
renderC2COrders();
renderQuotes();
renderJobs();
renderServices();
updateLandingCounts();
function submitOrder(event) {
  event.preventDefault();
  alert("✅ Your order has been placed successfully!");
  // clear cart after order
  localStorage.removeItem("cart");
  // close modal
  const modal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
  modal.hide();
  updateCartCount();
}

let cart = [];

function addToCart(name, price){
  cart.push({name, price});
  alert(name + " added to cart!");
  document.getElementById('cartCount').textContent = cart.length;
  updateCart();
}

function toggleCart(){
  document.getElementById('cartSidebar').classList.toggle('open');
  updateCart();
}

function updateCart(){
  const cartItems = document.getElementById('cartItems');
  cartItems.innerHTML = '';
  cart.forEach((item,index)=>{
    let li = document.createElement('li');
    li.className = 'd-flex justify-content-between mb-2';
    li.innerHTML = `${item.name} - ₹${item.price} <button class="btn btn-sm btn-danger" onclick="removeCartItem(${index})">Remove</button>`;
    cartItems.appendChild(li);
  });
}

function removeCartItem(index){
  cart.splice(index,1);
  updateCart();
  document.getElementById('cartCount').textContent = cart.length;
}

function selectProduct(name, price){
  document.getElementById('selectedProductText').textContent = name + " — ₹" + price;
  document.getElementById('selectedProductName').value = name;
  document.getElementById('selectedProductPrice').value = price;
  new bootstrap.Modal(document.getElementById('orderModal')).show();
}

function openCartOrderModal(){
  if(cart.length===0){
    alert("Cart is empty!");
    return;
  }
  let summary = cart.map(item=>`${item.name} - ₹${item.price}`).join('\n');
  document.getElementById('selectedProductText').textContent = summary;
  document.getElementById('selectedProductName').value = "Multiple Products";
  document.getElementById('selectedProductPrice').value = cart.reduce((sum,i)=>sum+i.price,0);
  new bootstrap.Modal(document.getElementById('orderModal')).show();
}

function submitOrder(e){
  e.preventDefault();
  let name = document.getElementById('selectedProductName').value;
  alert(`✅ Order for ${name} confirmed!`);
  cart=[];
  updateCart();
  document.getElementById('orderForm').reset();
  bootstrap.Modal.getInstance(document.getElementById('orderModal')).hide();
  document.getElementById('cartCount').textContent = cart.length;
}
function filterProducts() {
  let input = document.getElementById("searchBar").value.toLowerCase();
  let products = document.querySelectorAll(".product-card");

  products.forEach(product => {
    let title = product.querySelector(".card-title").innerText.toLowerCase();
    if (title.includes(input)) {
      product.style.display = "block";
    } else {
      product.style.display = "none";
    }
  });
}
