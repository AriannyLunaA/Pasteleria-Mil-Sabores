const API_URL = "http://localhost:8080/api/usuarios";


export const loginUsuario = async (email, password) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo: email, password }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.mensaje || "Correo o contraseña incorrectos");
  }

  const usuario = await res.json();
  return {
    ...usuario,
    email: usuario.correo,
    rol: usuario.rol.toLowerCase(),
  };
};

export const registrarUsuario = async (usuario) => {
  const res = await fetch(`${API_URL}/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: usuario.nombre,
      correo: usuario.correo || usuario.email,
      password: usuario.password,
      rol: "CLIENTE",
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.mensaje || "Error al registrar usuario");
  }

  const usuarioCreado = await res.json();
  return {
    ...usuarioCreado,
    email: usuarioCreado.correo,
    rol: usuarioCreado.rol.toLowerCase(),
  };
};

export const obtenerUsuarios = async () => {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Error al obtener usuarios");

  const lista = await res.json();
  return lista.map((u) => ({
    ...u,
    email: u.correo,
    rol: u.rol.toLowerCase(),
  }));
};

export const actualizarUsuario = async (id, usuario) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: usuario.nombre,
      correo: usuario.correo || usuario.email,
      rol: usuario.rol.toUpperCase(),
    }),
  });

  if (!res.ok) throw new Error("Error al actualizar usuario");

  const actualizado = await res.json();
  return {
    ...actualizado,
    email: actualizado.correo,
    rol: actualizado.rol.toLowerCase(),
  };
};