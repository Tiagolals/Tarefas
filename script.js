// Task Manager Application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Feather Icons
    feather.replace();
    
    // DOM Elements
    const daySelector = document.getElementById('daySelector');
    const tomorrowIndicator = document.getElementById('tomorrowIndicator');
    const weekTasksContainer = document.getElementById('weekTasksContainer');
    const todayTasksContainer = document.getElementById('todayTasksContainer');
    const tomorrowTasksContainer = document.getElementById('tomorrowTasksContainer');
    
    // Modal Elements
    const taskModal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('modalTitle');
    const taskForm = document.getElementById('taskForm');
    const taskTitle = document.getElementById('taskTitle');
    const taskCategory = document.getElementById('taskCategory');
    const taskDay = document.getElementById('taskDay');
    const dayOfWeekContainer = document.getElementById('dayOfWeekContainer');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelTaskBtn = document.getElementById('cancelTaskBtn');
    
    // Confirmation Modal Elements
    const confirmModal = document.getElementById('confirmModal');
    const confirmTitle = document.getElementById('confirmTitle');
    const confirmMessage = document.getElementById('confirmMessage');
    const confirmActionBtn = document.getElementById('confirmActionBtn');
    const cancelConfirmBtn = document.getElementById('cancelConfirmBtn');
    const closeConfirmBtn = document.getElementById('closeConfirmBtn');
    
    // Button Elements
    const addWeekTaskBtn = document.getElementById('addWeekTaskBtn');
    const addTodayTaskBtn = document.getElementById('addTodayTaskBtn');
    const addTomorrowTaskBtn = document.getElementById('addTomorrowTaskBtn');
    const clearWeekBtn = document.getElementById('clearWeekBtn');
    const clearTodayBtn = document.getElementById('clearTodayBtn');
    const clearTomorrowBtn = document.getElementById('clearTomorrowBtn');
    
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let selectedDay = daySelector.value;
    let tomorrowDay = getTomorrow(selectedDay);
    let currentAction = null;
    
    // Initialize the app
    function init() {
        updateTomorrowIndicator();
        renderAllTasks();
        setupEventListeners();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Day selector change
        daySelector.addEventListener('change', function() {
            selectedDay = this.value;
            tomorrowDay = getTomorrow(selectedDay);
            updateTomorrowIndicator();
            renderTodayTasks();
            renderTomorrowTasks();
        });
        
        // Add task buttons
        addWeekTaskBtn.addEventListener('click', () => openAddTaskModal('week'));
        addTodayTaskBtn.addEventListener('click', () => openAddTaskModal('today'));
        addTomorrowTaskBtn.addEventListener('click', () => openAddTaskModal('tomorrow'));
        
        // Clear buttons
        clearWeekBtn.addEventListener('click', () => confirmAction('clearWeek'));
        clearTodayBtn.addEventListener('click', () => confirmAction('clearToday'));
        clearTomorrowBtn.addEventListener('click', () => confirmAction('clearTomorrow'));
        
        // Modal buttons
        closeModalBtn.addEventListener('click', closeModal);
        cancelTaskBtn.addEventListener('click', closeModal);
        taskForm.addEventListener('submit', handleTaskSubmit);
        
        // Confirmation modal buttons
        closeConfirmBtn.addEventListener('click', closeConfirmModal);
        cancelConfirmBtn.addEventListener('click', closeConfirmModal);
        confirmActionBtn.addEventListener('click', executeConfirmedAction);
    }
    
    // Task CRUD Operations
    function addTask(title, category, dayOfWeek) {
        const newTask = {
            id: Date.now().toString(),
            title,
            type: category,
            color: getCategoryColor(category),
            dayOfWeek,
            isDone: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderAllTasks();
    }
    
    function updateTask(id, updates) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, ...updates } : task
        );
        saveTasks();
        renderAllTasks();
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderAllTasks();
    }
    
    function deleteTasksByDay(day) {
        tasks = tasks.filter(task => task.dayOfWeek !== day);
        saveTasks();
        renderAllTasks();
    }
    
    function clearAllTasks() {
        tasks = [];
        saveTasks();
        renderAllTasks();
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Rendering Functions
    function renderAllTasks() {
        renderWeekTasks();
        renderTodayTasks();
        renderTomorrowTasks();
    }
    
    function renderWeekTasks() {
        weekTasksContainer.innerHTML = '';
        
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        days.forEach(day => {
            const dayTasks = tasks.filter(task => task.dayOfWeek === day);
            
            if (dayTasks.length === 0) return;
            
            const dayHeader = document.createElement('div');
            dayHeader.className = 'day-header';
            dayHeader.innerHTML = `
                <h3 class="text-lg font-medium text-gray-800">${day}</h3>
            `;
            
            const tasksList = document.createElement('div');
            tasksList.className = 'space-y-3 ml-4';
            
            dayTasks.forEach(task => {
                tasksList.appendChild(createTaskCard(task));
            });
            
            weekTasksContainer.appendChild(dayHeader);
            weekTasksContainer.appendChild(tasksList);
        });
        
        if (tasks.length === 0) {
            weekTasksContainer.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i data-feather="calendar" class="w-12 h-12 mx-auto mb-4"></i>
                    <p>Nenhuma tarefa agendada para a semana ainda.</p>
</div>
            `;
            feather.replace();
        }
    }
    
    function renderTodayTasks() {
        todayTasksContainer.innerHTML = '';
        const todayTasks = tasks.filter(task => task.dayOfWeek === selectedDay);
        
        todayTasks.forEach(task => {
            todayTasksContainer.appendChild(createTaskCard(task));
        });
        
        if (todayTasks.length === 0) {
            todayTasksContainer.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i data-feather="sun" class="w-12 h-12 mx-auto mb-4"></i>
                    <p>Nenhuma tarefa agendada para hoje.</p>
</div>
            `;
            feather.replace();
        }
    }
    
    function renderTomorrowTasks() {
        tomorrowTasksContainer.innerHTML = '';
        const tomorrowTasks = tasks.filter(task => task.dayOfWeek === tomorrowDay);
        
        tomorrowTasks.forEach(task => {
            tomorrowTasksContainer.appendChild(createTaskCard(task));
        });
        
        if (tomorrowTasks.length === 0) {
            tomorrowTasksContainer.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i data-feather="moon" class="w-12 h-12 mx-auto mb-4"></i>
                    <p>Nenhuma tarefa agendada para amanhã.</p>
</div>
            `;
            feather.replace();
        }
    }
    
    function createTaskCard(task) {
        const taskCard = document.createElement('div');
        taskCard.className = `task-card bg-white rounded-lg shadow-sm p-4 border-l-4 border-${getCategoryClass(task.type)}-500`;
        if (task.isDone) {
            taskCard.classList.add('task-completed');
        }
        
        taskCard.innerHTML = `
            <div class="flex items-start justify-between gap-3">
                <div class="flex items-start gap-3 flex-1">
                    <input type="checkbox" ${task.isDone ? 'checked' : ''} 
                           class="mt-1 h-5 w-5 rounded border-gray-300 text-${getCategoryClass(task.type)}-600 focus:ring-${getCategoryClass(task.type)}-500"
                           data-task-id="${task.id}">
                    <div class="flex-1">
                        <p class="text-gray-800 ${task.isDone ? 'line-through' : ''}">${task.title}</p>
                        <span class="inline-block mt-1 px-2 py-1 text-xs rounded-full bg-${getCategoryClass(task.type)}-100 text-${getCategoryClass(task.type)}-800">
                            ${task.type.charAt(0).toUpperCase() + task.type.slice(1)}
                        </span>
                    </div>
                </div>
                <button class="text-gray-400 hover:text-red-500 delete-task" data-task-id="${task.id}">
                    <i data-feather="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        `;
        
        // Add event listeners to the dynamically created elements
        const checkbox = taskCard.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', function() {
            updateTask(this.dataset.taskId, { isDone: this.checked });
        });
        
        const deleteBtn = taskCard.querySelector('.delete-task');
        deleteBtn.addEventListener('click', function() {
            deleteTask(this.dataset.taskId);
        });
        
        return taskCard;
    }
    
    // Modal Functions
    function openAddTaskModal(context) {
        taskModal.classList.remove('hidden');
        taskModal.classList.add('modal-enter');
        
        if (context === 'today') {
            modalTitle.textContent = 'Add Task for Today';
            dayOfWeekContainer.classList.add('hidden');
            taskDay.value = selectedDay;
        } else if (context === 'tomorrow') {
            modalTitle.textContent = 'Add Task for Tomorrow';
            dayOfWeekContainer.classList.add('hidden');
            taskDay.value = tomorrowDay;
        } else {
            modalTitle.textContent = 'Add Task for Week';
            dayOfWeekContainer.classList.remove('hidden');
        }
        
        taskTitle.value = '';
        taskCategory.value = 'work';
        taskForm.reset();
    }
    
    function closeModal() {
        taskModal.classList.add('hidden');
        taskModal.classList.remove('modal-enter');
    }
    
    function handleTaskSubmit(e) {
        e.preventDefault();
        
        const title = taskTitle.value.trim();
        const category = taskCategory.value;
        const dayOfWeek = taskDay.value;
        
        if (!title) return;
        
        addTask(title, category, dayOfWeek);
        closeModal();
    }
    
    // Confirmation Modal Functions
    function confirmAction(action) {
        currentAction = action;
        confirmModal.classList.remove('hidden');
        confirmModal.classList.add('modal-enter');
        
        switch (action) {
            case 'clearWeek':
                confirmTitle.textContent = 'Limpar Todas as Tarefas';
                confirmMessage.textContent = 'Tem certeza que deseja apagar TODAS as tarefas da semana? Esta ação não pode ser desfeita.';
break;
            case 'clearToday':
                confirmTitle.textContent = 'Limpar Tarefas de Hoje';
                confirmMessage.textContent = `Tem certeza que deseja apagar todas as tarefas agendadas para ${selectedDay}?`;
break;
            case 'clearTomorrow':
                confirmTitle.textContent = 'Limpar Tarefas de Amanhã';
                confirmMessage.textContent = `Tem certeza que deseja apagar todas as tarefas agendadas para ${tomorrowDay}?`;
break;
        }
    }
    
    function closeConfirmModal() {
        confirmModal.classList.add('hidden');
        confirmModal.classList.remove('modal-enter');
        currentAction = null;
    }
    
    function executeConfirmedAction() {
        switch (currentAction) {
            case 'clearWeek':
                clearAllTasks();
                break;
            case 'clearToday':
                deleteTasksByDay(selectedDay);
                break;
            case 'clearTomorrow':
                deleteTasksByDay(tomorrowDay);
                break;
        }
        closeConfirmModal();
    }
    
    // Helper Functions
    function getTomorrow(day) {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const currentIndex = days.indexOf(day);
        const tomorrowIndex = (currentIndex + 1) % 7;
        return days[tomorrowIndex];
    }
    
    function updateTomorrowIndicator() {
        tomorrowIndicator.textContent = `Amanhã: ${tomorrowDay}`;
}
    
    function getCategoryColor(category) {
        const colors = {
            work: '#8b5cf6',
            study: '#3b82f6',
            sports: '#10b981',
            leisure: '#f59e0b',
            health: '#ec4899',
            other: '#6b7280'
        };
        return colors[category] || '#6b7280';
    }
    
    function getCategoryClass(category) {
        const classes = {
            work: 'purple',
            study: 'blue',
            sports: 'green',
            leisure: 'yellow',
            health: 'pink',
            other: 'gray'
        };
        return classes[category] || 'gray';
    }
    
    // Initialize the app
    init();
});