<div align="center">

<img src="assets/icons/icon-512.png" alt="Logo de SeriNota" width="150">

# SeriNota

**Una app para anotar tus series, repeticiones y pesos del gimnasio tan rápido como en tu bloc de notas**

</div>



## ¿Qué es SeriNota?

**SeriNota** nació para dejar de hacer doble trabajo en el gimnasio: antes anotaba todo en la aplicación de notas del celular y después lo pasaba a una hoja de cálculo para llevar mis marcas.

En SeriNota tienes tus rutinas, tus ejercicios, tus pesos y tus notas en un solo lugar, pensado principalmente para abrirse desde el celular y agregarlo a la pantalla de inicio como si fuera una app.

Funciona de dos maneras:

- **Sin cuenta (demo):** cualquiera puede entrar desde **Empezar rutina** y probar toda la app. Los datos se guardan únicamente en el navegador de quien la prueba (`localStorage`).
- **Con cuenta:** el acceso es cerrado (solo usuarios dados de alta manualmente en **Supabase**) y cada persona solo ve y modifica sus propios datos.

## ¿Qué puedes hacer?

- Crear, abrir y eliminar rutinas.
- Agregar y quitar ejercicios, series, repeticiones y peso.
- Ver los números **Anteriores** justo debajo de cada serie y la fecha de la **Última vez** que hiciste esa rutina.
- Dejar una nota por ejercicio y ver la nota de la sesión anterior.
- Guardar sesiones por fecha y consultarlas después en **Historial** con un calendario por mes.
- Seguir escribiendo o pegando notas libres por fecha en **Notas**, con botón **Ver más** y edición en ventana aparte.


## Estructura del proyecto

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/img/estructura-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/img/estructura-light.svg">
    <img src="assets/img/estructura-dark.svg" alt="Estructura del proyecto SeriNota" width="100%">
  </picture>
</div>

## Tecnologías

- **Frontend:** HTML, CSS (con variables y media queries) y JavaScript puro.
- **Tipografía:** Poppins.
- **Base de datos y cuentas:** Supabase (PostgreSQL, Auth y Row Level Security).
- **Hosting:** Vercel.

## Seguridad

- La `publishable key` de Supabase en `assets/js/config.js` está pensada para ir en el navegador; la protección real de cada cuenta está en las políticas RLS de `supabase/migrations/001_schema.sql`.
- No se suben contraseñas ni llaves privadas al repositorio.

## Cómo usarla

Hay varias opciones para abrir o desplegar el proyecto según cómo lo quieras usar:

- **En local:** abre la carpeta con XAMPP (`http://localhost/serinota`) o Live Server en VS Code.
- **Publicada en internet:** sube el repo a GitHub e impórtalo en [vercel.com](https://vercel.com). No necesita comando de build y `vercel.json` aplica las cabeceras de seguridad automáticamente.
- **Con tu propia base de datos en Supabase:**
  1. Crea un proyecto en [supabase.com](https://supabase.com).
  2. Ejecuta `supabase/migrations/001_schema.sql` en el **SQL Editor**.
  3. Desactiva el registro público en **Authentication → Sign In / Providers**.
  4. Da de alta tus usuarios manualmente en **Authentication → Users** (marcando **Auto Confirm User**).
  5. Cambia `SUPABASE_URL`, `SUPABASE_KEY` y `DOMINIO_USUARIO` en `assets/js/config.js`.
