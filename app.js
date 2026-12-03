const WA_NUMBER = "201029056237";
let cart = [];
let selectedProduct = null;
let selectedColor = null;
let selectedDesignFile = null;
const $ = (s) => document.querySelector(s);
const grid = $("#productGrid");
const modal = $("#productModal");
const overlay = $("#overlay");

function renderProducts(){
  const products = window.STX_PRODUCTS || [];
  grid.innerHTML = products.map(p => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-image">
        <img src="${p.image}" alt="${p.nameAr}" loading="lazy">
        <span class="product-tag">${p.tag || "هودي"}</span>
        <div class="quick-view">${p.kind === "custom" ? "اختار اللون وارفع تصميمك +" : "اطلب المنتج ↗️"}</div>
      </div>
      <div class="product-info">
        <div><h3>${p.nameAr}</h3><p>${p.kind === "custom" ? "ميلتون قطن 100% · طباعة حسب الطلب" : "هودي بتصميم مطبوع"}</p></div>
        <div class="product-price">${p.price ? `${p.price} جنيه` : ""}</div>
      </div>
    </article>`).join("");
  $("#resultCount").textContent = `${products.length} PRODUCTS`;
  $("#emptyState").hidden = true;
  grid.hidden = false;
  grid.querySelectorAll(".product-card").forEach(card => card.addEventListener("click", () => openProduct(card.dataset.id)));
}
function setMainImage(color){
  selectedColor = color;
  $("#modalImage").src = color.image;
  $("#modalImage").alt = `${selectedProduct.nameAr} - ${color.nameAr}`;
  $("#modalColor").textContent = `اللون المختار: ${color.nameAr}`;
  document.querySelectorAll(".color-swatch").forEach(b => b.classList.toggle("selected", b.dataset.color === color.name));
  document.querySelectorAll(".modal-thumb").forEach(b => b.classList.toggle("selected", b.dataset.color === color.name));
}
function openProduct(id){
  selectedProduct = window.STX_PRODUCTS.find(p => p.id === id);
  if(!selectedProduct) return;
  selectedDesignFile = null;
  $("#designUpload").value = "";
  $("#uploadPreview").textContent = "اختار صورة من جهازك لإرفاقها مع طلبك";
  $("#modalName").textContent = selectedProduct.nameAr;
  $("#sizeSelect").value = "";
  $("#qtySelect").value = "1";
  $("#colorOptions").innerHTML = selectedProduct.colors.map(c =>
    `<button type="button" class="color-swatch" data-color="${c.name}" title="${c.nameAr}" aria-label="${c.nameAr}"><i style="background:${c.hex}"></i><span>${c.nameAr}</span></button>`
  ).join("");
  $("#modalThumbnails").innerHTML = selectedProduct.colors.map(c =>
    `<button type="button" class="modal-thumb" data-color="${c.name}" title="${c.nameAr}"><img src="${c.image}" alt="${c.nameAr}"></button>`
  ).join("");
  $("#colorOptions").querySelectorAll(".color-swatch").forEach(b => b.addEventListener("click", () => setMainImage(selectedProduct.colors.find(c => c.name === b.dataset.color))));
  $("#modalThumbnails").querySelectorAll(".modal-thumb").forEach(b => b.addEventListener("click", () => setMainImage(selectedProduct.colors.find(c => c.name === b.dataset.color))));
  const custom = selectedProduct.kind === "custom";
  document.querySelectorAll(".custom-only").forEach(el => el.hidden = !custom);
  $("#addToCart").textContent = custom ? "أضف إلى السلة ＋" : "استفسر عن المنتج على واتساب ↗";
  $(".product-description").textContent = custom
    ? "هودي ميلتون قطن 100% سادة — الطباعة حسب الطلب."
    : "هودي بتصميم مطبوع. السعر 700 جنيه.";
  $(".product-modal-price").textContent = `${selectedProduct.price} جنيه`;
  setMainImage(selectedProduct.colors[0]);
  modal.classList.add("show"); overlay.classList.add("show");
}
function closePanels(){
  modal.classList.remove("show");
  $("#cartDrawer").classList.remove("open");
  overlay.classList.remove("show");
}
function updateCart(){
  const count = cart.reduce((n,item)=>n+item.qty,0);
  $("#cartCount").textContent = count;
  $("#drawerCount").textContent = `(${count})`;
  if(!cart.length){$("#cartItems").innerHTML = '<div class="cart-empty">لسه ما أضفتش أي منتجات للسلة.</div>';return;}
  $("#cartItems").innerHTML = cart.map((item,i)=>`
    <div class="cart-row">
      <img src="${item.image}" alt="">
      <div><h4>${item.nameAr}</h4><p>${item.colorAr} · مقاس ${item.size}${item.designFile ? " · صورة تصميم مرفقة" : ""}</p><button data-remove="${i}">حذف</button></div>
      <span class="cart-qty">× ${item.qty}</span>
    </div>`).join("");
  $("#cartItems").querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>{cart.splice(Number(btn.dataset.remove),1);updateCart();}));
}
function addSelectedToCart(){
  if(!selectedProduct || !selectedColor) return;
  if(selectedProduct.kind !== "custom"){
    const msg = `مرحباً STX STORE، أريد الاستفسار عن ${selectedProduct.nameAr} باللون ${selectedColor.nameAr}. من فضلكم ابعتولي السعر والمقاسات المتاحة.`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
    return;
  }
  const size = $("#sizeSelect").value;
  if(!size){$("#sizeSelect").focus();$("#sizeSelect").style.borderColor="#a04444";return;}
  $("#sizeSelect").style.borderColor="";
  if(!selectedDesignFile){$("#designUpload").focus();alert("من فضلك ارفع صورة التصميم اللي عايز تطبعه على الهودي.");return;}
  const qty = Math.max(1,Math.min(10,Number($("#qtySelect").value)||1));
  if (typeof fbq === "function") {
    fbq("track", "AddToCart", {
      content_ids: [String(selectedProduct.id)],
      content_name: selectedProduct.nameAr,
      content_type: "product",
      value: Number(selectedProduct.price) * qty,
      currency: "EGP"
    });
  }
  cart.push({id:selectedProduct.id,nameAr:selectedProduct.nameAr,colorAr:selectedColor.nameAr,size,qty,image:selectedColor.image,price:selectedProduct.price,designFile:selectedDesignFile});
  updateCart(); closePanels();
  $("#cartDrawer").classList.add("open");overlay.classList.add("show");
}
function checkout(){
  if(!cart.length){alert("أضف المنتج إلى السلة أولاً.");return;}
  if (typeof fbq === "function") {
    fbq("track", "InitiateCheckout", {
      content_ids: cart.map(p => String(p.id)),
      content_type: "product",
      num_items: cart.reduce((n, p) => n + p.qty, 0),
      value: cart.reduce((n, p) => n + p.qty * Number(p.price || 0), 0),
      currency: "EGP"
    });
  }
  const lines = cart.map((p,i)=>`${cart.length > 1 ? `${i+1}) ` : ""}اسم القطعه: ${p.nameAr}\nاللون: ${p.colorAr}\nالمقاس: ${p.size}\nالسعر: ${p.price} جنيه\nالكمية: ${p.qty}`).join("\n\n");
  const hasDesign = cart.some(p => p.designFile);
  const msg = `مرحبًا STX STORE 🩶\nأريد تأكيد الطلب:\n\n${lines}\n\nالاسم: \nالمحافظة: \nالعنوان: \nرقم الهاتف: ${hasDesign ? "\n\nسأرسل صورة التصميم في الرسالة التالية." : ""}`;
  // Open the store's configured WhatsApp number directly (no share-sheet step).
  if (typeof fbq === "function") fbq("track", "Contact");
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

$("#searchInput").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase();
  grid.querySelectorAll(".product-card").forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q));
});
$("#searchToggle").addEventListener("click",()=>{$("#searchBox").scrollIntoView({behavior:"smooth",block:"center"});$("#searchInput").focus();});
$("#openCart").addEventListener("click",()=>{$("#cartDrawer").classList.add("open");overlay.classList.add("show");});
$("#closeCart").addEventListener("click",closePanels);
$("#closeModal").addEventListener("click",closePanels);
overlay.addEventListener("click",closePanels);
$("#addToCart").addEventListener("click",addSelectedToCart);
$("#checkoutBtn").addEventListener("click",checkout);
$("#qtyMinus").addEventListener("click",()=>$("#qtySelect").value=Math.max(1,(Number($("#qtySelect").value)||1)-1));
$("#qtyPlus").addEventListener("click",()=>$("#qtySelect").value=Math.min(10,(Number($("#qtySelect").value)||1)+1));
$("#designUpload").addEventListener("change",e=>{
  selectedDesignFile=e.target.files?.[0]||null;
  $("#uploadPreview").textContent=selectedDesignFile ? `تم اختيار الصورة: ${selectedDesignFile.name}` : "اختار صورة من جهازك لإرفاقها مع طلبك";
});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
renderProducts();updateCart();

// Meta Pixel: track clicks on WhatsApp links as Contact (not as Purchase).
document.querySelectorAll('a[href*="wa.me/"]').forEach(link => {
  link.addEventListener("click", () => {
    if (typeof fbq === "function") fbq("track", "Contact");
  });
});
