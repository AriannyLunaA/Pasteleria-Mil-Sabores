
const API_URL = "http://localhost:8080/api/ordenes";

export const obtenerOrdenes = async () => {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al cargar órdenes");
    return await res.json();
};

export const crearOrden = async (orden) => {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orden),
    });
    if (!res.ok) throw new Error("Error al registrar la orden");
    return await res.json();
};

export const actualizarEstadoOrdenAPI = async (id, estado) => {
    const res = await fetch(`${API_URL}/${id}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
    });
    if (!res.ok) throw new Error("Error al actualizar el estado de la orden");
    return await res.json();
};