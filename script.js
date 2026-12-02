// ---------- Page elements ----------
const pageDashboard = document.getElementById("page-dashboard");
const pageProducts = document.getElementById("page-products");
const navDashboard = document.getElementById("nav-dashboard");
const navProducts = document.getElementById("nav-products");

const totalProductsEl = document.getElementById("total-products");
const totalQuantityEl = document.getElementById("total-quantity");
const overviewBody = document.getElementById("overview-body");
const productBody = document.getElementById("product-body");
const messageEl = document.getElementById("message");
const searchInput = document.getElementById("search-input");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const form = document.getElementById("product-form");
const idInput = document.getElementById("product-id");
const nameInput = document.getElementById("product-name");
const categoryInput = document.getElementById("product-category");
const quantityInput = document.getElementById("product-quantity");
const priceInput = document.getElementById("product-price");

// All products are kept here after loading
let products = [];

// ---------- Helper functions ----------

// Show a message under the table
function showMessage(text, isError) {
  messageEl.textContent = text;
  messageEl.className = isError ? "message error" : "message";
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

// ---------- Switching pages ----------
function showPage(page) {
  if (page === "dashboard") {
    pageDashboard.classList.remove("hidden");
    pageProducts.classList.add("hidden");
    navDashboard.classList.add("active");
    navProducts.classList.remove("active");
  } else {
    pageDashboard.classList.add("hidden");
    pageProducts.classList.remove("hidden");
    navDashboard.classList.remove("active");
    navProducts.classList.add("active");
  }
}

navDashboard.addEventListener("click", function () {
  showPage("dashboard");
});
navProducts.addEventListener("click", function () {
  showPage("products");
});

// ---------- Load products from Supabase ----------
async function loadProducts() {
  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    showMessage("Could not load products: " + error.message, true);
    return;
  }

  products = data;
  renderProducts();
  renderDashboard();
}

// ---------- Show products in the table ----------
function renderProducts() {
  const searchText = searchInput.value.trim().toLowerCase();

  const filtered = products.filter(function (p) {
    return p.name.toLowerCase().includes(searchText);
  });

  if (filtered.length === 0) {
    productBody.innerHTML =
      '<tr><td colspan="7" class="empty-row">No products found.</td></tr>';
    return;
  }

  let rows = "";
  filtered.forEach(function (p) {
    rows +=
      "<tr>" +
      "<td>" + p.id + "</td>" +
      "<td>" + escapeHtml(p.name) + "</td>" +
      "<td>" + escapeHtml(p.category) + "</td>" +
      "<td>" + p.quantity + "</td>" +
      "<td>" + formatPrice(p.price) + "</td>" +
      "<td>" + p.date_added + "</td>" +
      "<td>" +
      '<button class="btn btn-small" onclick="openEditForm(' + p.id + ')">Edit</button>' +
      '<button class="btn btn-small btn-danger" onclick="deleteProduct(' + p.id + ')">Delete</button>' +
      "</td>" +
      "</tr>";
  });
  productBody.innerHTML = rows;
}

// ---------- Show dashboard numbers ----------
function renderDashboard() {
  let totalQuantity = 0;
  const categories = {};

  products.forEach(function (p) {
    totalQuantity += p.quantity;

    if (!categories[p.category]) {
      categories[p.category] = { count: 0, quantity: 0 };
    }
    categories[p.category].count += 1;
    categories[p.category].quantity += p.quantity;
  });

  totalProductsEl.textContent = products.length;
  totalQuantityEl.textContent = totalQuantity;

  const names = Object.keys(categories);
  if (names.length === 0) {
    overviewBody.innerHTML =
      '<tr><td colspan="3" class="empty-row">No products yet.</td></tr>';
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

// ---------- Search ----------
searchInput.addEventListener("input", renderProducts);

// ---------- Open and close the form ----------
function openAddForm() {
  modalTitle.textContent = "Add Product";
  form.reset();
  idInput.value = "";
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
  modal.classList.remove("hidden");
  nameInput.focus();
}

function closeForm() {
  modal.classList.add("hidden");
}

document.getElementById("add-btn").addEventListener("click", openAddForm);
document.getElementById("cancel-btn").addEventListener("click", closeForm);

// ---------- Save (add or edit) ----------
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const productData = {
    name: nameInput.value.trim(),
    category: categoryInput.value.trim(),
    quantity: parseInt(quantityInput.value, 10),
    price: parseFloat(priceInput.value),
  };

  let error;

  if (idInput.value === "") {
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

  if (error) {
    showMessage("Could not save: " + error.message, true);
    return;
  }

  closeForm();
  showMessage("Product saved.", false);
  loadProducts();
});

// ---------- Delete ----------
async function deleteProduct(id) {
  const sure = confirm("Are you sure you want to delete this product?");
  if (!sure) return;

  const { error } = await supabaseClient
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    showMessage("Could not delete: " + error.message, true);
    return;
  }

  showMessage("Product deleted.", false);
  loadProducts();
}

// ---------- Start the app ----------
loadProducts();