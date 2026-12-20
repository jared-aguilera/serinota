const CLAVE_TEMA = "serinota_tema";
const COLORES_TEMA = {
  rojo: "#dc2626",
  azul: "#2563eb",
  verde: "#16a34a",
  morado: "#9333ea",
  naranja: "#ea580c"
};

function aplicarTema(tema) {
  const temaValido = COLORES_TEMA[tema] ? tema : "rojo";
  document.documentElement.setAttribute("data-tema", temaValido);

  const metaTema = document.querySelector('meta[name="theme-color"]');
  if (metaTema) {
    metaTema.setAttribute("content", COLORES_TEMA[temaValido]);
  }

  document.querySelectorAll(".opcion-color").forEach((boton) => {
    const activo = boton.dataset.color === temaValido;
    boton.setAttribute("aria-pressed", String(activo));
  });

  return temaValido;
}

function inicializarSelectorTema() {
  const guardado = localStorage.getItem(CLAVE_TEMA) || "rojo";
  aplicarTema(guardado);

  const botonAbrir = document.getElementById("btn-tema");
  const panel = document.getElementById("panel-temas");

  if (!botonAbrir || !panel) {
    return;
  }

  botonAbrir.addEventListener("click", (evento) => {
    evento.stopPropagation();
    const oculto = panel.hasAttribute("hidden");
    if (oculto) {
      panel.removeAttribute("hidden");
      botonAbrir.setAttribute("aria-expanded", "true");
    } else {
      panel.setAttribute("hidden", "");
      botonAbrir.setAttribute("aria-expanded", "false");
    }
  });

  panel.querySelectorAll(".opcion-color").forEach((boton) => {
    boton.addEventListener("click", () => {
      const elegido = aplicarTema(boton.dataset.color);
      localStorage.setItem(CLAVE_TEMA, elegido);
      panel.setAttribute("hidden", "");
      botonAbrir.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (evento) => {
    if (!panel.hasAttribute("hidden") && !panel.contains(evento.target)) {
      panel.setAttribute("hidden", "");
      botonAbrir.setAttribute("aria-expanded", "false");
    }
  });
}

inicializarSelectorTema();
