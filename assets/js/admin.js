document.addEventListener("DOMContentLoaded", function () {
    // Obtener elementos del DOM
    const productsTableBody = document.getElementById("products-table-body");
    const productForm = document.getElementById("productForm");
    const saveProductBtn = document.getElementById("saveProductBtn");
    const addProductModal = new bootstrap.Modal(document.getElementById("addProductModal"));
    const confirmModal = new bootstrap.Modal(document.getElementById("confirmModal"));
    const confirmActionBtn = document.getElementById("confirmActionBtn");
    const confirmMessage = document.getElementById("confirmMessage");
    const imagePreview = document.getElementById("imagePreview");
    
    // Variable para almacenar el producto que se está editando/eliminando
    let currentProductId = null;
    
    // Cargar productos desde localStorage o usar los predeterminados
    let products = JSON.parse(localStorage.getItem("executiveShopProducts")) || [
        {
            id: 1,
            name: "Reloj Ejecutivo Premium",
            price: 299.99,
            image: "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=600",
            description: "Reloj de pulsera con correa de cuero y acabado elegante. Ideal para reuniones de alto nivel.",
            tag: "Destacado",
            stock: 15
        },
        {
            id: 2,
            name: "Maletín de Cuero Italiano",
            price: 249.99,
            image: "https://images.pexels.com/photos/1082528/pexels-photo-1082528.jpeg?auto=compress&cs=tinysrgb&w=600",
            description: "Maletín profesional de cuero con diseño sobrio y espacio amplio para laptop y documentos.",
            tag: "Nuevo",
            stock: 8
        },
        {
            id: 3,
            name: "Auriculares Inalámbricos Profesionales",
            price: 179.99,
            image: "https://images.pexels.com/photos/373945/pexels-photo-373945.jpeg?auto=compress&cs=tinysrgb&w=600",
            description: "Auriculares Bluetooth con cancelación activa de ruido. Sonido nítido en ambientes ruidosos.",
            tag: "Oferta",
            stock: 20
        }
    ];

    // Guardar productos en localStorage
    function saveProducts() {
        localStorage.setItem("executiveShopProducts", JSON.stringify(products));
        // Disparar evento personalizado para notificar cambios en los productos
        window.dispatchEvent(new Event('productsUpdated'));
    }

    // Mostrar productos en la tabla
    function displayProducts() {
        productsTableBody.innerHTML = "";
        
        if (products.length === 0) {
            productsTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4 text-muted">
                        No hay productos registrados. Agrega tu primer producto.
                    </td>
                </tr>
            `;
            return;
        }
        
        products.forEach(product => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${product.id}</td>
                <td>
                    <img src="${product.image}" alt="${product.name}" class="product-img-thumbnail">
                </td>
                <td>${product.name}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <span class="badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}">
                        ${product.stock} ${product.stock === 1 ? 'unidad' : 'unidades'}
                    </span>
                </td>
                <td class="text-truncate" style="max-width: 200px;" title="${product.description}">${product.description}</td>
                <td><span class="badge bg-warning text-dark">${product.tag}</span></td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-outline-primary edit-product" data-id="${product.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-product" data-id="${product.id}">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
            productsTableBody.appendChild(row);
        });
        
        // Agregar event listeners a los botones de editar y eliminar
        document.querySelectorAll(".edit-product").forEach(button => {
            button.addEventListener("click", editProduct);
        });
        
        document.querySelectorAll(".delete-product").forEach(button => {
            button.addEventListener("click", showDeleteConfirmation);
        });
    }

    // Mostrar formulario para agregar nuevo producto
    function showAddProductForm() {
        document.getElementById("productModalTitle").textContent = "Agregar Nuevo Producto";
        productForm.reset();
        currentProductId = null;
        imagePreview.src = "";
        imagePreview.classList.add("d-none");
        addProductModal.show();
    }

    // Editar producto existente
    function editProduct(e) {
        const productId = parseInt(e.currentTarget.getAttribute("data-id"));
        const product = products.find(p => p.id === productId);
        
        if (product) {
            document.getElementById("productModalTitle").textContent = "Editar Producto";
            document.getElementById("productId").value = product.id;
            document.getElementById("productName").value = product.name;
            document.getElementById("productPrice").value = product.price;
            document.getElementById("productStock").value = product.stock;
            document.getElementById("productDescription").value = product.description;
            document.getElementById("productImage").value = product.image;
            document.getElementById("productTag").value = product.tag;
            
            imagePreview.src = product.image;
            imagePreview.classList.remove("d-none");
            
            currentProductId = productId;
            addProductModal.show();
        }
    }

    // Guardar producto (crear o actualizar)
    function saveProduct() {
        const id = currentProductId || Math.max(...products.map(p => p.id), 0) + 1;
        const name = document.getElementById("productName").value;
        const price = parseFloat(document.getElementById("productPrice").value);
        const stock = parseInt(document.getElementById("productStock").value);
        const description = document.getElementById("productDescription").value;
        const image = document.getElementById("productImage").value;
        const tag = document.getElementById("productTag").value;
        
        const product = {
            id,
            name,
            price,
            stock,
            description,
            image,
            tag
        };
        
        if (currentProductId) {
            // Actualizar producto existente
            const index = products.findIndex(p => p.id === currentProductId);
            if (index !== -1) {
                products[index] = product;
            }
        } else {
            // Agregar nuevo producto
            products.push(product);
        }
        
        saveProducts();
        displayProducts();
        addProductModal.hide();
        
        showToast(currentProductId ? "Producto actualizado correctamente" : "Producto agregado correctamente");
    }

    // Mostrar confirmación para eliminar producto
    function showDeleteConfirmation(e) {
        const productId = parseInt(e.currentTarget.getAttribute("data-id"));
        const product = products.find(p => p.id === productId);
        
        if (product) {
            currentProductId = productId;
            confirmMessage.textContent = `¿Estás seguro de que deseas eliminar el producto "${product.name}"?`;
            confirmActionBtn.textContent = "Eliminar";
            confirmActionBtn.classList.remove("btn-primary");
            confirmActionBtn.classList.add("btn-danger");
            confirmModal.show();
        }
    }

    // Eliminar producto confirmado
    function deleteProduct() {
        products = products.filter(p => p.id !== currentProductId);
        saveProducts();
        displayProducts();
        confirmModal.hide();
        
        showToast("Producto eliminado correctamente");
    }

    // Mostrar notificación toast
    function showToast(message) {
        const toast = document.createElement("div");
        toast.className = "position-fixed bottom-0 end-0 p-3";
        toast.style.zIndex = "1100";
        toast.innerHTML = `
            <div class="toast show" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header bg-primary text-white">
                    <strong class="me-auto">ExecutiveShop</strong>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // Event listeners
    document.getElementById("productImage").addEventListener("input", function() {
        if (this.value) {
            imagePreview.src = this.value;
            imagePreview.classList.remove("d-none");
        } else {
            imagePreview.classList.add("d-none");
        }
    });

    saveProductBtn.addEventListener("click", saveProduct);
    confirmActionBtn.addEventListener("click", deleteProduct);

    // Mostrar productos al cargar la página
    displayProducts();
});