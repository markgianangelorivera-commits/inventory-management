// ---------- Page elements ----------
const pageDashboard = document.getElementById("page-dashboard");
const pageProducts = document.getElementById("page-products");
const navDashboard = document.getElementById("nav-dashboard");
const navProducts = document.getElementById("nav-products");
const pageTitle = document.getElementById("page-title");
const pageSubtitle = document.getElementById("page-subtitle");

const totalProductsEl = document.getElementById("total-products");
const totalQuantityEl = document.getElementById("total-quantity");
const totalCategoriesEl = document.getElementById("total-categories");
const lowStockEl = document.getElementById("low-stock");
const overviewBody = document.getElementById("overview-body");
const categoryChart = document.getElementById("category-chart");
const recentList = document.getElementById("recent-list");
const lowList = document.getElementById("low-list");
const productBody = document.getElementById("product-body");
const messageEl = document.getElementById("message");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const categoryList = document.getElementById("category-list");

const errorBanner = document.getElementById("error-banner");
const errorText = document.getElementById("error-text");
const quickAddBtn = document.getElementById("quick-add-btn");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const form = document.getElementById("product-form");
const idInput = document.getElementById("product-id");
const nameInput = document.getElementById("product-name");
const categoryInput = document.getElementById("product-category");
const quantityInput = document.getElementById("product-quantity");
const priceInput = document.getElementById("product-price");
const formError = document.getElementById("form-error");
const saveBtn = document.getElementById("save-btn");

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

const LOW_STOCK_LIMIT = 5;
const CHART_COLORS = ["#2563eb", "#16a34a", "#7c3aed", "#ea580c", "#0891b2", "#db2777", "#ca8a04", "#64748b"];

// All products are kept here after loading
let products = [];

// ---------- Helper functions ----------

// Save a message (also shows a pop-up notification)
function showMessage(text, isError) {
  messageEl.textContent = text;
  messageEl.className = isError ? "message error" : "message";
  showToast(text, isError);
}

// Small notification in the top right corner
function showToast(text, isError) {
  const toast = document.createElement("div");
  toast.className = isError ? "toast error" : "toast";
  toast.textContent = text;
  document.getElementById("toast-container").appendChild(toast);
  setTimeout(function () {
    toast.classList.add("hide");
    setTimeout(function () { toast.remove(); }, 300);
  }, 3500);
}

// Make text safe before putting it in the page
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Format a number as a price
function formatPrice(value) {
  return "₱" + Number(value).toFixed(2);
}

// Draw the icons (call again after changing the page content)
function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

// Stock status badge
function stockBadge(quantity) {
  if (quantity === 0) return '<span class="badge badge-out">Out of stock</span>';
  if (quantity <= LOW_STOCK_LIMIT) return '<span class="badge badge-low">Low stock</span>';
  return '<span class="badge badge-in">In stock</span>';
}

// ---------- Sidebar (mobile) ----------
function openSidebar() {
  sidebar.classList.add("open");
  overlay.classList.add("show");
}
function closeSidebar() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}
document.getElementById("menu-btn").addEventListener("click", openSidebar);
overlay.addEventListener("click", closeSidebar);

// ---------- Switching pages (with slide animation) ----------

// Remember which page is open (used for the slide direction)
let currentPage = "dashboard";

function showPage(page) {
  closeSidebar();
  if (page === currentPage) return;

  // Products slides in from the right, Dashboard slides in from the left
  const goingForward = page === "products";
  const incoming = goingForward ? pageProducts : pageDashboard;
  const outgoing = goingForward ? pageDashboard : pageProducts;

  outgoing.classList.add("hidden");
  incoming.classList.remove("hidden");
  incoming.classList.remove("slide-from-right", "slide-from-left");
  void incoming.offsetWidth; // restarts the animation
  incoming.classList.add(goingForward ? "slide-from-right" : "slide-from-left");

  navDashboard.classList.toggle("active", !goingForward);
  navProducts.classList.toggle("active", goingForward);
  quickAddBtn.classList.toggle("hidden", goingForward);

  pageTitle.textContent = goingForward ? "Products" : "Dashboard";
  pageSubtitle.textContent = goingForward
    ? "Add, edit, search, and manage your products"
    : "Overview of your inventory";

  // Small animation for the title
  const titleBox = pageTitle.parentElement;
  titleBox.classList.remove("title-change");
  void titleBox.offsetWidth;
  titleBox.classList.add("title-change");

  currentPage = page;
  window.scrollTo(0, 0);
}

navDashboard.addEventListener("click", function () { showPage("dashboard"); });
navProducts.addEventListener("click", function () { showPage("products"); });

// ---------- Loading skeletons ----------
function showSkeletons() {
  [totalProductsEl, totalQuantityEl, totalCategoriesEl, lowStockEl].forEach(function (el) {
    el.textContent = "0";
    el.classList.add("skeleton");
  });

  let tableRows = "";
  for (let i = 0; i < 4; i++) {
    tableRows += '<tr><td colspan="7"><div class="skeleton sk-line"></div></td></tr>';
  }
  productBody.innerHTML = tableRows;
  overviewBody.innerHTML = tableRows.replace(/colspan="7"/g, 'colspan="3"');

  let items = "";
  for (let i = 0; i < 3; i++) {
    items += '<li><div class="skeleton sk-line"></div></li>';
  }
  recentList.innerHTML = items;
  lowList.innerHTML = items;
  categoryChart.innerHTML = '<div class="skeleton" style="width:170px;height:170px;border-radius:50%"></div>';
}

function clearSkeletons() {
  [totalProductsEl, totalQuantityEl, totalCategoriesEl, lowStockEl].forEach(function (el) {
    el.classList.remove("skeleton");
  });
}

// ---------- Error banner ----------
function showLoadError(reason) {
  clearSkeletons();
  errorText.textContent =
    "Could not connect to the database. Reason: " + reason +
    " (Check your internet, and check that your Supabase project is not paused.)";
  errorBanner.classList.remove("hidden");

  [totalProductsEl, totalQuantityEl, totalCategoriesEl, lowStockEl].forEach(function (el) {
    el.textContent = "-";
  });
  const unavailable = '<tr><td colspan="7" class="empty-row"><i data-lucide="cloud-off"></i>Data unavailable.</td></tr>';
  productBody.innerHTML = unavailable;
  overviewBody.innerHTML = unavailable.replace('colspan="7"', 'colspan="3"');
  recentList.innerHTML = '<li class="empty-small">Data unavailable.</li>';
  lowList.innerHTML = '<li class="empty-small">Data unavailable.</li>';
  categoryChart.innerHTML = '<p class="empty-small">Data unavailable.</p>';
  refreshIcons();
}

document.getElementById("retry-btn").addEventListener("click", loadProducts);

// ---------- Load products from Supabase ----------
async function loadProducts() {
  errorBanner.classList.add("hidden");
  showSkeletons();

  let data = null;
  let error = null;
  try {
    const result = await supabaseClient
      .from("products")
      .select("*")
      .order("id", { ascending: true });
    data = result.data;
    error = result.error;
  } catch (e) {
    error = e;
  }

  if (error) {
    const reason = error.message || String(error);
    console.error("Supabase error:", error);
    showLoadError(reason);
    showToast("Could not load products.", true);
    return;
  }

  clearSkeletons();
  products = data || [];
  fillCategoryFilter();
  renderProducts();
  renderDashboard();
}

// ---------- Category filter and suggestion lists ----------
function fillCategoryFilter() {
  const current = categoryFilter.value;
  const names = [];
  products.forEach(function (p) {
    if (!names.includes(p.category)) names.push(p.category);
  });
  names.sort();

  let html = '<option value="">All categories</option>';
  let suggestions = "";
  names.forEach(function (n) {
    html += '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + "</option>";
    suggestions += '<option value="' + escapeHtml(n) + '"></option>';
  });
  categoryFilter.innerHTML = html;
  categoryFilter.value = names.includes(current) ? current : "";
  categoryList.innerHTML = suggestions;
}

// ---------- Show products in the table ----------
function renderProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  // No products at all: invite the user to add the first one
  if (products.length === 0) {
    productBody.innerHTML =
      '<tr><td colspan="7" class="empty-row"><i data-lucide="package-open"></i>' +
      "No products yet. Add your first product!<br>" +
      '<button class="btn btn-primary" onclick="openAddForm()"><i data-lucide="plus"></i>Add Product</button>' +
      "</td></tr>";
    refreshIcons();
    return;
  }

  const filtered = products.filter(function (p) {
    const matchName = p.name.toLowerCase().includes(searchText);
    const matchCategory = category === "" || p.category === category;
    return matchName && matchCategory;
  });

  if (filtered.length === 0) {
    productBody.innerHTML =
      '<tr><td colspan="7" class="empty-row"><i data-lucide="search-x"></i>' +
      "No products match your search.</td></tr>";
    refreshIcons();
    return;
  }

  let rows = "";
  filtered.forEach(function (p) {
    rows +=
      "<tr>" +
      "<td>" + p.id + "</td>" +
      "<td><strong>" + escapeHtml(p.name) + "</strong></td>" +
      "<td>" + escapeHtml(p.category) + "</td>" +
      "<td>" + p.quantity + stockBadge(p.quantity) + "</td>" +
      "<td>" + formatPrice(p.price) + "</td>" +
      "<td>" + p.date_added + "</td>" +
      "<td>" +
      '<button class="btn btn-small btn-edit" onclick="openEditForm(' + p.id + ')"><i data-lucide="pencil"></i>Edit</button>' +
      '<button class="btn btn-small btn-danger" onclick="deleteProduct(' + p.id + ')"><i data-lucide="trash-2"></i>Delete</button>' +
      "</td>" +
      "</tr>";
  });
  productBody.innerHTML = rows;
  refreshIcons();
}

// ---------- Show dashboard numbers ----------
function renderDashboard() {
  let totalQuantity = 0;
  let lowStock = 0;
  const categories = {};

  products.forEach(function (p) {
    totalQuantity += p.quantity;
    if (p.quantity <= LOW_STOCK_LIMIT) lowStock += 1;

    if (!categories[p.category]) {
      categories[p.category] = { count: 0, quantity: 0 };
    }
    categories[p.category].count += 1;
    categories[p.category].quantity += p.quantity;
  });

  const names = Object.keys(categories);

  totalProductsEl.textContent = products.length;
  totalQuantityEl.textContent = totalQuantity;
  totalCategoriesEl.textContent = names.length;
  lowStockEl.textContent = lowStock;

  renderOverview(names, categories);
  renderDonut(names, categories);
  renderRecent();
  renderLowStock();
  refreshIcons();
}

// Inventory Overview table
function renderOverview(names, categories) {
  if (names.length === 0) {
    overviewBody.innerHTML =
      '<tr><td colspan="3" class="empty-row"><i data-lucide="inbox"></i>No products yet.</td></tr>';
    return;
  }
  let rows = "";
  names.forEach(function (name) {
    rows +=
      "<tr>" +
      "<td>" + escapeHtml(name) + "</td>" +
      "<td>" + categories[name].count + "</td>" +
      "<td>" + categories[name].quantity + "</td>" +
      "</tr>";
  });
  overviewBody.innerHTML = rows;
}

// Category Distribution doughnut chart (share of products per category)
function renderDonut(names, categories) {
  if (names.length === 0) {
    categoryChart.innerHTML = '<p class="empty-small">Add products to see the chart.</p>';
    return;
  }

  const total = products.length;
  let start = 0;
  const stops = [];
  let legend = "";

  names.forEach(function (name, index) {
    const color = CHART_COLORS[index % CHART_COLORS.length];
    const percent = (categories[name].count / total) * 100;
    stops.push(color + " " + start + "% " + (start + percent) + "%");
    start += percent;
    legend +=
      '<li><span class="dot" style="background:' + color + '"></span>' +
      '<span class="legend-name">' + escapeHtml(name) + "</span>" +
      '<span class="legend-pct">' + Math.round(percent) + "%</span></li>";
  });

  categoryChart.innerHTML =
    '<div class="donut" style="background: conic-gradient(' + stops.join(", ") + ')">' +
    '<div class="donut-center"><strong>' + total + "</strong><span>products</span></div></div>" +
    '<ul class="legend">' + legend + "</ul>";
}

// Recent Products (newest 5)
function renderRecent() {
  const recent = products.slice().sort(function (a, b) {
    if (a.date_added === b.date_added) return b.id - a.id;
    return a.date_added < b.date_added ? 1 : -1;
  }).slice(0, 5);

  if (recent.length === 0) {
    recentList.innerHTML = '<li class="empty-small">No products yet.</li>';
    return;
  }
  let items = "";
  recent.forEach(function (p) {
    items +=
      '<li><span class="item-icon"><i data-lucide="package"></i></span>' +
      '<div class="item-text"><p class="item-name">' + escapeHtml(p.name) + "</p>" +
      '<p class="item-meta">' + escapeHtml(p.category) + " · " + p.date_added + "</p></div></li>";
  });
  recentList.innerHTML = items;
}

// Low Stock Alerts (lowest quantity first)
function renderLowStock() {
  const low = products
    .filter(function (p) { return p.quantity <= LOW_STOCK_LIMIT; })
    .sort(function (a, b) { return a.quantity - b.quantity; })
    .slice(0, 6);

  if (low.length === 0) {
    lowList.innerHTML =
      '<li class="empty-small"><i data-lucide="circle-check"></i><br>All products are well stocked.</li>';
    return;
  }
  let items = "";
  low.forEach(function (p) {
    const label = p.quantity === 0 ? "Out of stock" : p.quantity + " left";
    const badge = p.quantity === 0 ? "badge-out" : "badge-low";
    items +=
      '<li><span class="item-icon warn"><i data-lucide="triangle-alert"></i></span>' +
      '<div class="item-text"><p class="item-name">' + escapeHtml(p.name) + "</p>" +
      '<p class="item-meta">' + escapeHtml(p.category) + "</p></div>" +
      '<span class="badge ' + badge + '">' + label + "</span></li>";
  });
  lowList.innerHTML = items;
}

// ---------- Search and filter ----------
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

// ---------- Open and close the form ----------
function openAddForm() {
  modalTitle.textContent = "Add Product";
  form.reset();
  idInput.value = "";
  formError.textContent = "";
  modal.classList.remove("hidden");
  nameInput.focus();
}

function openEditForm(id) {
  const product = products.find(function (p) {
    return p.id === id;
  });
  if (!product) return;

  modalTitle.textContent = "Edit Product";
  idInput.value = product.id;
  nameInput.value = product.name;
  categoryInput.value = product.category;
  quantityInput.value = product.quantity;
  priceInput.value = product.price;
  formError.textContent = "";
  modal.classList.remove("hidden");
  nameInput.focus();
}

function closeForm() {
  modal.classList.add("hidden");
}

document.getElementById("add-btn").addEventListener("click", openAddForm);
quickAddBtn.addEventListener("click", openAddForm);
document.getElementById("cancel-btn").addEventListener("click", closeForm);

// Close with the Escape key or by clicking the dark background
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") closeForm();
});
modal.addEventListener("click", function (event) {
  if (event.target === modal) closeForm();
});

// ---------- Save (add or edit) ----------
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const category = categoryInput.value.trim();
  const quantity = parseInt(quantityInput.value, 10);
  const price = parseFloat(priceInput.value);

  // Check the form before saving
  if (name === "") { formError.textContent = "Please enter a product name."; return; }
  if (category === "") { formError.textContent = "Please enter a category."; return; }
  if (isNaN(quantity) || quantity < 0) { formError.textContent = "Quantity must be 0 or more."; return; }
  if (isNaN(price) || price < 0) { formError.textContent = "Price must be 0 or more."; return; }
  formError.textContent = "";

  const productData = { name: name, category: category, quantity: quantity, price: price };
  const isNew = idInput.value === "";

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  let error = null;
  try {
    if (isNew) {
      // No ID means this is a new product
      const result = await supabaseClient.from("products").insert(productData);
      error = result.error;
    } else {
      // Has an ID means we are editing
      const result = await supabaseClient
        .from("products")
        .update(productData)
        .eq("id", idInput.value);
      error = result.error;
    }
  } catch (e) {
    error = e;
  }

  saveBtn.disabled = false;
  saveBtn.textContent = "Save";

  if (error) {
    const reason = error.message || String(error);
    formError.textContent = "Could not save: " + reason;
    showToast("Could not save: " + reason, true);
    return;
  }

  closeForm();
  showMessage(isNew ? "Product added." : "Product updated.", false);
  loadProducts();
});

// ---------- Delete ----------
async function deleteProduct(id) {
  const sure = confirm("Are you sure you want to delete this product?");
  if (!sure) return;

  let error = null;
  try {
    const result = await supabaseClient.from("products").delete().eq("id", id);
    error = result.error;
  } catch (e) {
    error = e;
  }

  if (error) {
    showMessage("Could not delete: " + (error.message || String(error)), true);
    return;
  }

  showMessage("Product deleted.", false);
  loadProducts();
}

// ---------- Start the app ----------
document.getElementById("today").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});
refreshIcons();
loadProducts();

// ---------- Particle network background ----------
(function () {
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LINK_DISTANCE = 150;   // how close dots must be to connect
  const MOUSE_DISTANCE = 200;  // how close the mouse must be to pull dots
  let particles = [];
  let width = 0;
  let height = 0;
  const mouse = { x: null, y: null };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(130, Math.floor((width * height) / 12000));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 2 + 1.5,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(function (p) {
      // Gently pull dots toward the mouse
      if (mouse.x !== null && !reduceMotion) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_DISTANCE && d > 1) {
          p.vx += (dx / d) * 0.02;
          p.vy += (dy / d) * 0.02;
        }
      }

      // Limit the speed so dots do not fly away
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 1.2) {
        p.vx = (p.vx / speed) * 1.2;
        p.vy = (p.vy / speed) * 1.2;
      }

      if (!reduceMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(37, 99, 235, 0.9)";
      ctx.fill();
    });

    // Lines between close dots
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DISTANCE) {
          ctx.strokeStyle = "rgba(37, 99, 235," + (0.5 * (1 - dist / LINK_DISTANCE)) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }

      // Purple lines from the mouse to nearby dots
      if (mouse.x !== null) {
        const mx = particles[i].x - mouse.x;
        const my = particles[i].y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < MOUSE_DISTANCE) {
          ctx.strokeStyle = "rgba(124, 58, 237," + (0.7 * (1 - md / MOUSE_DISTANCE)) + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  document.addEventListener("mouseleave", function () {
    mouse.x = null;
    mouse.y = null;
  });

  resize();
  draw();
})();