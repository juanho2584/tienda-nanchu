document.addEventListener("DOMContentLoaded", function () {
  // Cargar productos desde localStorage o usar los predeterminados
  let products = JSON.parse(localStorage.getItem("executiveShopProducts")) || [
    {
      id: 1,
      name: "Reloj Ejecutivo Premium",
      price: 299.99,
      image:
        "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=600",
      description:
        "Reloj de pulsera con correa de cuero y acabado elegante. Ideal para reuniones de alto nivel.",
      tag: "Destacado",
      stock: 15,
    },
    {
      id: 2,
      name: "Maletín de Cuero Italiano",
      price: 249.99,
      image:
        "https://images.pexels.com/photos/1082528/pexels-photo-1082528.jpeg?auto=compress&cs=tinysrgb&w=600",
      description:
        "Maletín profesional de cuero con diseño sobrio y espacio amplio para laptop y documentos.",
      tag: "Nuevo",
      stock: 8,
    },
    {
      id: 3,
      name: "Auriculares Inalámbricos Profesionales",
      price: 179.99,
      image:
        "https://images.pexels.com/photos/373945/pexels-photo-373945.jpeg?auto=compress&cs=tinysrgb&w=600",
      description:
        "Auriculares Bluetooth con cancelación activa de ruido. Sonido nítido en ambientes ruidosos.",
      tag: "Oferta",
      stock: 20,
    },
  ];

  let cart = [];
  const cartCount = document.getElementById("cart-count");
  const cartItems = document.getElementById("cart-items");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const cartShipping = document.getElementById("cart-shipping");
  const cartTotal = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");
  const productList = document.getElementById("product-list");
  const modalAddBtn = document.getElementById("modal-add-to-cart");

  // Función para actualizar productos desde localStorage
  function updateProductsFromStorage() {
    const storedProducts = JSON.parse(
      localStorage.getItem("executiveShopProducts")
    );
    if (storedProducts) {
      products = storedProducts;
      displayProducts();
    }
  }

  // Escuchar cambios en los productos desde el admin
  window.addEventListener("productsUpdated", updateProductsFromStorage);

  // Función para actualizar el stock en el frontend
  function updateProductStockDisplay(productId, newStock) {
    const productCard = document
      .querySelector(`.add-to-cart[data-id="${productId}"]`)
      ?.closest(".product-card");
    if (productCard) {
      const stockElement = productCard.querySelector(".stock-display");
      if (stockElement) {
        stockElement.textContent = `Stock disponible: ${newStock}`;

        // Actualizar estado del botón
        const addButton = productCard.querySelector(".add-to-cart");
        if (newStock <= 0) {
          addButton.disabled = true;
          addButton.classList.add("btn-secondary");
          addButton.classList.remove("btn-primary");
          addButton.querySelector("span") &&
            (addButton.querySelector("span").textContent = "Sin stock");
        } else {
          addButton.disabled = false;
          addButton.classList.add("btn-primary");
          addButton.classList.remove("btn-secondary");
          addButton.querySelector("span") &&
            (addButton.querySelector("span").textContent = "Añadir");
        }
      }
    }
  }

  // Función para guardar productos en localStorage
  function updateProductsInLocalStorage() {
    localStorage.setItem("executiveShopProducts", JSON.stringify(products));
  }

  function displayProducts() {
    productList.innerHTML = "";

    products.forEach((product) => {
      const productCard = document.createElement("div");
      productCard.className = "col-md-6 col-lg-4";
      productCard.innerHTML = `
        <div class="card product-card h-100 position-relative">
          <span class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">${product.tag}</span>
          <img src="${product.image}" class="card-img-top product-img" alt="${product.name}">
          <div class="card-body d-flex flex-column justify-content-between">
            <div>
              <h5 class="card-title product-title">${product.name}</h5>
              <p class="card-text text-muted">${product.description}</p>
              <p class="card-text stock-display">
                <small class="${product.stock > 0 ? "text-success" : "text-danger"}">
                  Stock disponible: ${product.stock}
                </small>
              </p>
            </div>
            <div class="d-flex justify-content-between align-items-center mt-3">
              <span class="product-price">$${product.price.toFixed(2)}</span>
              <button class="btn btn-sm ${product.stock > 0 ? "btn-primary" : "btn-secondary"} add-to-cart d-flex align-items-center gap-2" 
                data-id="${product.id}" ${product.stock <= 0 ? "disabled" : ""}>
                <i class="fas fa-cart-plus"></i>
                <span>${product.stock > 0 ? "Añadir" : "Sin stock"}</span>
              </button>
            </div>
          </div>
        </div>
      `;
      productList.appendChild(productCard);
    });

    // Listeners de Add to Cart en las cards
    document.querySelectorAll(".add-to-cart").forEach((button) => {
      button.addEventListener("click", addToCart);
    });

    // Abrir modal desde imagen/título
    document.querySelectorAll(".product-img, .product-title").forEach((element) => {
      element.style.cursor = "pointer";
      element.addEventListener("click", function (e) {
        const productId = parseInt(
          e.target
            .closest(".product-card")
            .querySelector(".add-to-cart")
            .getAttribute("data-id")
        );
        const product = products.find((p) => p.id === productId);
        if (!product) return;

        document.getElementById("productModalLabel").textContent =
          product.name;
        document.getElementById("modal-product-name").textContent =
          product.name;
        document.getElementById("modal-product-description").textContent =
          product.description;
        document.getElementById("modal-product-price").textContent =
          product.price.toFixed(2);
        document.getElementById("modal-product-image").src = product.image;

        // Setear el id en el botón del modal
        modalAddBtn.setAttribute("data-id", product.id);

        const productModal = new bootstrap.Modal(
          document.getElementById("productModal")
        );
        productModal.show();
      });
    });
  }

  // --- FIX PRINCIPAL: listener del botón del modal + robustez en addToCart ---
  if (modalAddBtn) {
    modalAddBtn.addEventListener("click", addToCart);
  }

  function addToCart(e) {
    e.preventDefault();

    // Toma el elemento más cercano que tenga data-id (sirve para cards y el botón del modal)
    const btnWithId = e.target.closest("[data-id]");
    const productId = parseInt(btnWithId?.getAttribute("data-id"), 10);
    if (!productId) return;

    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (product.stock <= 0) {
      showToast(`No hay stock disponible de ${product.name}`, "danger");
      return;
    }

    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        showToast(`No hay suficiente stock de ${product.name}`, "danger");
        return;
      }
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
      });
    }

    // Actualizar stock
    product.stock -= 1;
    updateProductsInLocalStorage();
    updateProductStockDisplay(productId, product.stock);

    updateCart();
    showToast(`${product.name} añadido al carrito`, "success");

    // Cerrar el modal (si estaba abierto)
    const modalEl = document.getElementById("productModal");
    const openModal = bootstrap.Modal.getInstance(modalEl);
    openModal?.hide();
  }

  function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
      cartItems.innerHTML =
        '<p class="text-muted text-center py-3">Tu carrito está vacío</p>';
      checkoutBtn.disabled = true;
    } else {
      cartItems.innerHTML = "";
      cart.forEach((item) => {
        const product = products.find((p) => p.id === item.id);
        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";
        cartItem.innerHTML = `
          <div class="row">
            <div class="col-3">
              <img src="${item.image}" alt="${item.name}" class="img-fluid cart-item-img">
            </div>
            <div class="col-6">
              <h6 class="mb-1">${item.name}</h6>
              <p class="mb-1">$${item.price.toFixed(2)}</p>
              <p class="mb-1"><small>Disponible: ${product.stock}</small></p>
              <button class="btn btn-sm btn-link text-danger p-0 remove-item" data-id="${item.id}">
                <small>Eliminar</small>
              </button>
            </div>
            <div class="col-3">
              <div class="d-flex align-items-center">
                <button class="quantity-control minus" data-id="${item.id}">-</button>
                <input type="text" class="quantity-input" value="${item.quantity}" data-id="${item.id}" readonly>
                <button class="quantity-control plus" data-id="${item.id}" ${product.stock <= 0 ? "disabled" : ""}>+</button>
              </div>
            </div>
          </div>
        `;
        cartItems.appendChild(cartItem);
      });
      checkoutBtn.disabled = false;
    }

    const subtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = subtotal > 500 ? 0 : 25.0;
    const total = subtotal + shipping;

    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartShipping.textContent =
      shipping === 0 ? "Gratis" : `$${shipping.toFixed(2)}`;
    cartTotal.textContent = `$${total.toFixed(2)}`;

    document.querySelectorAll(".minus").forEach((button) => {
      button.addEventListener("click", decreaseQuantity);
    });
    document.querySelectorAll(".plus").forEach((button) => {
      button.addEventListener("click", increaseQuantity);
    });
    document.querySelectorAll(".remove-item").forEach((button) => {
      button.addEventListener("click", removeItem);
    });
  }

  function decreaseQuantity(e) {
    const productId = parseInt(e.target.getAttribute("data-id"));
    const item = cart.find((item) => item.id === productId);
    const product = products.find((p) => p.id === productId);

    if (item.quantity > 1) {
      item.quantity -= 1;
      product.stock += 1;
    } else {
      cart = cart.filter((item) => item.id !== productId);
      product.stock += item.quantity;
    }

    updateProductsInLocalStorage();
    updateProductStockDisplay(productId, product.stock);
    updateCart();
  }

  function increaseQuantity(e) {
    const productId = parseInt(e.target.getAttribute("data-id"));
    const item = cart.find((item) => item.id === productId);
    const product = products.find((p) => p.id === productId);

    if (product.stock > 0) {
      item.quantity += 1;
      product.stock -= 1;
      updateProductsInLocalStorage();
      updateProductStockDisplay(productId, product.stock);
      updateCart();
    } else {
      showToast(`No hay suficiente stock de ${product.name}`, "danger");
    }
  }

  function removeItem(e) {
    const productId = parseInt(
      e.target.closest(".remove-item").getAttribute("data-id")
    );
    const item = cart.find((item) => item.id === productId);
    const product = products.find((p) => p.id === productId);

    // Devolver todas las unidades al stock
    product.stock += item.quantity;
    cart = cart.filter((item) => item.id !== productId);

    updateProductsInLocalStorage();
    updateProductStockDisplay(productId, product.stock);
    updateCart();

    showToast(`${product.name} eliminado del carrito`, "info");
  }

  checkoutBtn.addEventListener("click", function () {
    const loggedUser = JSON.parse(localStorage.getItem("executiveShopLoggedUser"));

    if (!loggedUser) {
      Swal.fire({
        icon: 'error',
        title: 'No estás registrado',
        text: 'Para realizar la compra, debes estar registrado o iniciar sesión.',
        confirmButtonText: 'Iniciar sesión',
      });
      return;
    }

    alert("¡Gracias por tu compra! Total: " + cartTotal.textContent);
    cart = [];
    updateCart();
  });

  // Función para mostrar notificaciones toast
  function showToast(message, type = "success") {
    const bgClass =
      type === "success"
        ? "bg-primary"
        : type === "danger"
        ? "bg-danger"
        : type === "info"
        ? "bg-info"
        : "bg-primary";

    const toast = document.createElement("div");
    toast.className = "position-fixed bottom-0 end-0 p-3";
    toast.style.zIndex = "1100";
    toast.innerHTML = `
      <div class="toast show" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="toast-header ${bgClass} text-white">
          <strong class="me-auto">ExecutiveShop</strong>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body">${message}</div>
      </div>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  // Mostrar productos al cargar la página
  displayProducts();
});
