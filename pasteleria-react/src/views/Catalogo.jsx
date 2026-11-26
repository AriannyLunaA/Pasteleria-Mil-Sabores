import { useState, useEffect, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { obtenerProductos } from '../services/productoService';

const Catalogo = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const { agregarAlCarrito } = useContext(CartContext);

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        const datos = await obtenerProductos();
        setProductos(datos);
      } catch (error) {
        console.error("Error al obtener el catálogo desde el backend:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarCatalogo();
  }, []);

  if (cargando) {
    return (
      <div className="text-center mt-5">
        <h4>Cargando nuestro catálogo...</h4>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h2 className="mb-4 text-center border-bottom pb-2">Nuestro Catálogo</h2>
      
      {productos.length === 0 ? (
        <div className="alert alert-warning text-center">No hay productos disponibles en este momento.</div>
      ) : (
        <div className="row">
          {productos.map(producto => {
            const precioConIva = Math.round(producto.precio * 1.19);

            return (
              <div className="col-md-4 mb-4" key={producto.id}>
                <div className="card h-100 shadow-sm border-0 bg-light">
                  <img 
                    src={producto.imagen} 
                    className="card-img-top" 
                    alt={producto.nombre} 
                    style={{ height: '250px', objectFit: 'cover' }} 
                  />
                  <div className="card-body d-flex flex-column">
                    <span className="badge bg-secondary mb-2 align-self-start">{producto.categoria}</span>
                    <h5 className="card-title fw-bold">{producto.nombre}</h5>
                    <p className="card-text text-muted">{producto.descripcion}</p>
                    
                    <div className="d-flex justify-content-between align-items-center mt-auto">
                      <div>
                        <h4 className="text-primary mb-0">${precioConIva.toLocaleString('es-CL')}</h4>
                        <small className="text-muted" style={{ fontSize: '0.75rem' }}>IVA incluido</small>
                      </div>
                      <small className="text-muted">Stock: {producto.stock}</small>
                    </div>
                    
                    <button 
                      className="btn btn-danger mt-3 w-100"
                      onClick={() => agregarAlCarrito(producto)}
                      disabled={producto.stock <= 0}
                    >
                      {producto.stock > 0 ? 'Agregar al Carrito' : 'Sin Stock'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Catalogo;