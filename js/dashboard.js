// Dashboard functions

// Load dashboard data
function loadDashboardData() {
    if (!DB.currentUser) return;
    
    // Update totals
    const totalApartmentsEl = document.getElementById('totalApartments');
    if (totalApartmentsEl) {
        totalApartmentsEl.textContent = `${DB.apartments.length}`;
    }
    
    const totalWorkersEl = document.getElementById('totalWorkers');
    if (totalWorkersEl) {
        totalWorkersEl.textContent = `${DB.workers.length}`;
    }
    
    // Calculate income
    const totalIncome = DB.apartments.reduce((sum, apt) => sum + apt.rent, 0);
    const totalIncomeEl = document.getElementById('totalIncome');
    if (totalIncomeEl) {
        totalIncomeEl.textContent = `${totalIncome.toLocaleString('pt-PT')} Kz`;
    }
    
    // Calculate expenses
    const totalExpenses = DB.expenses.reduce((sum, exp) => sum + exp.value, 0);
    const totalExpensesEl = document.getElementById('totalExpenses');
    if (totalExpensesEl) {
        totalExpensesEl.textContent = `${totalExpenses.toLocaleString('pt-PT')} Kz`;
    }
    
    // Load admin statistics if in admin section
    if (DB.currentUser.role === 'administrador') {
        const totalUsersEl = document.getElementById('totalUsers');
        const totalAdminsEl = document.getElementById('totalAdmins');
        const totalManagersEl = document.getElementById('totalManagers');
        const totalResidentsEl = document.getElementById('totalResidents');
        
        if (totalUsersEl) totalUsersEl.textContent = DB.users.length;
        if (totalAdminsEl) totalAdminsEl.textContent = DB.users.filter(u => u.role === 'administrador').length;
        if (totalManagersEl) totalManagersEl.textContent = DB.users.filter(u => u.role === 'gestor').length;
        if (totalResidentsEl) totalResidentsEl.textContent = DB.users.filter(u => u.role === 'morador').length;
        
        loadUsersTable();
    }
}

// Show section
function showSection(sectionId) {
    // Check permissions
    if (DB.currentUser.role === 'morador' && 
        ['apartments', 'payments', 'expenses', 'workers', 'admin'].includes(sectionId)) {
        showNotification('Não tem permissão para aceder a esta secção. Contacte o administrador.', 'error');
        return;
    }
    
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.style.display = 'block';
    }
    
    // Update active menu item
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the correct link
    const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Set up event listeners for navigation
document.addEventListener('DOMContentLoaded', function() {
    // Set up navigation click handlers
    document.querySelectorAll('.nav-link[data-section]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
    
    // Set up action buttons
    document.querySelectorAll('[data-action]').forEach(element => {
        element.addEventListener('click', function(e) {
            const action = this.getAttribute('data-action');
            const target = this.getAttribute('data-target');
            
            if (action === 'show-section' && target) {
                showSection(target);
            }
        });
    });
});