import { useState } from 'react';
import { loginUsuario } from '../services/usuarioService';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    try {
      setCargando(true);
      const usuarioValido = await loginUsuario(email, password);

      localStorage.setItem('usuarioActivo', JSON.stringify({
        id: usuarioValido.id,
        nombre: usuarioValido.nombre,
        email: usuarioValido.email,
        rol: usuarioValido.rol
      }));

      if (usuarioValido.rol === 'admin') {
        window.location.href = '/admin';
      } else if (usuarioValido.rol === 'vendedor') {
        window.location.href = '/vendedor';
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      setError(err.message || 'Correo o contraseña incorrectos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container mt-5">
      <section style={{ maxWidth: '400px', margin: '40px auto' }}>
        <h2 className="text-center mb-3">Iniciar Sesión</h2>
        <p className="text-center text-muted mb-4">Ingresa a tu cuenta para gestionar el sistema.</p>
        
        {error && <div className="alert alert-danger text-center fw-bold">{error}</div>}

        <form onSubmit={handleSubmit} noValidate className="shadow p-4 rounded bg-light">
          <div className="mb-3">
            <label htmlFor="correo-login" className="form-label fw-bold">Correo Electrónico:</label>
            <input 
              type="email" 
              className="form-control"
              id="correo-login" 
              placeholder="ejemplo@milsabores.cl" 
              required 
              maxLength="100"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="pass-login" className="form-label fw-bold">Contraseña:</label>
            <input 
              type="password" 
              className="form-control"
              id="pass-login" 
              required 
              minLength="4" 
              maxLength="20"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="btn btn-dark w-100 fw-bold" disabled={cargando}>
            {cargando ? 'Validando...' : 'Ingresar'}
          </button>
        </form>
        
        <div className="mt-4 p-3 bg-white border rounded small text-muted">
          <p className="fw-bold mb-1 border-bottom pb-1">Cuentas en MySQL (DataLoader)</p>
          <ul className="mb-0 ps-3">
            <li><strong>Admin:</strong> admin@milsabores.cl (Clave: admin123)</li>
            <li><strong>Vendedor:</strong> vendedor@milsabores.cl (Clave: vendedor123)</li>
            <li><strong>Cliente:</strong> cliente@milsabores.cl (Clave: cliente123)</li>
          </ul>
        </div>
      </section>
    </main>
  );
};

export default Login;