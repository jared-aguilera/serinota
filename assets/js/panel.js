let datos = { rutinas: [], sesiones: [], notas: [] };
let rutinaActivaId = null;
let accionConfirmada = null;
let notaActivaId = null;
let ejercicioActivo = null;

const ahoraInicial = new Date();
let mesCalendario = ahoraInicial.getMonth();
let anioCalendario = ahoraInicial.getFullYear();
let fechaSeleccionada = null;

const botonesNav = document.querySelectorAll(".nav-btn");
const vistas = {
  rutinas: document.getElementById("vista-rutinas"),
  historial: document.getElementById("vista-historial"),
  notas: document.getElementById("vista-notas"),
  ajustes: document.getElementById("vista-ajustes")
};

const listaRutinasContenedor = document.getElementById("lista-rutinas-contenedor");
const detalleRutinaContenedor = document.getElementById("detalle-rutina-contenedor");
const listaRutinasEl = document.getElementById("lista-rutinas");
const listaEjerciciosEl = document.getElementById("lista-ejercicios");
const tituloRutinaActiva = document.getElementById("titulo-rutina-activa");
const formNuevaRutina = document.getElementById("form-nueva-rutina");
const inputNuevaRutina = document.getElementById("input-nueva-rutina");
const formNuevoEjercicio = document.getElementById("form-nuevo-ejercicio");
const inputNuevoEjercicio = document.getElementById("input-nuevo-ejercicio");
const btnVolverRutinas = document.getElementById("btn-volver-rutinas");
const btnEliminarRutina = document.getElementById("btn-eliminar-rutina");
const formGuardarSesion = document.getElementById("form-guardar-sesion");
const inputFechaSesion = document.getElementById("input-fecha-sesion");
const ultimaVezRutina = document.getElementById("ultima-vez-rutina");

const tituloMes = document.getElementById("titulo-mes");
const cuadriculaCalendario = document.getElementById("cuadricula-calendario");
const btnMesAnterior = document.getElementById("btn-mes-anterior");
const btnMesSiguiente = document.getElementById("btn-mes-siguiente");
const btnLimpiarFecha = document.getElementById("btn-limpiar-fecha");
const listaSesionesEl = document.getElementById("lista-sesiones");

const formNota = document.getElementById("form-nota");
const inputFechaNota = document.getElementById("input-fecha-nota");
const inputTextoNota = document.getElementById("input-texto-nota");
const listaNotasEl = document.getElementById("lista-notas");
const btnReiniciarDatos = document.getElementById("btn-reiniciar-datos");
const tarjetaCuenta = document.getElementById("tarjeta-cuenta");
const tarjetaDatosLocales = document.getElementById("tarjeta-datos-locales");
const textoUsuarioActivo = document.getElementById("texto-usuario-activo");
const saludoUsuario = document.getElementById("saludo-usuario");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
const btnSalirInicio = document.getElementById("btn-salir-inicio");

const modalConfirmacion = document.getElementById("modal-confirmacion");
const modalTitulo = document.getElementById("modal-titulo");
const modalMensaje = document.getElementById("modal-mensaje");
const modalCancelar = document.getElementById("modal-cancelar");
const modalConfirmar = document.getElementById("modal-confirmar");

const modalNota = document.getElementById("modal-nota");
const modalNotaFecha = document.getElementById("modal-nota-fecha");
const modalNotaCerrar = document.getElementById("modal-nota-cerrar");
const modalNotaLectura = document.getElementById("modal-nota-lectura");
const modalNotaTexto = document.getElementById("modal-nota-texto");
const modalNotaEditar = document.getElementById("modal-nota-editar");
const formEditarNota = document.getElementById("form-editar-nota");
const editarNotaFecha = document.getElementById("editar-nota-fecha");
const editarNotaTexto = document.getElementById("editar-nota-texto");
const editarNotaCancelar = document.getElementById("editar-nota-cancelar");

const modalEditarEjercicio = document.getElementById("modal-editar-ejercicio");
const formEditarEjercicio = document.getElementById("form-editar-ejercicio");
const inputEditarEjercicio = document.getElementById("input-editar-ejercicio");
const editarEjercicioCancelar = document.getElementById("editar-ejercicio-cancelar");

function obtenerHoy() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return ahora.getFullYear() + "-" + mes + "-" + dia;
}

function formatearFechaCorta(fechaIso) {
  const partes = fechaIso.split("-");
  if (partes.length !== 3) {
    return fechaIso;
  }
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function abrirModal(titulo, mensaje, textoConfirmar, alConfirmar, soloAceptar) {
  modalTitulo.textContent = titulo;
  modalMensaje.textContent = mensaje;
  modalConfirmar.textContent = textoConfirmar || "Eliminar";
  if (soloAceptar) {
    modalCancelar.setAttribute("hidden", "");
  } else {
    modalCancelar.removeAttribute("hidden");
  }
  accionConfirmada = alConfirmar;
  modalConfirmacion.removeAttribute("hidden");
}

function cerrarModal() {
  accionConfirmada = null;
  modalConfirmacion.setAttribute("hidden", "");
}

function abrirModalNota(nota, iniciarEdicion) {
  notaActivaId = nota.id;
  modalNotaFecha.textContent = formatearFechaCorta(nota.fecha);
  modalNotaTexto.textContent = nota.texto;
  editarNotaFecha.value = nota.fecha;
  editarNotaTexto.value = nota.texto;

  if (iniciarEdicion) {
    modalNotaLectura.setAttribute("hidden", "");
    formEditarNota.removeAttribute("hidden");
  } else {
    formEditarNota.setAttribute("hidden", "");
    modalNotaLectura.removeAttribute("hidden");
  }

  modalNota.removeAttribute("hidden");
}

function cerrarModalNota() {
  notaActivaId = null;
  modalNota.setAttribute("hidden", "");
}

function abrirModalEditarEjercicio(ejercicio) {
  ejercicioActivo = ejercicio;
  inputEditarEjercicio.value = ejercicio.nombre;
  modalEditarEjercicio.removeAttribute("hidden");
  inputEditarEjercicio.focus();
}

function cerrarModalEditarEjercicio() {
  ejercicioActivo = null;
  modalEditarEjercicio.setAttribute("hidden", "");
}

function obtenerUltimaFechaRutina(rutinaId, fechaLimite) {
  const sesionesOrdenadas = datos.sesiones
    .filter((sesion) => sesion.rutinaId === rutinaId && sesion.fecha < fechaLimite)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return sesionesOrdenadas.length ? sesionesOrdenadas[0].fecha : null;
}

function obtenerNotaAnterior(rutinaId, nombreEjercicio, fechaLimite) {
  const objetivo = nombreEjercicio.trim().toLowerCase();
  const sesionesOrdenadas = datos.sesiones
    .filter((sesion) => sesion.rutinaId === rutinaId && sesion.fecha < fechaLimite)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  for (let i = 0; i < sesionesOrdenadas.length; i += 1) {
    const sesion = sesionesOrdenadas[i];
    const ej = sesion.ejercicios.find((item) => item.nombre.trim().toLowerCase() === objetivo);
    if (ej && ej.nota && ej.nota.trim()) {
      return ej.nota.trim();
    }
  }
  return null;
}

function actualizarUltimaVez(rutinaId) {
  const fechaLimite = inputFechaSesion.value || obtenerHoy();
  const ultimaFecha = obtenerUltimaFechaRutina(rutinaId, fechaLimite);
  if (ultimaFecha) {
    ultimaVezRutina.textContent = "Última vez: " + formatearFechaCorta(ultimaFecha);
  } else {
    ultimaVezRutina.textContent = "Sin sesiones anteriores";
  }
  ultimaVezRutina.removeAttribute("hidden");
}

function obtenerSerieAnterior(rutinaId, nombreEjercicio, indiceSerie, fechaLimite) {
  const objetivo = nombreEjercicio.trim().toLowerCase();
  const sesionesOrdenadas = datos.sesiones
    .filter((sesion) => sesion.rutinaId === rutinaId && sesion.fecha < fechaLimite)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  for (let i = 0; i < sesionesOrdenadas.length; i += 1) {
    const sesion = sesionesOrdenadas[i];
    const ej = sesion.ejercicios.find((item) => item.nombre.trim().toLowerCase() === objetivo);
    if (ej && ej.series[indiceSerie]) {
      return {
        reps: ej.series[indiceSerie].reps,
        peso: ej.series[indiceSerie].peso
      };
    }
  }
  return null;
}

function cambiarVista(nombreVista) {
  Object.keys(vistas).forEach((clave) => {
    if (clave === nombreVista) {
      vistas[clave].removeAttribute("hidden");
    } else {
      vistas[clave].setAttribute("hidden", "");
    }
  });

  botonesNav.forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.vista === nombreVista);
  });

  if (nombreVista === "rutinas") {
    rutinaActivaId = null;
    renderizarRutinas();
  }

  if (nombreVista === "historial") {
    renderizarCalendario();
    renderizarSesiones();
  }
}

function renderizarRutinas() {
  listaRutinasContenedor.removeAttribute("hidden");
  detalleRutinaContenedor.setAttribute("hidden", "");
  listaRutinasEl.innerHTML = "";

  if (!datos.rutinas.length) {
    const vacio = document.createElement("p");
    vacio.className = "estado-vacio";
    vacio.textContent = "Aún no tienes rutinas. Crea la primera arriba.";
    listaRutinasEl.appendChild(vacio);
    return;
  }

  datos.rutinas.forEach((rutina) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "tarjeta-rutina";

    const nombre = document.createElement("span");
    nombre.className = "tarjeta-rutina-nombre";
    nombre.textContent = rutina.nombre;

    const meta = document.createElement("span");
    meta.className = "tarjeta-rutina-meta";
    const total = rutina.ejercicios.length;
    meta.textContent = total === 1 ? "1 ejercicio" : total + " ejercicios";

    boton.appendChild(nombre);
    boton.appendChild(meta);
    boton.addEventListener("click", () => abrirRutina(rutina.id));
    listaRutinasEl.appendChild(boton);
  });
}

function abrirRutina(id) {
  const rutina = datos.rutinas.find((item) => item.id === id);
  if (!rutina) {
    return;
  }

  rutinaActivaId = id;
  listaRutinasContenedor.setAttribute("hidden", "");
  detalleRutinaContenedor.removeAttribute("hidden");
  tituloRutinaActiva.textContent = rutina.nombre;
  inputFechaSesion.value = obtenerHoy();
  renderizarEjercicios(rutina);
}

function renderizarEjercicios(rutina) {
  actualizarUltimaVez(rutina.id);
  listaEjerciciosEl.innerHTML = "";

  if (!rutina.ejercicios.length) {
    const vacio = document.createElement("p");
    vacio.className = "estado-vacio";
    vacio.textContent = "Agrega tu primer ejercicio a esta rutina.";
    listaEjerciciosEl.appendChild(vacio);
    return;
  }

  rutina.ejercicios.forEach((ejercicio, indiceEjercicio) => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta-ejercicio";

    const encabezado = document.createElement("div");
    encabezado.className = "encabezado-ejercicio";

    const titulo = document.createElement("h2");
    titulo.className = "nombre-ejercicio";
    titulo.textContent = ejercicio.nombre;

    const accionesEj = document.createElement("div");
    accionesEj.className = "acciones-ejercicio";

    const btnSubir = document.createElement("button");
    btnSubir.type = "button";
    btnSubir.className = "btn-mover";
    btnSubir.textContent = "↑";
    btnSubir.setAttribute("aria-label", "Subir ejercicio");
    btnSubir.disabled = indiceEjercicio === 0;
    btnSubir.addEventListener("click", async () => {
      const lista = rutina.ejercicios;
      const temp = lista[indiceEjercicio - 1];
      lista[indiceEjercicio - 1] = lista[indiceEjercicio];
      lista[indiceEjercicio] = temp;
      renderizarEjercicios(rutina);
      await window.Almacenamiento.reordenarEjercicios(rutina, datos);
    });

    const btnBajar = document.createElement("button");
    btnBajar.type = "button";
    btnBajar.className = "btn-mover";
    btnBajar.textContent = "↓";
    btnBajar.setAttribute("aria-label", "Bajar ejercicio");
    btnBajar.disabled = indiceEjercicio === rutina.ejercicios.length - 1;
    btnBajar.addEventListener("click", async () => {
      const lista = rutina.ejercicios;
      const temp = lista[indiceEjercicio + 1];
      lista[indiceEjercicio + 1] = lista[indiceEjercicio];
      lista[indiceEjercicio] = temp;
      renderizarEjercicios(rutina);
      await window.Almacenamiento.reordenarEjercicios(rutina, datos);
    });

    accionesEj.appendChild(btnSubir);
    accionesEj.appendChild(btnBajar);

    encabezado.appendChild(titulo);
    encabezado.appendChild(accionesEj);
    tarjeta.appendChild(encabezado);

    const filaAcciones = document.createElement("div");
    filaAcciones.className = "fila-acciones-ejercicio";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-texto";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirModalEditarEjercicio(ejercicio));

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn-texto btn-peligro";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => {
      abrirModal(
        "Eliminar ejercicio",
        "¿Quieres eliminar este ejercicio y sus series?",
        "Eliminar",
        async () => {
          await window.Almacenamiento.eliminarEjercicio(rutina, ejercicio.id, datos);
          renderizarEjercicios(rutina);
        }
      );
    });

    filaAcciones.appendChild(btnEditar);
    filaAcciones.appendChild(btnEliminar);
    tarjeta.appendChild(filaAcciones);

    const tabla = document.createElement("div");
    tabla.className = "tabla-series";

    const etiquetas = document.createElement("div");
    etiquetas.className = "fila-serie-etiquetas";
    etiquetas.innerHTML = "<span>Serie</span><span>Reps</span><span>Peso / Placa</span><span></span>";
    tabla.appendChild(etiquetas);

    ejercicio.series.forEach((serie, indice) => {
      const bloqueSerie = document.createElement("div");
      bloqueSerie.className = "bloque-serie";

      const fila = document.createElement("div");
      fila.className = "fila-serie";

      const num = document.createElement("span");
      num.className = "numero-serie";
      num.textContent = String(indice + 1);

      const inputReps = document.createElement("input");
      inputReps.type = "text";
      inputReps.maxLength = 30;
      inputReps.className = "input-serie";
      inputReps.value = serie.reps !== undefined && serie.reps !== null ? serie.reps : "";
      inputReps.addEventListener("input", () => {
        serie.reps = inputReps.value;
        window.Almacenamiento.actualizarEjercicio(ejercicio, datos, false);
      });

      const inputPeso = document.createElement("input");
      inputPeso.type = "text";
      inputPeso.maxLength = 24;
      inputPeso.className = "input-serie";
      inputPeso.value = serie.peso !== undefined && serie.peso !== null ? serie.peso : "";
      inputPeso.addEventListener("input", () => {
        serie.peso = inputPeso.value;
        window.Almacenamiento.actualizarEjercicio(ejercicio, datos, false);
      });

      const btnQuitar = document.createElement("button");
      btnQuitar.type = "button";
      btnQuitar.className = "btn-quitar-serie";
      btnQuitar.textContent = "×";
      btnQuitar.setAttribute("aria-label", "Quitar serie");
      btnQuitar.addEventListener("click", () => {
        abrirModal(
          "Quitar serie",
          "¿Quieres quitar la serie " + (indice + 1) + " de " + ejercicio.nombre + "?",
          "Quitar",
          () => {
            ejercicio.series.splice(indice, 1);
            window.Almacenamiento.actualizarEjercicio(ejercicio, datos, true);
            renderizarEjercicios(rutina);
          }
        );
      });

      fila.appendChild(num);
      fila.appendChild(inputReps);
      fila.appendChild(inputPeso);
      fila.appendChild(btnQuitar);
      bloqueSerie.appendChild(fila);

      const fechaLimite = inputFechaSesion.value || obtenerHoy();
      const anterior = obtenerSerieAnterior(rutina.id, ejercicio.nombre, indice, fechaLimite);
      if (anterior) {
        const gridAnterior = document.createElement("div");
        gridAnterior.className = "serie-anterior-grid";

        const etiqueta = document.createElement("span");
        etiqueta.className = "serie-anterior-etiqueta";
        etiqueta.textContent = "Anterior";

        const repsAnt = document.createElement("span");
        repsAnt.className = "serie-anterior-reps";
        repsAnt.textContent = String(anterior.reps !== undefined && anterior.reps !== null ? anterior.reps : "");

        const pesoAnt = document.createElement("span");
        pesoAnt.className = "serie-anterior-peso";
        pesoAnt.textContent = String(anterior.peso !== undefined && anterior.peso !== null ? anterior.peso : "");

        gridAnterior.appendChild(etiqueta);
        gridAnterior.appendChild(repsAnt);
        gridAnterior.appendChild(pesoAnt);
        bloqueSerie.appendChild(gridAnterior);
      }

      tabla.appendChild(bloqueSerie);
    });

    tarjeta.appendChild(tabla);

    const btnAgregarSerie = document.createElement("button");
    btnAgregarSerie.type = "button";
    btnAgregarSerie.className = "btn-agregar-serie";
    btnAgregarSerie.textContent = "Agregar serie";
    btnAgregarSerie.addEventListener("click", () => {
      const ultima = ejercicio.series[ejercicio.series.length - 1];
      ejercicio.series.push({
        reps: ultima ? ultima.reps : 10,
        peso: ultima ? ultima.peso : 0
      });
      window.Almacenamiento.actualizarEjercicio(ejercicio, datos, true);
      renderizarEjercicios(rutina);
    });

    tarjeta.appendChild(btnAgregarSerie);

    const bloqueNota = document.createElement("div");
    bloqueNota.className = "bloque-nota-ejercicio";

    const fechaLimiteNota = inputFechaSesion.value || obtenerHoy();
    const notaAnterior = obtenerNotaAnterior(rutina.id, ejercicio.nombre, fechaLimiteNota);
    if (notaAnterior) {
      const textoNotaAnterior = document.createElement("p");
      textoNotaAnterior.className = "nota-ejercicio-anterior";
      textoNotaAnterior.textContent = "Nota anterior: " + notaAnterior;
      bloqueNota.appendChild(textoNotaAnterior);
    }

    const inputNotaEj = document.createElement("textarea");
    inputNotaEj.className = "textarea-ejercicio";
    inputNotaEj.rows = 2;
    inputNotaEj.placeholder = "Nota del ejercicio";
    inputNotaEj.value = ejercicio.nota || "";
    inputNotaEj.addEventListener("input", () => {
      ejercicio.nota = inputNotaEj.value;
      window.Almacenamiento.actualizarEjercicio(ejercicio, datos, false);
    });

    bloqueNota.appendChild(inputNotaEj);
    tarjeta.appendChild(bloqueNota);

    listaEjerciciosEl.appendChild(tarjeta);
  });
}

function renderizarCalendario() {
  const fechaBase = new Date(anioCalendario, mesCalendario, 1);
  tituloMes.textContent = fechaBase.toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric"
  });

  cuadriculaCalendario.innerHTML = "";
  const diasEnMes = new Date(anioCalendario, mesCalendario + 1, 0).getDate();
  const primerDiaSemana = (fechaBase.getDay() + 6) % 7;
  const fechasConSesion = new Set(datos.sesiones.map((sesion) => sesion.fecha));

  for (let i = 0; i < primerDiaSemana; i += 1) {
    const vacia = document.createElement("span");
    vacia.className = "celda-dia vacia";
    cuadriculaCalendario.appendChild(vacia);
  }

  for (let dia = 1; dia <= diasEnMes; dia += 1) {
    const mesTexto = String(mesCalendario + 1).padStart(2, "0");
    const diaTexto = String(dia).padStart(2, "0");
    const fechaIso = anioCalendario + "-" + mesTexto + "-" + diaTexto;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "celda-dia";
    boton.textContent = String(dia);

    if (fechasConSesion.has(fechaIso)) {
      boton.classList.add("con-sesion");
    }

    if (fechaSeleccionada === fechaIso) {
      boton.classList.add("seleccionado");
    }

    boton.addEventListener("click", () => {
      fechaSeleccionada = fechaSeleccionada === fechaIso ? null : fechaIso;
      renderizarCalendario();
      renderizarSesiones();
    });

    cuadriculaCalendario.appendChild(boton);
  }

  if (fechaSeleccionada) {
    btnLimpiarFecha.removeAttribute("hidden");
  } else {
    btnLimpiarFecha.setAttribute("hidden", "");
  }
}

function renderizarSesiones() {
  listaSesionesEl.innerHTML = "";

  const sesionesFiltradas = datos.sesiones
    .filter((sesion) => (!fechaSeleccionada ? true : sesion.fecha === fechaSeleccionada))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (!sesionesFiltradas.length) {
    const vacio = document.createElement("p");
    vacio.className = "estado-vacio";
    vacio.textContent = fechaSeleccionada
      ? "No hay sesiones guardadas para este día."
      : "Aún no has guardado sesiones.";
    listaSesionesEl.appendChild(vacio);
    return;
  }

  sesionesFiltradas.forEach((sesion) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-sesion";

    const encabezado = document.createElement("div");
    encabezado.className = "encabezado-ejercicio";

    const info = document.createElement("div");
    const nombre = document.createElement("h2");
    nombre.className = "nombre-ejercicio";
    nombre.textContent = sesion.rutinaNombre;

    const fecha = document.createElement("p");
    fecha.className = "sesion-fecha";
    fecha.textContent = formatearFechaCorta(sesion.fecha);

    info.appendChild(nombre);
    info.appendChild(fecha);

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn-texto btn-peligro";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => {
      abrirModal(
        "Eliminar sesión",
        "¿Quieres eliminar esta sesión del historial?",
        "Eliminar",
        async () => {
          await window.Almacenamiento.eliminarSesion(sesion.id, datos);
          renderizarCalendario();
          renderizarSesiones();
        }
      );
    });

    encabezado.appendChild(info);
    encabezado.appendChild(btnEliminar);
    tarjeta.appendChild(encabezado);

    const listaEj = document.createElement("div");
    listaEj.className = "sesion-ejercicios";

    sesion.ejercicios.forEach((ejercicio) => {
      const bloque = document.createElement("div");
      bloque.className = "sesion-ejercicio-item";

      const ejNombre = document.createElement("p");
      ejNombre.className = "sesion-ejercicio-nombre";
      ejNombre.textContent = ejercicio.nombre;

      const resumen = document.createElement("p");
      resumen.className = "sesion-series-resumen";
      resumen.textContent = ejercicio.series
        .map((serie, idx) => "S" + (idx + 1) + ": " + serie.reps + "×" + (serie.peso !== undefined && serie.peso !== null ? serie.peso : ""))
        .join("  ·  ");

      bloque.appendChild(ejNombre);
      bloque.appendChild(resumen);

      if (ejercicio.nota && ejercicio.nota.trim()) {
        const notaEj = document.createElement("p");
        notaEj.className = "sesion-ejercicio-nota";
        notaEj.textContent = "Nota: " + ejercicio.nota.trim();
        bloque.appendChild(notaEj);
      }

      listaEj.appendChild(bloque);
    });

    tarjeta.appendChild(listaEj);
    listaSesionesEl.appendChild(tarjeta);
  });
}

function renderizarNotas() {
  listaNotasEl.innerHTML = "";

  if (!datos.notas.length) {
    const vacio = document.createElement("p");
    vacio.className = "estado-vacio";
    vacio.textContent = "Aún no has guardado notas.";
    listaNotasEl.appendChild(vacio);
    return;
  }

  datos.notas.forEach((nota) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-nota";

    const encabezado = document.createElement("div");
    encabezado.className = "encabezado-ejercicio";

    const fecha = document.createElement("span");
    fecha.className = "nota-guardada-fecha";
    fecha.textContent = formatearFechaCorta(nota.fecha);

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn-texto btn-peligro";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => {
      abrirModal(
        "Eliminar nota",
        "¿Quieres eliminar esta nota?",
        "Eliminar",
        async () => {
          await window.Almacenamiento.eliminarNota(nota.id, datos);
          renderizarNotas();
        }
      );
    });

    encabezado.appendChild(fecha);
    encabezado.appendChild(btnEliminar);

    const texto = document.createElement("p");
    texto.className = "nota-guardada-texto";
    texto.textContent = nota.texto;

    const acciones = document.createElement("div");
    acciones.className = "nota-acciones";

    const btnVer = document.createElement("button");
    btnVer.type = "button";
    btnVer.className = "btn-texto";
    btnVer.textContent = "Ver más";
    btnVer.addEventListener("click", () => abrirModalNota(nota, false));
    acciones.appendChild(btnVer);

    tarjeta.appendChild(encabezado);
    tarjeta.appendChild(texto);
    tarjeta.appendChild(acciones);
    listaNotasEl.appendChild(tarjeta);
  });
}

function inicializarColoresAjustes() {
  const botones = document.querySelectorAll("#vista-ajustes .opcion-color");
  botones.forEach((boton) => {
    boton.addEventListener("click", async () => {
      const elegido = boton.dataset.color;
      aplicarTema(elegido);
      await window.Almacenamiento.guardarColor(elegido);
    });
  });
}

modalCancelar.addEventListener("click", cerrarModal);

modalConfirmar.addEventListener("click", () => {
  const callback = accionConfirmada;
  cerrarModal();
  if (typeof callback === "function") {
    callback();
  }
});

modalConfirmacion.addEventListener("click", (evento) => {
  if (evento.target === modalConfirmacion) {
    cerrarModal();
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    if (!modalConfirmacion.hasAttribute("hidden")) {
      cerrarModal();
    } else if (!modalNota.hasAttribute("hidden")) {
      cerrarModalNota();
    } else if (!modalEditarEjercicio.hasAttribute("hidden")) {
      cerrarModalEditarEjercicio();
    }
  }
});

editarEjercicioCancelar.addEventListener("click", cerrarModalEditarEjercicio);

modalEditarEjercicio.addEventListener("click", (evento) => {
  if (evento.target === modalEditarEjercicio) {
    cerrarModalEditarEjercicio();
  }
});

formEditarEjercicio.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!ejercicioActivo) {
    return;
  }
  const nuevoNombre = inputEditarEjercicio.value.trim();
  if (!nuevoNombre) {
    return;
  }
  ejercicioActivo.nombre = nuevoNombre;
  window.Almacenamiento.actualizarEjercicio(ejercicioActivo, datos, true);
  cerrarModalEditarEjercicio();

  const rutina = datos.rutinas.find((item) => item.id === rutinaActivaId);
  if (rutina) {
    renderizarEjercicios(rutina);
  }
});

modalNotaCerrar.addEventListener("click", cerrarModalNota);

modalNota.addEventListener("click", (evento) => {
  if (evento.target === modalNota) {
    cerrarModalNota();
  }
});

modalNotaEditar.addEventListener("click", () => {
  modalNotaLectura.setAttribute("hidden", "");
  formEditarNota.removeAttribute("hidden");
});

editarNotaCancelar.addEventListener("click", () => {
  formEditarNota.setAttribute("hidden", "");
  modalNotaLectura.removeAttribute("hidden");
});

formEditarNota.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nota = datos.notas.find((item) => item.id === notaActivaId);
  if (!nota) {
    return;
  }
  const nuevaFecha = editarNotaFecha.value || nota.fecha;
  const nuevoTexto = editarNotaTexto.value.trim();
  if (!nuevoTexto) {
    return;
  }

  nota.fecha = nuevaFecha;
  nota.texto = nuevoTexto;
  await window.Almacenamiento.actualizarNota(nota, datos);
  renderizarNotas();
  abrirModalNota(nota, false);
});

inputFechaSesion.addEventListener("change", () => {
  const rutina = datos.rutinas.find((item) => item.id === rutinaActivaId);
  if (rutina) {
    renderizarEjercicios(rutina);
  }
});

botonesNav.forEach((boton) => {
  boton.addEventListener("click", () => cambiarVista(boton.dataset.vista));
});

formNuevaRutina.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nombre = inputNuevaRutina.value.trim();
  if (!nombre) {
    return;
  }

  await window.Almacenamiento.crearRutina(nombre, datos);
  inputNuevaRutina.value = "";
  renderizarRutinas();
});

btnVolverRutinas.addEventListener("click", () => {
  rutinaActivaId = null;
  renderizarRutinas();
});

btnEliminarRutina.addEventListener("click", () => {
  if (!rutinaActivaId) {
    return;
  }
  abrirModal(
    "Eliminar rutina",
    "¿Quieres eliminar esta rutina y sus ejercicios?",
    "Eliminar",
    async () => {
      await window.Almacenamiento.eliminarRutina(rutinaActivaId, datos);
      rutinaActivaId = null;
      renderizarRutinas();
    }
  );
});

formNuevoEjercicio.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nombre = inputNuevoEjercicio.value.trim();
  const rutina = datos.rutinas.find((item) => item.id === rutinaActivaId);
  if (!nombre || !rutina) {
    return;
  }

  await window.Almacenamiento.crearEjercicio(rutina, nombre, datos);
  inputNuevoEjercicio.value = "";
  renderizarEjercicios(rutina);
});

formGuardarSesion.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const rutina = datos.rutinas.find((item) => item.id === rutinaActivaId);
  if (!rutina || !rutina.ejercicios.length) {
    return;
  }

  const fecha = inputFechaSesion.value || obtenerHoy();
  const copiaEjercicios = rutina.ejercicios.map((ejercicio) => ({
    nombre: ejercicio.nombre,
    nota: (ejercicio.nota || "").trim(),
    series: ejercicio.series.map((serie) => ({
      reps: typeof serie.reps === "string" ? serie.reps.trim() : serie.reps ?? "",
      peso: typeof serie.peso === "string" ? serie.peso.trim() : serie.peso ?? ""
    }))
  }));

  await window.Almacenamiento.crearSesion(
    {
      fecha,
      rutinaId: rutina.id,
      rutinaNombre: rutina.nombre,
      ejercicios: copiaEjercicios
    },
    datos
  );

  renderizarEjercicios(rutina);
  abrirModal(
    "Sesión guardada",
    "Se guardó en el historial (" + formatearFechaCorta(fecha) + ").",
    "Aceptar",
    null,
    true
  );
});

btnMesAnterior.addEventListener("click", () => {
  mesCalendario -= 1;
  if (mesCalendario < 0) {
    mesCalendario = 11;
    anioCalendario -= 1;
  }
  renderizarCalendario();
});

btnMesSiguiente.addEventListener("click", () => {
  mesCalendario += 1;
  if (mesCalendario > 11) {
    mesCalendario = 0;
    anioCalendario += 1;
  }
  renderizarCalendario();
});

btnLimpiarFecha.addEventListener("click", () => {
  fechaSeleccionada = null;
  renderizarCalendario();
  renderizarSesiones();
});

formNota.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const fecha = inputFechaNota.value || obtenerHoy();
  const texto = inputTextoNota.value.trim();
  if (!texto) {
    return;
  }

  await window.Almacenamiento.crearNota(fecha, texto, datos);
  inputTextoNota.value = "";
  renderizarNotas();
});

btnReiniciarDatos.addEventListener("click", () => {
  abrirModal(
    "Restaurar ejemplos",
    "¿Quieres restaurar las rutinas, sesiones y notas de ejemplo? Se reemplazarán tus datos locales actuales.",
    "Restaurar",
    () => {
      datos = window.Almacenamiento.reiniciarDatos();
      fechaSeleccionada = null;
      renderizarRutinas();
      renderizarCalendario();
      renderizarSesiones();
      renderizarNotas();
    }
  );
});

btnCerrarSesion.addEventListener("click", () => {
  abrirModal(
    "Cerrar sesión",
    "¿Quieres cerrar tu sesión?",
    "Cerrar sesión",
    async () => {
      await window.Almacenamiento.cerrarSesion();
    }
  );
});

async function iniciarPanel() {
  inputFechaNota.value = obtenerHoy();
  inputFechaSesion.value = obtenerHoy();
  inicializarColoresAjustes();

  const estado = await window.Almacenamiento.inicializar();

  if (!estado.esDemo) {
    if (estado.colorPrincipal) {
      localStorage.setItem("serinota_tema", estado.colorPrincipal);
      aplicarTema(estado.colorPrincipal);
    }
    const nombreCapitalizado = estado.usuario.charAt(0).toUpperCase() + estado.usuario.slice(1);
    saludoUsuario.textContent = "Hola " + nombreCapitalizado;
    saludoUsuario.removeAttribute("hidden");
    textoUsuarioActivo.textContent = "Sesión iniciada como " + nombreCapitalizado + ".";
    tarjetaCuenta.removeAttribute("hidden");
    tarjetaDatosLocales.setAttribute("hidden", "");
    btnSalirInicio.setAttribute("hidden", "");
  }

  datos = await window.Almacenamiento.cargarDatos();
  renderizarRutinas();
  renderizarCalendario();
  renderizarSesiones();
  renderizarNotas();
}

iniciarPanel();
