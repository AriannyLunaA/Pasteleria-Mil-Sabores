const API_URL = "http://localhost:8080/api/productos";

export const obtenerProductos = async () => {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al cargar productos");
    return await res.json();
};

export const obtenerProductoPorId = async (id) => {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error("Producto no encontrado");
    return await res.json();
};

export const crearProducto = async (producto) => {
    const payload = {
        nombre: producto.nombre,
        descripcion: producto.descripcion || "Sin descripción",
        imagen: producto.imagen,
        categoria: producto.categoria,
        precio: Number(producto.precio),
        stock: Number(producto.stock ?? producto.cantidad ?? 10)
    };

    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al crear producto");
    return await res.json();
};

export const actualizarProducto = async (id, producto) => {
    const payload = {
        nombre: producto.nombre,
        descripcion: producto.descripcion || "Sin descripción",
        imagen: producto.imagen,
        categoria: producto.categoria,
        precio: Number(producto.precio),
        stock: Number(producto.stock ?? producto.cantidad ?? 10)
    };

    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al actualizar producto");
    return await res.json();
};

export const eliminarProducto = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Error al eliminar producto");
    // No llamamos a res.json() porque Spring Boot devuelve HTTP 204 (sin cuerpo)
    return true;
};