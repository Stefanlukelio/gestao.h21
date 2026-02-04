// Authentication functions

// Login function
document.addEventListener('DOMContentLoaded', function() {
    // Login button
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', login);
    }
    
    // Register link
    const registerLink = document.getElementById('registerLink');
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            openModal('registerModal');
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Initialize database
    initDatabase();
});

function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    if (!username || !password) {
        showNotification('Por favor, preencha todos os campos.', 'error');
        return;
    }
    
    const user = DB.users.find(u => u.username === username && u.password === password && u.active);
    
    if (user) {
        DB.currentUser = user;
        saveDatabase();
        
        // Hide login page and show app
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        
        // Update user info in sidebar
        document.getElementById('userName').textContent = user.fullName;
        document.getElementById('userRole').textContent = user.role;
        
        // Set current date
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        document.getElementById('currentDate').textContent = `${day}/${month}/${year}`;
        
        // Update navigation based on role
        updateNavigation();
        
        // Load all data
        loadDashboardData();
        loadApartmentsTable();
        loadPaymentsTable();
        loadExpensesTable();
        loadWorkersTable();
        
        showNotification(`Bem-vindo, ${user.fullName}!`);
    } else {
        showNotification('Credenciais inválidas. Por favor, verifique o seu nome de utilizador e palavra-passe.', 'error');
    }
}

// Logout function
function logout() {
    if (confirm('Tem a certeza que deseja sair?')) {
        DB.currentUser = null;
        saveDatabase();
        
        // Show login page and hide app
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
        
        // Clear login form
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
        
        showNotification('Sessão terminada com sucesso.');
    }
}

// Update navigation based on user role
function updateNavigation() {
    const user = DB.currentUser;
    
    // Show/hide admin section based on role
    const navAdmin = document.getElementById('navAdmin');
    if (navAdmin) {
        navAdmin.style.display = (user.role === 'administrador') ? 'block' : 'none';
    }
    
    // Disable actions based on role
    if (user.role === 'morador') {
        const navElements = ['navApartments', 'navPayments', 'navExpenses', 'navWorkers', 'navReports'];
        navElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.classList.add('disabled');
        });
    } else {
        const navElements = ['navApartments', 'navPayments', 'navExpenses', 'navWorkers', 'navReports'];
        navElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.classList.remove('disabled');
        });
    }
}