<div align="center">

# Organizador de Proyectos

Lista de actividades de un proyecto con prioridad, horas estimadas y estado, junto con un resumen del avance.

[![Ver sitio](docs/badges/ver-sitio-organizador-proyectos.svg)](https://organizador-proyectos.vercel.app)

![HTML5](docs/badges/html5.svg)
![CSS3](docs/badges/css3.svg)
![JavaScript](docs/badges/javascript.svg)
![Chart.js](docs/badges/chart-js.svg)

</div>

## Funcionalidades

- Registro, edición y eliminación de actividades, cada una con su estado: No iniciado, En proceso o Finalizado. Las eliminaciones se pueden deshacer.
- Avance calculado según las horas completadas, con gráficos por estado y por prioridad, y filtros por ambos criterios.
- Reporte en PDF con el resumen, el avance, los próximos pasos y las actividades agrupadas por estado.
- Respaldo en JSON para guardar el proyecto o abrirlo en otro equipo.
- Información guardada en el navegador mediante `localStorage`, con tema claro y oscuro.

## Uso

Basta con abrir `index.html` en el navegador; no requiere instalación ni servidor. Los gráficos se generan con [Chart.js](https://www.chartjs.org/) y el reporte con [jsPDF](https://github.com/parallax/jsPDF).

## Autor

Desarrollado por **Sneider Araque**.

[![GitHub](docs/badges/github-sneider22.svg)](https://github.com/Sneider22)
