// Global variables
let currentTab = 'todos';
let todosData = [];
let habitsData = [];
let currentReflection = null;
let progressChart = null;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    updateDateDisplay();
    setupTabNavigation();
    setupEventListeners();
    loadInitialData();
}

function updateDateDisplay() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('current-date').textContent = 
        now.toLocaleDateString('id-ID', options);
}

function setupTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            
            // Remove active class from all buttons and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Add active class to clicked button and corresponding pane
            button.classList.add('active');
            document.getElementById(tabName).classList.add('active');
            
            currentTab = tabName;
            
            // Load data based on active tab
            if (tabName === 'statistics') {
                loadStatistics('weekly');
            } else if (tabName === 'reflection') {
                loadTodayReflection();
            }
        });
    });
}

function setupEventListeners() {
    // Todo events
    document.getElementById('add-todo-btn').addEventListener('click', showTodoForm);
    document.getElementById('save-todo').addEventListener('click', saveTodo);
    document.getElementById('cancel-todo').addEventListener('click', hideTodoForm);

    // Habit events
    document.getElementById('add-habit-btn').addEventListener('click', showHabitForm);
    document.getElementById('save-habit').addEventListener('click', saveHabit);
    document.getElementById('cancel-habit').addEventListener('click', hideHabitForm);

    // Reflection events
    document.getElementById('mood-rating').addEventListener('input', updateMoodDisplay);
    document.getElementById('save-reflection').addEventListener('click', saveReflection);

    // Statistics events
    document.querySelectorAll('.stats-tab-button').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.stats-tab-button').forEach(btn => 
                btn.classList.remove('active'));
            button.classList.add('active');
            loadStatistics(button.getAttribute('data-period'));
        });
    });
}

async function loadInitialData() {
    await Promise.all([
        loadTodos(),
        loadHabits(),
        loadTodayStats()
    ]);
}

// API Helper functions
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`/api${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        showMessage('Terjadi kesalahan saat menghubungi server', 'error');
        throw error;
    }
}

// Todo functions
async function loadTodos() {
    try {
        todosData = await apiCall('/todos');
        renderTodos();
    } catch (error) {
        console.error('Failed to load todos:', error);
    }
}

function renderTodos() {
    const todosList = document.getElementById('todos-list');
    
    if (todosData.length === 0) {
        todosList.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-clipboard-list" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.3;"></i>
                <p>Belum ada tugas hari ini. Tambahkan tugas pertama Anda!</p>
            </div>
        `;
        return;
    }

    todosList.innerHTML = todosData.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
            <div class="todo-header">
                <input type="checkbox" class="todo-checkbox" 
                       ${todo.completed ? 'checked' : ''} 
                       onchange="toggleTodo(${todo.id}, this.checked)">
                <span class="todo-title ${todo.completed ? 'completed' : ''}">${todo.title}</span>
                <div class="todo-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteTodo(${todo.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${todo.description ? `<div class="todo-description">${todo.description}</div>` : ''}
        </div>
    `).join('');
}

function showTodoForm() {
    document.getElementById('todo-form').style.display = 'block';
    document.getElementById('todo-title').focus();
}

function hideTodoForm() {
    document.getElementById('todo-form').style.display = 'none';
    document.getElementById('todo-title').value = '';
    document.getElementById('todo-description').value = '';
}

async function saveTodo() {
    const title = document.getElementById('todo-title').value.trim();
    const description = document.getElementById('todo-description').value.trim();

    if (!title) {
        showMessage('Judul tugas tidak boleh kosong', 'error');
        return;
    }

    try {
        const newTodo = await apiCall('/todos', 'POST', { title, description });
        todosData.unshift(newTodo);
        renderTodos();
        hideTodoForm();
        loadTodayStats(); // Update stats
        showMessage('Tugas berhasil ditambahkan', 'success');
    } catch (error) {
        console.error('Failed to save todo:', error);
    }
}

async function toggleTodo(id, completed) {
    try {
        const updatedTodo = await apiCall(`/todos/${id}`, 'PUT', { completed });
        const index = todosData.findIndex(todo => todo.id === id);
        if (index !== -1) {
            todosData[index] = updatedTodo;
            renderTodos();
            loadTodayStats(); // Update stats
        }
    } catch (error) {
        console.error('Failed to toggle todo:', error);
    }
}

async function deleteTodo(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
        return;
    }

    try {
        await apiCall(`/todos/${id}`, 'DELETE');
        todosData = todosData.filter(todo => todo.id !== id);
        renderTodos();
        loadTodayStats(); // Update stats
        showMessage('Tugas berhasil dihapus', 'success');
    } catch (error) {
        console.error('Failed to delete todo:', error);
    }
}

// Habit functions
async function loadHabits() {
    try {
        habitsData = await apiCall('/habits/today');
        renderHabits();
    } catch (error) {
        console.error('Failed to load habits:', error);
    }
}

function renderHabits() {
    const goodHabitsList = document.getElementById('good-habits-list');
    const badHabitsList = document.getElementById('bad-habits-list');

    const goodHabits = habitsData.filter(habit => habit.type === 'good');
    const badHabits = habitsData.filter(habit => habit.type === 'bad');

    goodHabitsList.innerHTML = renderHabitsList(goodHabits, 'good');
    badHabitsList.innerHTML = renderHabitsList(badHabits, 'bad');
}

function renderHabitsList(habits, type) {
    if (habits.length === 0) {
        return `
            <div style="text-align: center; padding: 20px; color: #666;">
                <p>Belum ada kebiasaan ${type === 'good' ? 'baik' : 'buruk'}</p>
            </div>
        `;
    }

    return habits.map(habit => {
        const count = habit.today_count || 0;
        const isCompleted = type === 'good' ? count >= habit.target_count : count === 0;
        
        return `
            <div class="habit-item ${type} ${isCompleted ? 'completed' : ''}">
                <div class="habit-header">
                    <span class="habit-name">${habit.name}</span>
                    <div class="habit-actions">
                        <button class="btn btn-danger btn-sm" onclick="deleteHabit(${habit.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="habit-tracker">
                    <div class="habit-counter">
                        <button class="counter-btn" onclick="updateHabitCount(${habit.id}, ${Math.max(0, count - 1)})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="counter-display">${count}</span>
                        <button class="counter-btn" onclick="updateHabitCount(${habit.id}, ${count + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    ${type === 'good' ? `<span>/ ${habit.target_count} target</span>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function showHabitForm() {
    document.getElementById('habit-form').style.display = 'block';
    document.getElementById('habit-name').focus();
}

function hideHabitForm() {
    document.getElementById('habit-form').style.display = 'none';
    document.getElementById('habit-name').value = '';
    document.getElementById('habit-type').value = 'good';
    document.getElementById('habit-target').value = '1';
}

async function saveHabit() {
    const name = document.getElementById('habit-name').value.trim();
    const type = document.getElementById('habit-type').value;
    const target_count = parseInt(document.getElementById('habit-target').value) || 1;

    if (!name) {
        showMessage('Nama kebiasaan tidak boleh kosong', 'error');
        return;
    }

    try {
        const newHabit = await apiCall('/habits', 'POST', { name, type, target_count });
        // Add today_count property for consistency
        newHabit.today_count = 0;
        habitsData.push(newHabit);
        renderHabits();
        hideHabitForm();
        showMessage('Kebiasaan berhasil ditambahkan', 'success');
    } catch (error) {
        console.error('Failed to save habit:', error);
    }
}

async function updateHabitCount(id, count) {
    try {
        const updatedHabit = await apiCall(`/habits/${id}/log`, 'POST', { count });
        const index = habitsData.findIndex(habit => habit.id === id);
        if (index !== -1) {
            habitsData[index] = updatedHabit;
            renderHabits();
            loadTodayStats(); // Update stats
        }
    } catch (error) {
        console.error('Failed to update habit count:', error);
    }
}

async function deleteHabit(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus kebiasaan ini?')) {
        return;
    }

    try {
        await apiCall(`/habits/${id}`, 'DELETE');
        habitsData = habitsData.filter(habit => habit.id !== id);
        renderHabits();
        loadTodayStats(); // Update stats
        showMessage('Kebiasaan berhasil dihapus', 'success');
    } catch (error) {
        console.error('Failed to delete habit:', error);
    }
}

// Reflection functions
async function loadTodayReflection() {
    try {
        currentReflection = await apiCall('/reflections/today');
        if (currentReflection) {
            document.getElementById('reflection-text').value = currentReflection.content;
            if (currentReflection.mood_rating) {
                document.getElementById('mood-rating').value = currentReflection.mood_rating;
                updateMoodDisplay();
            }
        }
    } catch (error) {
        console.error('Failed to load reflection:', error);
    }
}

function updateMoodDisplay() {
    const moodValue = document.getElementById('mood-rating').value;
    document.getElementById('mood-value').textContent = moodValue;
}

async function saveReflection() {
    const content = document.getElementById('reflection-text').value.trim();
    const mood_rating = parseInt(document.getElementById('mood-rating').value);

    if (!content) {
        showMessage('Refleksi tidak boleh kosong', 'error');
        return;
    }

    try {
        currentReflection = await apiCall('/reflections', 'POST', { 
            content, 
            mood_rating 
        });
        showMessage('Refleksi berhasil disimpan', 'success');
    } catch (error) {
        console.error('Failed to save reflection:', error);
    }
}

// Statistics functions
async function loadTodayStats() {
    try {
        const stats = await apiCall('/statistics/today');
        updateStatsDisplay(stats);
    } catch (error) {
        console.error('Failed to load today stats:', error);
    }
}

function updateStatsDisplay(stats) {
    // Update overall progress circle
    const overallProgress = document.getElementById('overall-progress');
    const overallPercentage = document.getElementById('overall-percentage');
    const score = Math.round(stats.overall_score || 0);
    
    overallPercentage.textContent = `${score}%`;
    overallProgress.style.background = `conic-gradient(#4caf50 ${score * 3.6}deg, #e0e0e0 ${score * 3.6}deg)`;

    // Update progress bars
    updateProgressBar('good-habits-progress', 'good-habits-percentage', stats.good_habits_percentage || 0);
    updateProgressBar('bad-habits-progress', 'bad-habits-percentage', stats.bad_habits_percentage || 0);
    updateProgressBar('todos-progress', null, stats.todos_total > 0 ? (stats.todos_completed / stats.todos_total) * 100 : 0);

    // Update todos count
    document.getElementById('todos-completed').textContent = stats.todos_completed || 0;
    document.getElementById('todos-total').textContent = stats.todos_total || 0;
}

function updateProgressBar(barId, percentageId, value) {
    const progressBar = document.getElementById(barId);
    if (progressBar) {
        progressBar.style.width = `${value}%`;
    }
    
    if (percentageId) {
        const percentageElement = document.getElementById(percentageId);
        if (percentageElement) {
            percentageElement.textContent = `${Math.round(value)}%`;
        }
    }
}

async function loadStatistics(period) {
    try {
        const stats = await apiCall(`/statistics/${period}`);
        renderStatistics(stats, period);
    } catch (error) {
        console.error('Failed to load statistics:', error);
    }
}

function renderStatistics(stats, period) {
    const summaryContainer = document.getElementById('stats-summary');
    
    summaryContainer.innerHTML = `
        <div class="summary-card">
            <h4>Rata-rata Kebiasaan Baik</h4>
            <div class="summary-value">${Math.round(stats.good_habits_avg || 0)}%</div>
        </div>
        <div class="summary-card">
            <h4>Rata-rata Hindari Buruk</h4>
            <div class="summary-value">${Math.round(stats.bad_habits_avg || 0)}%</div>
        </div>
        <div class="summary-card">
            <h4>Skor Keseluruhan</h4>
            <div class="summary-value">${Math.round(stats.overall_avg || 0)}%</div>
        </div>
        ${period === 'monthly' && stats.best_day ? `
        <div class="summary-card">
            <h4>Hari Terbaik</h4>
            <div class="summary-value">${new Date(stats.best_day.stat_date).toLocaleDateString('id-ID')}</div>
            <small>${Math.round(stats.best_day.overall_score)}% score</small>
        </div>
        ` : ''}
    `;

    // Render chart
    renderChart(stats.days || [], period);
}

function renderChart(data, period) {
    const ctx = document.getElementById('progress-chart').getContext('2d');
    
    if (progressChart) {
        progressChart.destroy();
    }

    const labels = data.map(day => new Date(day.stat_date).toLocaleDateString('id-ID', { 
        month: 'short', 
        day: 'numeric' 
    }));

    progressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Kebiasaan Baik',
                    data: data.map(day => day.good_habits_percentage || 0),
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Hindari Buruk',
                    data: data.map(day => day.bad_habits_percentage || 0),
                    borderColor: '#ff5722',
                    backgroundColor: 'rgba(255, 87, 34, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Skor Keseluruhan',
                    data: data.map(day => day.overall_score || 0),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: `Progress ${period === 'weekly' ? 'Mingguan' : 'Bulanan'}`
                },
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Utility functions
function showMessage(message, type = 'success') {
    // Remove existing message
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }

    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;

    // Insert at the top of the tab content
    const tabContent = document.querySelector('.tab-content');
    tabContent.insertBefore(messageDiv, tabContent.firstChild);

    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}
