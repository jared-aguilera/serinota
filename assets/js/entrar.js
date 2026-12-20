const formulario = document.getElementById("form-entrar");
const campoUsuario = document.getElementById("usuario");
const campoContrasena = document.getElementById("contrasena");
const mensaje = document.getElementById("mensaje-entrar");
const botonSubmit = formulario ? formulario.querySelector('button[type="submit"]') : null;

function mostrarMensaje(texto) {
  mensaje.textContent = texto;
  mensaje.removeAttribute("hidden");
}

function ocultarMensaje() {
  mensaje.textContent = "";
  mensaje.setAttribute("hidden", "");
}

function construirCorreo(usuario) {
  if (usuario.includes("@")) {
    return usuario.toLowerCase();
  }
  const dominio = window.APP_CONFIG ? window.APP_CONFIG.DOMINIO_USUARIO : "@sn.com";
  return usuario.toLowerCase() + dominio;
}

async function verificarSesionActiva() {
  if (!window.supabaseClient) {
    return;
  }
  const { data } = await window.supabaseClient.auth.getSession();
  if (data && data.session) {
    window.location.href = "panel.html";
  }
}

if (formulario) {
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    ocultarMensaje();

    const usuario = campoUsuario.value.trim();
    const contrasena = campoContrasena.value;

    if (!usuario || !contrasena) {
      mostrarMensaje("Ingresa tu usuario y contraseña.");
      return;
    }

    if (!window.supabaseClient) {
      mostrarMensaje("No se pudo conectar con Supabase.");
      return;
    }

    botonSubmit.disabled = true;
    botonSubmit.textContent = "Entrando...";

    const correo = construirCorreo(usuario);
    const { error } = await window.supabaseClient.auth.signInWithPassword({
      email: correo,
      password: contrasena
    });

    if (error) {
      mostrarMensaje("Usuario o contraseña incorrectos.");
      botonSubmit.disabled = false;
      botonSubmit.textContent = "Entrar";
      return;
    }

    window.location.href = "panel.html";
  });
}

verificarSesionActiva();
