const products = [
  {id:1,name:"Campus Notebook",category:"Stationery",price:149,emoji:"📓",desc:"A5 ruled notebook",badge:"Bestseller"},
  {id:2,name:"Study Planner",category:"Stationery",price:99,emoji:"🗓️",desc:"Plan your semester",badge:"New"},
  {id:3,name:"Premium Pens",category:"Stationery",price:129,emoji:"🖊️",desc:"Pack of 5 smooth pens",badge:"Popular"},
  {id:4,name:"Data Structures Book",category:"Books",price:499,emoji:"📘",desc:"DSA learning guide",badge:"Student Pick"},
  {id:5,name:"C Programming",category:"Books",price:349,emoji:"📗",desc:"Beginner-friendly guide",badge:"Popular"},
  {id:6,name:"USB-C Hub",category:"Gadgets",price:699,emoji:"🔌",desc:"4-in-1 connectivity",badge:"New"},
  {id:7,name:"Wireless Mouse",category:"Gadgets",price:599,emoji:"🖱️",desc:"Silent click mouse",badge:"Deal"},
  {id:8,name:"Laptop Stand",category:"Gadgets",price:799,emoji:"💻",desc:"Adjustable aluminum stand",badge:"Popular"},
  {id:9,name:"College Backpack",category:"Lifestyle",price:899,emoji:"🎒",desc:"Water-resistant backpack",badge:"Bestseller"},
  {id:10,name:"Campus Bottle",category:"Lifestyle",price:299,emoji:"🥤",desc:"750ml reusable bottle",badge:"Eco"},
  {id:11,name:"ID Card Holder",category:"Lifestyle",price:79,emoji:"🪪",desc:"Simple durable holder",badge:"Budget"},
  {id:12,name:"Desk Organizer",category:"Lifestyle",price:249,emoji:"🗂️",desc:"Keep your desk tidy",badge:"New"}
];

let cart = JSON.parse(localStorage.getItem("campusCart") || "[]");
let activeCategory = "All";

const grid = document.getElementById("productGrid");
const empty = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

function money(n){ return "₹" + n.toLocaleString("en-IN"); }

function renderProducts(){
  const term = searchInput.value.toLowerCase().trim();
  const filtered = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term))
  );
  grid.innerHTML = filtered.map(p => `
    <article class="product">
      <div class="product-img"><span class="badge">${p.badge}</span>${p.emoji}</div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-row">
          <span class="price">${money(p.price)}</span>
          <button class="add" data-id="${p.id}">+ Add</button>
        </div>
      </div>
    </article>
  `).join("");
  empty.hidden = filtered.length !== 0;
}

function saveCart(){
  localStorage.setItem("campusCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id){
  const item = cart.find(x => x.id === id);
  if(item) item.qty++;
  else cart.push({id, qty:1});
  saveCart();
  showToast("Added to cart ✓");
}

function changeQty(id, delta){
  const item = cart.find(x => x.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
}

function renderCart(){
  const count = cart.reduce((sum,x)=>sum+x.qty,0);
  document.getElementById("cartCount").textContent = count;

  const items = document.getElementById("cartItems");
  if(cart.length === 0){
    items.innerHTML = `<div class="empty"><div>🛒</div><h3>Your cart is empty</h3><p>Add something you like from the store.</p></div>`;
  } else {
    items.innerHTML = cart.map(item => {
      const p = products.find(x=>x.id===item.id);
      return `<div class="cart-item">
        <div class="cart-emoji">${p.emoji}</div>
        <div><h4>${p.name}</h4><small>${money(p.price)} each</small>
          <div class="qty">
            <button onclick="changeQty(${p.id},-1)">−</button><b>${item.qty}</b><button onclick="changeQty(${p.id},1)">+</button>
          </div>
        </div>
        <div><strong>${money(p.price*item.qty)}</strong><br><button class="remove" onclick="changeQty(${p.id},-${item.qty})">Remove</button></div>
      </div>`;
    }).join("");
  }

  const total = cart.reduce((sum,item)=>{
    const p=products.find(x=>x.id===item.id); return sum+p.price*item.qty;
  },0);
  document.getElementById("subtotal").textContent = money(total);
  document.getElementById("shippingText").textContent = total ? (total >= 999 ? "Free campus delivery included." : "Campus delivery: free for orders above ₹999.") : "Add products to start your order.";
  document.getElementById("checkoutBtn").disabled = !cart.length;
  document.getElementById("modalTotal").textContent = money(total);
}

function showToast(text){
  const toast=document.getElementById("toast");
  toast.textContent=text; toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer=setTimeout(()=>toast.classList.remove("show"),1800);
}

document.addEventListener("click", e=>{
  const add=e.target.closest(".add");
  if(add) addToCart(Number(add.dataset.id));
});

document.querySelectorAll(".category").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".category").forEach(x=>x.classList.remove("active"));
    btn.classList.add("active");
    activeCategory=btn.dataset.category;
    renderProducts();
  });
});

searchInput.addEventListener("input",renderProducts);

const drawer=document.getElementById("cartDrawer");
const overlay=document.getElementById("overlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("show")}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show")}
document.getElementById("cartBtn").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);

document.getElementById("themeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("campusTheme",document.body.classList.contains("dark")?"dark":"light");
  document.getElementById("themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾";
});
if(localStorage.getItem("campusTheme")==="dark"){
  document.body.classList.add("dark");
  document.getElementById("themeBtn").textContent="☀";
}

document.getElementById("dealBtn").addEventListener("click",()=>{
  document.getElementById("deal").scrollIntoView({behavior:"smooth"});
  showToast("Today's code: CAMPUS15");
});

const modal=document.getElementById("checkoutModal");
function closeModal(){modal.classList.remove("show");modal.setAttribute("aria-hidden","true")}
document.getElementById("checkoutBtn").addEventListener("click",()=>{
  if(!cart.length)return;
  modal.classList.add("show");modal.setAttribute("aria-hidden","false");
});
document.getElementById("closeModal").addEventListener("click",closeModal);
document.getElementById("continueBtn").addEventListener("click",()=>{
  cart=[];saveCart();closeModal();closeCart();showToast("Cart cleared. Happy shopping! 🎓");
});
modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});

renderProducts();
renderCart();
