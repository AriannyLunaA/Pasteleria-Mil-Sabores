import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { obtenerProductos, actualizarProducto } from '../services/productoService';
import { crearOrden } from '../services/ordenService';

const Checkout = () => {
  const { carrito, vaciarCarrito, descuento } = useContext(CartContext);
  const navigate = useNavigate();
  const [procesando, setProcesando] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    comuna: 'Ñuñoa',
    notas: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // === CÁLCULO DE TOTALES: SUBTOTAL + IVA - DESCUENTO ===
  const subtotal = carrito.reduce((acc, item) => acc + item.precio, 0);
  const impuestoIVA = subtotal * 0.19;
  const montoConIva = subtotal + impuestoIVA;
  const montoDescuento = descuento ? (montoConIva * descuento.porcentaje) : 0;
  const totalPago = Math.round(montoConIva - montoDescuento);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcesando(true);

    try {
      // 1. Obtener inventario actualizado desde MySQL
      const inventarioBD = await obtenerProductos();

      // Agrupar cantidades compradas por ID
      const cantidadesCarrito = {};
      carrito.forEach(prod => {
        cantidadesCarrito[prod.id] = (cantidadesCarrito[prod.id] || 0) + 1;
      });

      // 2. Validar stock real antes de descontar
      for (const prod of inventarioBD) {
        const cantSolicitada = cantidadesCarrito[prod.id];
        if (cantSolicitada && prod.stock < cantSolicitada) {
          alert(`Stock insuficiente para "${prod.nombre}". Solo quedan ${prod.stock} unidades.`);
          setProcesando(false);
          return;
        }
      }

      // 3. Descontar stock en MySQL para cada producto comprado
      for (const prod of inventarioBD) {
        const cantSolicitada = cantidadesCarrito[prod.id];
        if (cantSolicitada) {
          await actualizarProducto(prod.id, {
            ...prod,
            stock: prod.stock - cantSolicitada
          });
        }
      }

      // 4. Registrar la orden en MySQL
      const usuarioActivo = JSON.parse(localStorage.getItem('usuarioActivo'));
      const clienteIdentificador = usuarioActivo?.email || formData.nombre;
      const resumenItems = carrito.map(p => p.nombre).join(', ');

      const ordenGuardada = await crearOrden({
        cliente: clienteIdentificador,
        total: totalPago,
        estado: 'Pendiente',
        items: resumenItems
      });

      if (vaciarCarrito) vaciarCarrito();

      navigate('/compra-exitosa', {
        state: { orden: ordenGuardada.id, datosEnvio: formData }
      });
    } catch (error) {
      console.error("Error al procesar compra:", error);
      alert("Ocurrió un error al registrar tu compra en el servidor.");
    } finally {
      setProcesando(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <div className="container mt-5 text-center">
        <h3>Tu carrito está vacío</h3>
        <button className="btn btn-primary mt-3" onClick={() => navigate('/catalogo')}>Volver al Catálogo</button>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4 border-bottom pb-2">Checkout - Datos de Despacho</h2>
      <div className="row">
        <div className="col-md-7">
          <div className="card shadow-sm border-0 bg-light mb-4">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Nombre Completo</label>
                  <input type="text" className="form-control" name="nombre" value={formData.nombre} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Teléfono de Contacto</label>
                  <input type="tel" className="form-control" name="telefono" value={formData.telefono} onChange={handleChange} required />
                </div>
                <div className="row mb-3">
                  <div className="col-md-8">
                    <label className="form-label fw-bold">Dirección (Calle, Número, Depto)</label>
                    <input type="text" className="form-control" name="direccion" value={formData.direccion} onChange={handleChange} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Comuna</label>
                    <select className="form-select" name="comuna" value={formData.comuna} onChange={handleChange}>
                      <option value="Ñuñoa">Ñuñoa</option>
                      <option value="Santiago Centro">Santiago Centro</option>
                      <option value="Providencia">Providencia</option>
                      <option value="Macul">Macul</option>
                    </select>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold">Notas adicionales (Opcional)</label>
                  <textarea className="form-control" name="notas" rows="2" value={formData.notas} onChange={handleChange} placeholder="Ej: Dejar en conserjería"></textarea>
                </div>
                
                <button type="submit" className="btn btn-success w-100 fw-bold fs-5 mb-2" disabled={procesando}>
                  {procesando ? 'Procesando pago...' : `Confirmar y Pagar $${totalPago.toLocaleString('es-CL', { maximumFractionDigits: 0 })}`}
                </button>
                <button type="button" className="btn btn-outline-danger w-100 fw-bold" onClick={() => navigate('/compra-fallida')}>
                  Simular Error en Pago (Prueba de Rúbrica)
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5 className="card-title fw-bold">Resumen de tu pedido</h5>
              <hr />
              <ul className="list-group list-group-flush mb-3">
                {carrito.map((prod, i) => (
                  <li key={i} className="list-group-item d-flex justify-content-between px-0">
                    <span className="text-truncate me-2">{prod.nombre}</span>
                    <strong>${Math.round(prod.precio * 1.19).toLocaleString('es-CL')}</strong>
                  </li>
                ))}
              </ul>
              
              <div className="text-muted small border-top pt-2">
                <div className="d-flex justify-content-between mb-1">
                  <span>Subtotal:</span>
                  <span>${subtotal.toLocaleString('es-CL', { maximumFractionDigits: 0 })}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span>IVA (19%):</span>
                  <span>+${impuestoIVA.toLocaleString('es-CL', { maximumFractionDigits: 0 })}</span>
                </div>
                {descuento && (
                  <div className="d-flex justify-content-between mb-1 text-success fw-bold">
                    <span>Descuento ({descuento.porcentaje * 100}%):</span>
                    <span>-${montoDescuento.toLocaleString('es-CL', { maximumFractionDigits: 0 })}</span>
                  </div>
                )}
              </div>

              <div className="d-flex justify-content-between fs-5 fw-bold border-top pt-3">
                <span>Total a Pagar:</span>
                <span className="text-primary">${totalPago.toLocaleString('es-CL', { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;