const CLAVE_DATOS = "serinota_datos";
const cliente = () => window.supabaseClient;
const temporizadoresEjercicio = {};

let sesionActiva = null;
let usuarioActivo = null;

function clonar(objeto) {
  return JSON.parse(JSON.stringify(objeto));
}

function normalizarDatos(datos) {
  if (!datos || typeof datos !== "object") {
    return clonar(window.DATOS_EJEMPLO);
  }
  return {
    rutinas: Array.isArray(datos.rutinas) ? datos.rutinas : [],
    sesiones: Array.isArray(datos.sesiones) ? datos.sesiones : [],
    notas: Array.isArray(datos.notas) ? datos.notas : []
  };
}

function cargarDatosLocal() {
  const guardado = localStorage.getItem(CLAVE_DATOS);
  if (!guardado) {
    const inicial = clonar(window.DATOS_EJEMPLO);
    guardarDatosLocal(inicial);
    return inicial;
  }

  try {
    return normalizarDatos(JSON.parse(guardado));
  } catch (error) {
    const inicial = clonar(window.DATOS_EJEMPLO);
    guardarDatosLocal(inicial);
    return inicial;
  }
}

function guardarDatosLocal(datos) {
  localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
}

function reiniciarDatosLocal() {
  const inicial = clonar(window.DATOS_EJEMPLO);
  guardarDatosLocal(inicial);
  return inicial;
}

function obtenerNombreUsuario(user) {
  if (!user || !user.email) {
    return "usuario";
  }
  return user.email.split("@")[0];
}

async function inicializar() {
  const params = new URLSearchParams(window.location.search);
  const forzarDemo = params.get("modo") === "demo";

  if (!cliente() || forzarDemo) {
    sesionActiva = null;
    usuarioActivo = null;
    return { esDemo: true, usuario: null, colorPrincipal: null };
  }

  const { data } = await cliente().auth.getSession();
  if (!data || !data.session) {
    sesionActiva = null;
    usuarioActivo = null;
    return { esDemo: true, usuario: null, colorPrincipal: null };
  }

  sesionActiva = data.session;
  usuarioActivo = obtenerNombreUsuario(data.session.user);

  const { data: perfil } = await cliente()
    .from("perfiles")
    .select("color_principal")
    .eq("id", sesionActiva.user.id)
    .maybeSingle();

  if (!perfil) {
    const colorActual = localStorage.getItem("serinota_tema") || "rojo";
    await cliente().from("perfiles").insert({
      id: sesionActiva.user.id,
      usuario: usuarioActivo,
      color_principal: colorActual
    });
    return { esDemo: false, usuario: usuarioActivo, colorPrincipal: colorActual };
  }

  return {
    esDemo: false,
    usuario: usuarioActivo,
    colorPrincipal: perfil.color_principal
  };
}

function estaEnDemo() {
  return !sesionActiva;
}

async function cargarDatos() {
  if (estaEnDemo()) {
    return cargarDatosLocal();
  }

  const [resRutinas, resEjercicios, resSesiones, resNotas] = await Promise.all([
    cliente().from("rutinas").select("id, nombre, creado_en").order("creado_en", { ascending: true }),
    cliente().from("ejercicios_rutina").select("id, rutina_id, nombre, nota, series, orden").order("orden", { ascending: true }),
    cliente().from("sesiones").select("id, rutina_id, rutina_nombre, fecha, ejercicios, creado_en").order("fecha", { ascending: false }),
    cliente().from("notas").select("id, fecha, texto, creado_en").order("fecha", { ascending: false }).order("creado_en", { ascending: false })
  ]);

  const ejerciciosPorRutina = {};
  (resEjercicios.data || []).forEach((ej) => {
    if (!ejerciciosPorRutina[ej.rutina_id]) {
      ejerciciosPorRutina[ej.rutina_id] = [];
    }
    ejerciciosPorRutina[ej.rutina_id].push({
      id: ej.id,
      nombre: ej.nombre,
      nota: ej.nota || "",
      series: Array.isArray(ej.series) ? ej.series : []
    });
  });

  const rutinas = (resRutinas.data || []).map((r) => ({
    id: r.id,
    nombre: r.nombre,
    ejercicios: ejerciciosPorRutina[r.id] || []
  }));

  const sesiones = (resSesiones.data || []).map((s) => ({
    id: s.id,
    fecha: s.fecha,
    rutinaId: s.rutina_id,
    rutinaNombre: s.rutina_nombre,
    ejercicios: Array.isArray(s.ejercicios) ? s.ejercicios : []
  }));

  const notas = (resNotas.data || []).map((n) => ({
    id: n.id,
    fecha: n.fecha,
    texto: n.texto
  }));

  return { rutinas, sesiones, notas };
}

async function crearRutina(nombre, datosLocales) {
  if (estaEnDemo()) {
    const rutina = {
      id: "rutina-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      nombre,
      ejercicios: []
    };
    datosLocales.rutinas.push(rutina);
    guardarDatosLocal(datosLocales);
    return rutina;
  }

  const { data, error } = await cliente()
    .from("rutinas")
    .insert({ nombre })
    .select("id, nombre")
    .single();

  if (error || !data) {
    return null;
  }
  const rutina = { id: data.id, nombre: data.nombre, ejercicios: [] };
  datosLocales.rutinas.push(rutina);
  return rutina;
}

async function eliminarRutina(rutinaId, datosLocales) {
  datosLocales.rutinas = datosLocales.rutinas.filter((item) => item.id !== rutinaId);
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }
  await cliente().from("rutinas").delete().eq("id", rutinaId);
}

async function crearEjercicio(rutina, nombre, datosLocales) {
  const seriesIniciales = [{ reps: 10, peso: 0 }];
  if (estaEnDemo()) {
    const ej = {
      id: "ej-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      nombre,
      nota: "",
      series: seriesIniciales
    };
    rutina.ejercicios.push(ej);
    guardarDatosLocal(datosLocales);
    return ej;
  }

  const { data, error } = await cliente()
    .from("ejercicios_rutina")
    .insert({
      rutina_id: rutina.id,
      nombre,
      nota: "",
      series: seriesIniciales,
      orden: rutina.ejercicios.length
    })
    .select("id, nombre, nota, series")
    .single();

  if (error || !data) {
    return null;
  }
  const ej = {
    id: data.id,
    nombre: data.nombre,
    nota: data.nota || "",
    series: Array.isArray(data.series) ? data.series : seriesIniciales
  };
  rutina.ejercicios.push(ej);
  return ej;
}

function actualizarEjercicio(ejercicio, datosLocales, inmediato) {
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }

  const enviar = async () => {
    await cliente()
      .from("ejercicios_rutina")
      .update({
        nombre: ejercicio.nombre,
        nota: ejercicio.nota || "",
        series: ejercicio.series
      })
      .eq("id", ejercicio.id);
  };

  if (temporizadoresEjercicio[ejercicio.id]) {
    clearTimeout(temporizadoresEjercicio[ejercicio.id]);
  }

  if (inmediato) {
    enviar();
  } else {
    temporizadoresEjercicio[ejercicio.id] = setTimeout(enviar, 400);
  }
}

async function reordenarEjercicios(rutina, datosLocales) {
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }

  await Promise.all(
    rutina.ejercicios.map((ej, indice) =>
      cliente()
        .from("ejercicios_rutina")
        .update({ orden: indice })
        .eq("id", ej.id)
    )
  );
}

async function eliminarEjercicio(rutina, ejercicioId, datosLocales) {
  rutina.ejercicios = rutina.ejercicios.filter((item) => item.id !== ejercicioId);
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }
  await cliente().from("ejercicios_rutina").delete().eq("id", ejercicioId);
}

async function crearSesion(sesion, datosLocales) {
  if (estaEnDemo()) {
    const nueva = {
      id: "sesion-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      ...sesion
    };
    datosLocales.sesiones.unshift(nueva);
    guardarDatosLocal(datosLocales);
    return nueva;
  }

  const { data, error } = await cliente()
    .from("sesiones")
    .insert({
      rutina_id: sesion.rutinaId,
      rutina_nombre: sesion.rutinaNombre,
      fecha: sesion.fecha,
      ejercicios: sesion.ejercicios
    })
    .select("id, rutina_id, rutina_nombre, fecha, ejercicios")
    .single();

  if (error || !data) {
    return null;
  }
  const nueva = {
    id: data.id,
    fecha: data.fecha,
    rutinaId: data.rutina_id,
    rutinaNombre: data.rutina_nombre,
    ejercicios: data.ejercicios
  };
  datosLocales.sesiones.unshift(nueva);
  return nueva;
}

async function eliminarSesion(sesionId, datosLocales) {
  datosLocales.sesiones = datosLocales.sesiones.filter((item) => item.id !== sesionId);
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }
  await cliente().from("sesiones").delete().eq("id", sesionId);
}

async function crearNota(fecha, texto, datosLocales) {
  if (estaEnDemo()) {
    const nota = {
      id: "nota-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      fecha,
      texto
    };
    datosLocales.notas.unshift(nota);
    guardarDatosLocal(datosLocales);
    return nota;
  }

  const { data, error } = await cliente()
    .from("notas")
    .insert({ fecha, texto })
    .select("id, fecha, texto")
    .single();

  if (error || !data) {
    return null;
  }
  datosLocales.notas.unshift(data);
  return data;
}

async function actualizarNota(nota, datosLocales) {
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }
  await cliente()
    .from("notas")
    .update({ fecha: nota.fecha, texto: nota.texto })
    .eq("id", nota.id);
}

async function eliminarNota(notaId, datosLocales) {
  datosLocales.notas = datosLocales.notas.filter((item) => item.id !== notaId);
  if (estaEnDemo()) {
    guardarDatosLocal(datosLocales);
    return;
  }
  await cliente().from("notas").delete().eq("id", notaId);
}

async function guardarColor(color) {
  localStorage.setItem("serinota_tema", color);
  if (estaEnDemo()) {
    return;
  }
  await cliente()
    .from("perfiles")
    .update({ color_principal: color })
    .eq("id", sesionActiva.user.id);
}

async function cerrarSesion() {
  if (cliente()) {
    await cliente().auth.signOut();
  }
  sesionActiva = null;
  usuarioActivo = null;
  window.location.href = "../index.html";
}

window.Almacenamiento = {
  inicializar,
  estaEnDemo,
  cargarDatos,
  reiniciarDatos: reiniciarDatosLocal,
  crearRutina,
  eliminarRutina,
  crearEjercicio,
  actualizarEjercicio,
  reordenarEjercicios,
  eliminarEjercicio,
  crearSesion,
  eliminarSesion,
  crearNota,
  actualizarNota,
  eliminarNota,
  guardarColor,
  cerrarSesion
};
