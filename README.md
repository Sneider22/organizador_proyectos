# Organizador de Proyectos

Lista de actividades de un proyecto con prioridad, horas estimadas y estado, más un resumen del avance.

**[organizador-proyectos.vercel.app](https://organizador-proyectos.vercel.app)**

## Qué hace

- Agrega, edita y elimina actividades; cada una pasa por *No iniciado*, *En proceso* y *Finalizado*.
- Muestra el avance según las horas completadas y dos gráficos: por estado y por prioridad.
- Filtra por estado y prioridad.
- Nombre del proyecto editable (clic en el título).
- Reporte en PDF con resumen, avance, próximos pasos y actividades agrupadas por estado.
- Respaldo en JSON para guardar el proyecto o abrirlo en otro equipo.
- Al eliminar una actividad se puede deshacer.
- Guarda todo en el navegador (`localStorage`), con tema claro y oscuro.

## Uso

Abre `index.html` en el navegador. No necesita instalación ni servidor.

Usa [Chart.js](https://www.chartjs.org/) para los gráficos y [jsPDF](https://github.com/parallax/jsPDF) para el PDF.
