window.DATOS_EJEMPLO = {
  rutinas: [
    {
      id: "rutina-1",
      nombre: "Empuje",
      ejercicios: [
        {
          id: "ej-1",
          nombre: "Press de banca",
          series: [
            { reps: 8, peso: 60 },
            { reps: 8, peso: 60 },
            { reps: 6, peso: 65 }
          ]
        },
        {
          id: "ej-2",
          nombre: "Press militar",
          series: [
            { reps: 10, peso: 30 },
            { reps: 10, peso: 30 },
            { reps: 8, peso: 32.5 }
          ]
        },
        {
          id: "ej-3",
          nombre: "Extensión de tríceps en polea",
          series: [
            { reps: 12, peso: 20 },
            { reps: 12, peso: 20 },
            { reps: 10, peso: 22.5 }
          ]
        }
      ]
    },
    {
      id: "rutina-2",
      nombre: "Jale",
      ejercicios: [
        {
          id: "ej-4",
          nombre: "Jalón al pecho",
          series: [
            { reps: 10, peso: 45 },
            { reps: 10, peso: 45 },
            { reps: 8, peso: 50 }
          ]
        },
        {
          id: "ej-5",
          nombre: "Remo con barra",
          series: [
            { reps: 8, peso: 50 },
            { reps: 8, peso: 50 },
            { reps: 8, peso: 50 }
          ]
        },
        {
          id: "ej-6",
          nombre: "Curl de bíceps con mancuerna",
          series: [
            { reps: 12, peso: 12 },
            { reps: 10, peso: 12 }
          ]
        }
      ]
    }
  ],
  sesiones: [
    {
      id: "sesion-1",
      fecha: "2026-12-15",
      rutinaId: "rutina-1",
      rutinaNombre: "Empuje",
      ejercicios: [
        {
          nombre: "Press de banca",
          nota: "Buen control al bajar, intentar 60 kg en las primeras dos.",
          series: [
            { reps: 8, peso: 57.5 },
            { reps: 8, peso: 57.5 },
            { reps: 6, peso: 62.5 }
          ]
        },
        {
          nombre: "Press militar",
          series: [
            { reps: 10, peso: 27.5 },
            { reps: 9, peso: 27.5 },
            { reps: 8, peso: 30 }
          ]
        },
        {
          nombre: "Extensión de tríceps en polea",
          series: [
            { reps: 12, peso: 17.5 },
            { reps: 12, peso: 17.5 },
            { reps: 10, peso: 20 }
          ]
        }
      ]
    },
    {
      id: "sesion-2",
      fecha: "2026-12-17",
      rutinaId: "rutina-2",
      rutinaNombre: "Jale",
      ejercicios: [
        {
          nombre: "Jalón al pecho",
          nota: "Subir peso cuando salga 3x10 limpio.",
          series: [
            { reps: 10, peso: 42.5 },
            { reps: 10, peso: 42.5 },
            { reps: 8, peso: 47.5 }
          ]
        },
        {
          nombre: "Remo con barra",
          series: [
            { reps: 8, peso: 47.5 },
            { reps: 8, peso: 47.5 },
            { reps: 7, peso: 47.5 }
          ]
        },
        {
          nombre: "Curl de bíceps con mancuerna",
          series: [
            { reps: 12, peso: 10 },
            { reps: 10, peso: 12 }
          ]
        }
      ]
    }
  ],
  notas: [
    {
      id: "nota-1",
      fecha: "2026-12-18",
      texto: "Hoy empuje\nPress banca 2x8 60kg, 1x6 65kg\nPress militar 2x10 30kg, 1x8 32.5kg\nMe sentí con buena energía en la última serie."
    }
  ]
};
