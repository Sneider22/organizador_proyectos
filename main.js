// Clase para gestionar las tareas del proyecto
class ProjectManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.charts = {};
        this.currentEditingTask = null;
        this.initializeDefaultTasks();
        this.initializeEventListeners();
        this.renderTasks();
        this.updateStats();
        this.initializeCharts();
        this.initializeTheme();
    }

    // Inicializar tareas por defecto
    initializeDefaultTasks() {
        if (this.tasks.length === 0) {
            const defaultTasks = [
                { id: 1, name: "Planificación Inicial", priority: "high", hours: 4, status: "completed" },
                { id: 2, name: "Investigación", priority: "high", hours: 6, status: "in-progress" },
                { id: 3, name: "Desarrollo del Prototipo", priority: "high", hours: 10, status: "not-started" },
                { id: 4, name: "Pruebas de Usuario", priority: "medium", hours: 5, status: "not-started" },
                { id: 5, name: "Corrección de Errores", priority: "medium", hours: 4, status: "not-started" },
                { id: 6, name: "Documentación", priority: "medium", hours: 3, status: "not-started" },
                { id: 7, name: "Despliegue", priority: "high", hours: 2, status: "not-started" },
                { id: 8, name: "Marketing", priority: "low", hours: 8, status: "not-started" },
                { id: 9, name: "Análisis de Feedback", priority: "medium", hours: 3, status: "not-started" }
            ];
            this.tasks = defaultTasks;
            this.saveTasks();
        }
    }

    // Reiniciar a actividades predeterminadas
    resetToDefaultTasks() {
        if (confirm('¿Estás seguro de que quieres reiniciar a las actividades predeterminadas? Se perderán todas las actividades actuales.')) {
            localStorage.removeItem('projectTasks');
            this.tasks = [];
            this.initializeDefaultTasks();
            this.renderTasks();
            this.updateStats();
            this.updateCharts();
            alert('Actividades reiniciadas a las predeterminadas');
        }
    }

    // Inicializar event listeners
    initializeEventListeners() {
        // Botón agregar tarea en el modal
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                this.addNewTask();
            });
        }

        // Filtros
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filterTasks('status', e.target.value);
        });

        document.getElementById('priorityFilter').addEventListener('change', (e) => {
            this.filterTasks('priority', e.target.value);
        });

        // Enter en el input de nueva tarea (en el modal)
        const newTaskNameInput = document.getElementById('newTaskName');
        if (newTaskNameInput) {
            newTaskNameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addNewTask();
                }
            });
        }

        // Botón guardar en modal de edición
        document.getElementById('saveEditBtn').addEventListener('click', () => {
            this.saveTaskEdit();
        });

        // Enter en inputs del modal edición
        const editTaskNameInput = document.getElementById('editTaskName');
        if (editTaskNameInput) {
            editTaskNameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.saveTaskEdit();
                }
            });
        }

        // Redimensionar gráficos cuando cambie el tamaño de la ventana
        window.addEventListener('resize', () => {
            setTimeout(() => {
                if (this.charts.progress) {
                    this.charts.progress.options.aspectRatio = window.innerWidth <= 480 ? 1.5 : 2;
                    this.charts.progress.options.plugins.title.font.size = window.innerWidth <= 480 ? 12 : window.innerWidth <= 768 ? 14 : 16;
                    this.charts.progress.options.plugins.legend.labels.font.size = window.innerWidth <= 480 ? 8 : window.innerWidth <= 768 ? 10 : 12;
                    this.charts.progress.options.plugins.legend.labels.padding = window.innerWidth <= 480 ? 5 : window.innerWidth <= 768 ? 10 : 20;
                    this.charts.progress.options.plugins.legend.labels.boxWidth = window.innerWidth <= 480 ? 8 : 12;
                    this.charts.progress.options.layout.padding = window.innerWidth <= 480 ? 5 : 10;
                    this.charts.progress.resize();
                    this.charts.progress.update();
                }
                if (this.charts.priority) {
                    this.charts.priority.options.aspectRatio = window.innerWidth <= 480 ? 1.8 : 2.2;
                    this.charts.priority.options.plugins.title.font.size = window.innerWidth <= 480 ? 12 : window.innerWidth <= 768 ? 14 : 16;
                    this.charts.priority.options.scales.x.ticks.font.size = window.innerWidth <= 480 ? 8 : window.innerWidth <= 768 ? 9 : 12;
                    this.charts.priority.options.scales.y.ticks.font.size = window.innerWidth <= 480 ? 8 : window.innerWidth <= 768 ? 9 : 12;
                    this.charts.priority.options.scales.x.ticks.maxRotation = window.innerWidth <= 480 ? 45 : 0;
                    this.charts.priority.options.layout.padding = window.innerWidth <= 480 ? 5 : 10;
                    this.charts.priority.resize();
                    this.charts.priority.update();
                }
            }, 150);
        });
    }

    // Agregar nueva tarea
    addNewTask() {
        const nameInput = document.getElementById('newTaskName');
        const priorityInput = document.getElementById('newTaskPriority');
        const hoursInput = document.getElementById('newTaskHours');

        const name = nameInput.value.trim();
        const priority = priorityInput.value;
        const hours = parseInt(hoursInput.value) || 1;

        if (name) {
            const newTask = {
                id: Date.now(),
                name: name,
                priority: priority,
                hours: hours,
                status: 'not-started'
            };

            this.tasks.push(newTask);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.updateCharts();

            // Limpiar formulario
            nameInput.value = '';
            hoursInput.value = '';
            priorityInput.value = 'high'; // Reset priority to default

            // Cerrar modal
            closeAddModal();
        } else {
            alert('Por favor complete el nombre de la actividad');
        }
    }

    // Cambiar estado de una tarea
    changeTaskStatus(taskId, newStatus) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.updateCharts();
        }
    }

    // Editar tarea
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.currentEditingTask = taskId;
            document.getElementById('editTaskName').value = task.name;
            document.getElementById('editTaskPriority').value = task.priority;
            document.getElementById('editTaskHours').value = task.hours;
            document.getElementById('editModal').style.display = 'block';
        }
    }

    // Guardar cambios de edición
    saveTaskEdit() {
        if (this.currentEditingTask) {
            const task = this.tasks.find(t => t.id === this.currentEditingTask);
            if (task) {
                const name = document.getElementById('editTaskName').value.trim();
                const priority = document.getElementById('editTaskPriority').value;
                const hours = parseInt(document.getElementById('editTaskHours').value) || 1;

                if (name) {
                    task.name = name;
                    task.priority = priority;
                    task.hours = hours;

                    this.saveTasks();
                    this.renderTasks();
                    this.updateStats();
                    this.updateCharts();
                    this.closeEditModal();
                } else {
                    alert('El nombre de la actividad no puede estar vacío');
                }
            }
        }
    }

    // Eliminar tarea
    deleteTask(taskId) {
        if (confirm('¿Estás seguro de que quieres eliminar esta actividad?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.updateCharts();
        }
    }

    // Cerrar modal de edición
    closeEditModal() {
        document.getElementById('editModal').style.display = 'none';
        this.currentEditingTask = null;
    }

    // Renderizar tareas
    renderTasks() {
        const tasksGrid = document.getElementById('tasksGrid');
        tasksGrid.innerHTML = '';

        this.tasks.forEach(task => {
            const taskCard = this.createTaskCard(task);
            tasksGrid.appendChild(taskCard);
        });
        if (this.tasks.length === 0) {
            tasksGrid.innerHTML = '<p class="tasks-empty">Todavía no hay actividades.</p>';
        }
        // Mantiene los filtros elegidos al volver a dibujar la lista
        this.filterTasks();
    }

    // Crear tarjeta de tarea
    createTaskCard(task) {
        const card = document.createElement('div');
        card.className = `task-card ${task.priority}-priority ${task.status}`;
        card.innerHTML = `
            <div class="task-priority"><i class="dot ${task.priority}"></i>${this.getPriorityText(task.priority)}</div>
            <div class="task-title">${escapeHTML(task.name)}</div>
            <div class="task-hours">${task.hours} h</div>
            <div class="status-buttons">
                <button class="status-btn not-started ${task.status === 'not-started' ? 'active' : ''}"
                        onclick="projectManager.changeTaskStatus(${task.id}, 'not-started')">No iniciado</button>
                <button class="status-btn in-progress ${task.status === 'in-progress' ? 'active' : ''}"
                        onclick="projectManager.changeTaskStatus(${task.id}, 'in-progress')">En proceso</button>
                <button class="status-btn completed ${task.status === 'completed' ? 'active' : ''}"
                        onclick="projectManager.changeTaskStatus(${task.id}, 'completed')">Finalizado</button>
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn" onclick="projectManager.editTask(${task.id})">Editar</button>
                <button class="action-btn delete-btn" onclick="projectManager.deleteTask(${task.id})">Eliminar</button>
            </div>
        `;
        return card;
    }

    // Obtener texto de prioridad
    getPriorityText(priority) {
        const priorities = {
            'high': 'Alta',
            'medium': 'Media',
            'low': 'Baja'
        };
        return priorities[priority] || priority;
    }

    // Filtrar tareas
    filterTasks(type, value) {
        const cards = document.querySelectorAll('.task-card');
        cards.forEach(card => {
            let show = true;

            if (type === 'status') {
                const statusFilter = document.getElementById('statusFilter').value;
                if (statusFilter !== 'all') {
                    show = card.classList.contains(statusFilter);
                }
            }

            if (type === 'priority') {
                const priorityFilter = document.getElementById('priorityFilter').value;
                if (priorityFilter !== 'all') {
                    show = card.classList.contains(`${priorityFilter}-priority`);
                }
            }

            // Aplicar ambos filtros
            const statusFilter = document.getElementById('statusFilter').value;
            const priorityFilter = document.getElementById('priorityFilter').value;

            if (statusFilter !== 'all' && !card.classList.contains(statusFilter)) {
                show = false;
            }
            if (priorityFilter !== 'all' && !card.classList.contains(`${priorityFilter}-priority`)) {
                show = false;
            }

            card.style.display = show ? '' : 'none';
        });
    }

    // Actualizar estadísticas
    updateStats() {
        const total = this.tasks.length;
        const notStarted = this.tasks.filter(t => t.status === 'not-started').length;
        const inProgress = this.tasks.filter(t => t.status === 'in-progress').length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;

        document.getElementById('total-tasks').textContent = total;
        document.getElementById('not-started').textContent = notStarted;
        document.getElementById('in-progress').textContent = inProgress;
        document.getElementById('completed').textContent = completed;

        const doneHours = this.getCompletedHours();
        const totalHours = this.getTotalEstimatedHours();
        const percent = this.getProgressPercentage();
        document.getElementById('progress-detail').textContent = `${doneHours} de ${totalHours} h · ${percent}%`;
        document.getElementById('progress-fill').style.width = `${percent}%`;
    }

    // Inicializar gráficos
    initializeCharts() {
        this.createProgressChart();
        this.createPriorityChart();
        const isDark = document.body.classList.contains('dark-theme');
        this.updateChartsTheme(isDark);
        this.updateCharts();
    }

    // Crear gráfico de progreso
    createProgressChart() {
        const ctx = document.getElementById('progressChart').getContext('2d');
        this.charts.progress = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['No iniciadas', 'En proceso', 'Finalizadas'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ['#a8a29e', '#c08a2e', '#3f7d58'],
                    borderWidth: 3,
                    borderColor: '#f6f5f1',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    title: {
                        display: false, // el título va en la página
                        text: 'Progreso del Proyecto',
                        font: {
                            size: 18,
                            weight: 'bold',
                            family: "'IBM Plex Sans', sans-serif"
                        },
                        padding: {
                            top: 10,
                            bottom: 20
                        },
                        color: '#333'
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 12,
                                family: "'IBM Plex Sans', sans-serif"
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        cornerRadius: 8,
                        titleFont: {
                            size: 14,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 13
                        }
                    }
                },
                layout: {
                    padding: 20
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        });
    }

    // Crear gráfico de prioridades
    createPriorityChart() {
        const ctx = document.getElementById('priorityChart').getContext('2d');
        this.charts.priority = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Alta', 'Media', 'Baja'],
                datasets: [{
                    label: 'Tareas por Prioridad',
                    data: [0, 0, 0],
                    backgroundColor: ['#b4473b', '#c08a2e', '#7a8b99'],
                    borderWidth: 0,
                    maxBarThickness: 56,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: false, // el título va en la página
                        text: 'Distribución por Prioridad',
                        font: {
                            size: 18,
                            weight: 'bold',
                            family: "'IBM Plex Sans', sans-serif"
                        },
                        padding: {
                            top: 10,
                            bottom: 20
                        },
                        color: '#333'
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                size: 12,
                                family: "'IBM Plex Sans', sans-serif"
                            },
                            color: '#666'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#f0f0f0',
                            drawBorder: false
                        },
                        ticks: {
                            stepSize: 1,
                            font: {
                                size: 12,
                                family: "'IBM Plex Sans', sans-serif"
                            },
                            color: '#666'
                        }
                    }
                },
                layout: {
                    padding: 20
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    // Actualizar gráficos
    updateCharts() {
        // Actualizar gráfico de progreso
        const notStarted = this.tasks.filter(t => t.status === 'not-started').length;
        const inProgress = this.tasks.filter(t => t.status === 'in-progress').length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;

        this.charts.progress.data.datasets[0].data = [notStarted, inProgress, completed];
        this.charts.progress.update();

        // Actualizar gráfico de prioridades
        const highPriority = this.tasks.filter(t => t.priority === 'high').length;
        const mediumPriority = this.tasks.filter(t => t.priority === 'medium').length;
        const lowPriority = this.tasks.filter(t => t.priority === 'low').length;

        this.charts.priority.data.datasets[0].data = [highPriority, mediumPriority, lowPriority];
        this.charts.priority.update();
    }

    // Guardar tareas en localStorage
    saveTasks() {
        localStorage.setItem('projectTasks', JSON.stringify(this.tasks));
    }

    // Cargar tareas desde localStorage
    loadTasks() {
        const saved = localStorage.getItem('projectTasks');
        return saved ? JSON.parse(saved) : [];
    }

    // Calcular tiempo total estimado
    getTotalEstimatedHours() {
        return this.tasks.reduce((total, task) => total + task.hours, 0);
    }

    // Calcular tiempo completado
    getCompletedHours() {
        return this.tasks
            .filter(task => task.status === 'completed')
            .reduce((total, task) => total + task.hours, 0);
    }

    // Calcular tiempo en proceso
    getInProgressHours() {
        return this.tasks
            .filter(task => task.status === 'in-progress')
            .reduce((total, task) => total + task.hours, 0);
    }

    // Obtener porcentaje de progreso
    getProgressPercentage() {
        const completed = this.getCompletedHours();
        const total = this.getTotalEstimatedHours();
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    }

    // Inicializar tema claro/oscuro
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        const isDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
        if (isDark) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
        
        document.documentElement.classList.remove('dark-theme-pending');
        this.updateThemeToggleIcon(isDark);
        this.updateChartsTheme(isDark); // los gráficos se crean antes de saber el tema
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    toggleTheme() {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        this.updateThemeToggleIcon(isDark);
        this.updateChartsTheme(isDark);
    }

    updateThemeToggleIcon(isDark) {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.textContent = isDark ? 'Claro' : 'Oscuro';
            themeToggle.title = isDark ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro';
        }
    }

    updateChartsTheme(isDark) {
        const textColor = isDark ? '#b3aea4' : '#5f5b54';
        const gridColor = isDark ? '#2e2c28' : '#e4e1da';

        if (this.charts.progress) {
            this.charts.progress.options.plugins.title.color = textColor;
            this.charts.progress.options.plugins.legend.labels.color = textColor;
            this.charts.progress.data.datasets[0].borderColor = isDark ? '#161513' : '#f6f5f1';
            this.charts.progress.update();
        }

        if (this.charts.priority) {
            this.charts.priority.options.plugins.title.color = textColor;
            this.charts.priority.options.scales.x.ticks.color = textColor;
            this.charts.priority.options.scales.y.ticks.color = textColor;
            this.charts.priority.options.scales.y.grid.color = gridColor;
            this.charts.priority.update();
        }
    }
}

// Inicializar la aplicación cuando se carga la página
let projectManager;

document.addEventListener('DOMContentLoaded', () => {
    projectManager = new ProjectManager();

    // Mostrar información adicional en la consola
    console.log('🏗️ Organizador de Proyectos iniciado');
    console.log(`📊 Total de horas estimadas: ${projectManager.getTotalEstimatedHours()}`);
    console.log(`✅ Progreso: ${projectManager.getProgressPercentage()}%`);
});

// Funciones globales para el modal
function closeEditModal() {
    if (projectManager) {
        projectManager.closeEditModal();
    }
}

function closeAddModal() {
    document.getElementById('addModal').style.display = 'none';
}

function openAddModal() {
    document.getElementById('addModal').style.display = 'block';
}

// Función global para reiniciar actividades predeterminadas
function resetToDefault() {
    if (projectManager) {
        projectManager.resetToDefaultTasks();
    }
}

// Cerrar modales al hacer clic fuera de ellos
window.onclick = function (event) {
    const editModal = document.getElementById('editModal');
    const addModal = document.getElementById('addModal');
    if (event.target === editModal) {
        closeEditModal();
    }
    if (event.target === addModal) {
        closeAddModal();
    }
}

// Funciones adicionales para mejor experiencia de usuario
function exportData() {
    generatePDF();
}

async function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pm = projectManager;
    const tasks = pm.tasks;

    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 18;
    const CW = W - M * 2;

    // Mismos colores que la app
    const C = {
        ink: '#1c1b19', soft: '#5f5b54', faint: '#8f8a81', line: '#e4e1da', lineStrong: '#cfcbc2', track: '#efede8',
        'not-started': '#a8a29e', 'in-progress': '#c08a2e', completed: '#3f7d58',
        high: '#b4473b', medium: '#c08a2e', low: '#7a8b99'
    };
    const STATUS = [['not-started', 'No iniciado'], ['in-progress', 'En proceso'], ['completed', 'Finalizado']];
    const PRIORITY = [['high', 'Alta'], ['medium', 'Media'], ['low', 'Baja']];
    const statusName = Object.fromEntries(STATUS);
    const count = (key, value) => tasks.filter(t => t[key] === value).length;

    const text = (str, x, y, { size = 10, color = C.ink, bold = false, align = 'left', caps = false } = {}) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(color);
        doc.text(caps ? String(str).toUpperCase() : String(str), x, y, { align, charSpace: caps && align === 'left' ? 0.4 : 0 });
    };
    const hline = (y, color = C.line) => {
        doc.setDrawColor(color);
        doc.setLineWidth(0.2);
        doc.line(M, y, W - M, y);
    };
    const dot = (x, y, color) => {
        doc.setFillColor(color);
        doc.circle(x, y, 1.1, 'F');
    };

    let y = M + 4;

    // ── Encabezado ──
    text('Reporte de proyecto', M, y, { size: 20, bold: true });
    const date = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    text(date, W - M, y, { size: 9, color: C.soft, align: 'right' });
    y += 6;
    text('Organizador de Proyectos', M, y, { size: 9, color: C.faint });
    y += 6;
    hline(y);
    y += 14;

    // ── Cifras ──
    const figures = [
        ['Actividades', tasks.length],
        ['No iniciadas', count('status', 'not-started')],
        ['En proceso', count('status', 'in-progress')],
        ['Finalizadas', count('status', 'completed')]
    ];
    const colW = CW / 4;
    figures.forEach(([name, value], i) => {
        const x = M + i * colW + (i ? 6 : 0);
        if (i) {
            doc.setDrawColor(C.line);
            doc.line(M + i * colW, y - 8, M + i * colW, y + 6);
        }
        text(value, x, y, { size: 22 });
        text(name, x, y + 6, { size: 8.5, color: C.soft });
    });
    y += 18;

    // ── Avance por horas ──
    const done = pm.getCompletedHours();
    const total = pm.getTotalEstimatedHours();
    const pct = pm.getProgressPercentage();
    text('Avance por horas', M, y, { size: 9, color: C.soft });
    text(`${done} de ${total} h · ${pct}%`, W - M, y, { size: 9, color: C.soft, align: 'right' });
    y += 3;
    doc.setFillColor(C.track);
    doc.roundedRect(M, y, CW, 2.4, 1.2, 1.2, 'F');
    if (pct > 0) {
        doc.setFillColor(C.completed);
        doc.roundedRect(M, y, Math.max((CW * pct) / 100, 2.4), 2.4, 1.2, 1.2, 'F');
    }
    y += 12;
    hline(y);
    y += 12;

    // ── Distribución por estado y por prioridad (barras dibujadas, nítidas en cualquier tema) ──
    const half = (CW - 14) / 2;
    const n = Math.max(tasks.length, 1);
    const bars = (x, top, title, items) => {
        text(title, x, top, { size: 7.5, color: C.soft, bold: true, caps: true });
        let yy = top + 9;
        items.forEach(({ name, value, color }) => {
            dot(x + 1.1, yy - 1.1, color);
            text(name, x + 4, yy, { size: 9.5 });
            text(`${value}  ·  ${Math.round((value / n) * 100)}%`, x + half, yy, { size: 9, color: C.soft, align: 'right' });
            yy += 2.6;
            doc.setFillColor(C.track);
            doc.rect(x, yy, half, 1.6, 'F');
            if (value) {
                doc.setFillColor(color);
                doc.rect(x, yy, (half * value) / n, 1.6, 'F');
            }
            yy += 8;
        });
        return yy;
    };
    const endA = bars(M, y, 'Por estado', STATUS.map(([k, name]) => ({ name, value: count('status', k), color: C[k] })));
    const endB = bars(M + half + 14, y, 'Por prioridad', PRIORITY.map(([k, name]) => ({ name, value: count('priority', k), color: C[k] })));
    y = Math.max(endA, endB) + 2;
    hline(y);
    y += 12;

    // ── Tabla de actividades ──
    const col = { priority: M, name: M + 24, status: W - M - 48, hours: W - M };
    const nameWidth = col.status - col.name - 6;
    const lineH = 4.4;

    const tableHeader = () => {
        text('Prioridad', col.priority, y, { size: 7.5, color: C.soft, bold: true, caps: true });
        text('Actividad', col.name, y, { size: 7.5, color: C.soft, bold: true, caps: true });
        text('Estado', col.status, y, { size: 7.5, color: C.soft, bold: true, caps: true });
        text('Horas', col.hours, y, { size: 7.5, color: C.soft, bold: true, caps: true, align: 'right' });
        y += 3;
        hline(y, C.lineStrong);
        y += 6;
    };

    text('Actividades', M, y, { size: 12, bold: true });
    y += 9;
    tableHeader();

    if (tasks.length === 0) {
        text('Todavía no hay actividades.', M, y, { size: 9.5, color: C.faint });
        y += 8;
    }

    tasks.forEach(task => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        const lines = doc.splitTextToSize(task.name, nameWidth);
        const rowH = (lines.length - 1) * lineH + 7;

        if (y + rowH > H - 22) {
            doc.addPage();
            y = M + 4;
            tableHeader();
        }

        const isDone = task.status === 'completed';
        dot(col.priority + 1.1, y - 1.1, C[task.priority]);
        text(pm.getPriorityText(task.priority), col.priority + 4, y, { size: 9, color: C.soft });

        lines.forEach((line, i) => {
            const ly = y + i * lineH;
            text(line, col.name, ly, { size: 9.5, color: isDone ? C.faint : C.ink });
            if (isDone) {
                // Tachado, igual que en la app
                doc.setDrawColor(C.faint);
                doc.setLineWidth(0.2);
                doc.line(col.name, ly - 1.2, col.name + doc.getTextWidth(line), ly - 1.2);
            }
        });

        dot(col.status + 1.1, y - 1.1, C[task.status]);
        text(statusName[task.status], col.status + 4, y, { size: 9, color: C.soft });
        text(`${task.hours} h`, col.hours, y, { size: 9.5, align: 'right' });

        y += (lines.length - 1) * lineH + 3;
        hline(y);
        y += 5.5;
    });

    if (tasks.length) {
        text('Total', col.name, y, { size: 9.5, bold: true });
        text(`${total} h`, col.hours, y, { size: 9.5, bold: true, align: 'right' });
    }

    // ── Pie de página ──
    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        hline(H - 14);
        text('Organizador de Proyectos', M, H - 9, { size: 8, color: C.faint });
        text(`Página ${i} de ${pages}`, W - M, H - 9, { size: 8, color: C.faint, align: 'right' });
    }

    doc.save(`proyecto-${new Date().toISOString().split('T')[0]}.pdf`);
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.tasks && Array.isArray(data.tasks)) {
                        projectManager.tasks = data.tasks;
                        projectManager.saveTasks();
                        projectManager.renderTasks();
                        projectManager.updateStats();
                        projectManager.updateCharts();
                        alert('Datos importados correctamente');
                    } else {
                        alert('Formato de archivo inválido');
                    }
                } catch (error) {
                    alert('Error al importar el archivo');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Evita que un nombre con etiquetas HTML (por ejemplo, de un archivo importado) se ejecute en la página
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
