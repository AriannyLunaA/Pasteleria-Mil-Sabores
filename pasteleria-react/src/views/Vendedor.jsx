import { useState, useEffect } from 'react';
import { obtenerProductos } from '../services/productoService';
import { obtenerOrdenes } from '../services/ordenService';

const Vendedor = () => {
  const [productos, setProductos] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [vistaActiva, setVistaActiva] = useState('productos'); // 'productos' o 'ordenes'
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [datosProductos, datosOrdenes] = await Promise.all([
          obtenerProductos(),
          obtenerOrdenes()
        ]);
        setProductos(datosProductos);
        setOrdenes(datosOrdenes);
      } catch (error) {
        console.error("Error al obtener datos en Vendedor:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
        <h2>Panel de Vendedor</h2>
        <div className="btn-group shadow-sm">
          <button 
            className={`btn ${vistaActiva === 'productos' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => { setVistaActiva('productos'); setOrdenSeleccionada(null); }}
          >
            Lista de Productos
          </button>
          <button 
            className={`btn ${vistaActiva === 'ordenes' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => { setVistaActiva('ordenes'); setProductoSeleccionado(null); }}
          >
            Lista de Órdenes
          </button>
        </div>
      </div>

      {/* SECCIÓN 1: PRODUCTOS Y DETALLE */}
      {vistaActiva === 'productos' && (
        <div className="row">
          <div className="col-md-7">
            <h4 className="mb-3">Catálogo y Stock</h4>
            {cargando ? (
              <p className="text-muted">Cargando productos desde la base de datos...</p>
            ) : productos.length === 0 ? (
              <div className="alert alert-warning">No hay productos registrados en el sistema.</div>
            ) : (
              <div className="list-group shadow-sm">
                {productos.map(prod => (
                  <div 
                    key={prod.id} 
                    className="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setProductoSeleccionado(prod)}
                  >
                    <div className="d-flex align-items-center">
                      <img src={prod.imagen} alt={prod.nombre} style={{ width: '45px', height: '45px', objectFit: 'cover' }} className="rounded me-3" />
                      <div>
                        <h6 className="mb-0 fw-bold">{prod.nombre}</h6>
                        <small className="text-muted">{prod.categoria}</small>
                      </div>
                    </div>
                    <span className="badge bg-success">${prod.precio.toLocaleString('es-CL')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-md-5">
            <div className="card shadow-sm border-0 bg-light">
              <div className="card-body">
                <h5 className="card-title fw-bold">Detalle del Producto</h5>
                <hr />
                {productoSeleccionado ? (
                  <div>
                    <img src={productoSeleccionado.imagen} alt={productoSeleccionado.nombre} className="img-fluid rounded mb-3" style={{ maxHeight: '160px', width: '100%', objectFit: 'cover' }} />
                    <p><strong>Nombre:</strong> {productoSeleccionado.nombre}</p>
                    <p><strong>Categoría:</strong> {productoSeleccionado.categoria}</p>
                    <p><strong>Descripción:</strong> {productoSeleccionado.descripcion}</p>
                    <p><strong>Precio:</strong> ${productoSeleccionado.precio.toLocaleString('es-CL')}</p>
                    <p><strong>Stock Disponible:</strong> <span className="badge bg-info text-dark">{productoSeleccionado.stock} unidades</span></p>
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">Selecciona un producto de la lista para ver su detalle completo.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN 2: ÓRDENES Y DETALLE */}
      {vistaActiva === 'ordenes' && (
        <div className="row">
          <div className="col-md-7">
            <h4 className="mb-3">Órdenes de Clientes</h4>
            {cargando ? (
              <p className="text-muted">Cargando órdenes desde la base de datos...</p>
            ) : ordenes.length === 0 ? (
              <div className="alert alert-info">Aún no hay órdenes registradas por los clientes.</div>
            ) : (
              <div className="list-group shadow-sm">
                {ordenes.map(ord => (
                  <div 
                    key={ord.id} 
                    className="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setOrdenSeleccionada(ord)}
                  >
                    <div>
                      <h6 className="mb-0 fw-bold">Orden #{ord.id} - {ord.cliente}</h6>
                      <small className="text-muted">Fecha: {ord.fecha}</small>
                    </div>
                    <div>
                      <span className={`badge me-2 ${ord.estado === 'Pendiente' ? 'bg-warning text-dark' : 'bg-primary'}`}>{ord.estado}</span>
                      <span className="fw-bold text-success">${ord.total.toLocaleString('es-CL')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-md-5">
            <div className="card shadow-sm border-0 bg-light">
              <div className="card-body">
                <h5 className="card-title fw-bold">Detalle de la Orden</h5>
                <hr />
                {ordenSeleccionada ? (
                  <div>
                    <p><strong>Nº de Orden:</strong> #{ordenSeleccionada.id}</p>
                    <p><strong>Cliente:</strong> {ordenSeleccionada.cliente}</p>
                    <p><strong>Fecha:</strong> {ordenSeleccionada.fecha}</p>
                    <p><strong>Estado:</strong> <span className="badge bg-secondary">{ordenSeleccionada.estado}</span></p>
                    <p className="mb-1 fw-bold">Productos solicitados:</p>
                    <ul className="list-group mb-3">
                      {(ordenSeleccionada.items ? ordenSeleccionada.items.split(', ') : []).map((item, idx) => (
                        <li key={idx} className="list-group-item py-1 bg-white small">{item}</li>
                      ))}
                    </ul>
                    <div className="d-flex justify-content-between fs-5 border-top pt-2">
                      <span>Total:</span>
                      <strong className="text-primary">${ordenSeleccionada.total.toLocaleString('es-CL')}</strong>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">Selecciona una orden de la lista para ver su detalle.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vendedor;