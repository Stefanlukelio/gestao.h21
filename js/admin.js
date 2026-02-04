// Admin management functions

// Load users table
function loadUsersTable() {
    const table = document.getElementById('usersTable');
    if (!table) return;
    
    table.innerHTML = '';
    
    DB.users.forEach(user => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.fullName}</td>
            <td>${user.email || '-'}</td>
            <td><span class="role-badge role-${user.role}">${user.role}</span></td>
            <td>${user.apartment || '-'}</td>
            <td><span class="status ${user.active ? 'activo' : 'inactivo'}">${user.active ? 'Activo' : 'Inactivo'}</span></td>
            <td>
                ${DB.currentUser.role === 'administrador' ? `
                    <button class="btn btn-sm btn-warning" onclick="editUser(${user.id})">Editar</button>
                    <button class="btn btn-sm btn-${user.active ? 'danger' : 'success'}" onclick="toggleUserStatus(${user.id})">${user.active ? 'Desactivar' : 'Activar'}</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">Excluir</button>
                ` : `
                    <button class="btn btn-sm btn-primary" disabled>Ver</button>
                `}
            </td>
        `;
    });
}

// Register user
function registerUser() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const confirmPassword = document.getElementById('regConfirmPassword').value.trim();
    const fullName = document.getElementById('regFullName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const role = document.getElementById('regRole').value;
    const apartment = document.getElementById('regApartment').value.trim();
    
    // Validation
    if (!username || !password || !confirmPassword || !fullName) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('As palavras-passe não coincidem.', 'error');
        return;
    }
    
    if (DB.users.some(u => u.username === username)) {
        showNotification('Este nome de utilizador já existe. Por favor, escolha outro.', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: DB.users.length + 1,
        username,
        password,
        fullName,
        email: email || null,
        role,
        apartment: role === 'morador' ? apartment : null,
        active: true,
        createdAt: new Date().toISOString()
    };
    
    DB.users.push(newUser);
    saveDatabase();
    
    closeModal('registerModal');
    showNotification('Utilizador registado com sucesso! Pode agora fazer login.');
}

// Add user (admin function)
function addUser() {
    const username = document.getElementById('addUsername').value.trim();
    const password = document.getElementById('addPassword').value.trim();
    const fullName = document.getElementById('addFullName').value.trim();
    const email = document.getElementById('addEmail').value.trim();
    const role = document.getElementById('addRole').value;
    const apartment = document.getElementById('addApartment').value.trim();
    
    // Validation
    if (!username || !password || !fullName) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (DB.users.some(u => u.username === username)) {
        showNotification('Este nome de utilizador já existe.', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: DB.users.length + 1,
        username,
        password,
        fullName,
        email: email || null,
        role,
        apartment: role === 'morador' ? apartment : null,
        active: true,
        createdAt: new Date().toISOString()
    };
    
    DB.users.push(newUser);
    saveDatabase();
    
    closeModal('addUserModal');
    loadUsersTable();
    showNotification('Utilizador adicionado com sucesso!');
}

// Edit user
function editUser(userId) {
    const user = DB.users.find(u => u.id === userId);
    if (!user) return;
    
    const newRole = prompt(`Editar função do utilizador ${user.username}\nFunção actual: ${user.role}\n\nNova função (administrador/gestor/morador):`, user.role);
    
    if (newRole && ['administrador', 'gestor', 'morador'].includes(newRole)) {
        user.role = newRole;
        saveDatabase();
        loadUsersTable();
        showNotification('Função actualizada com sucesso!');
    }
}

// Toggle user status
function toggleUserStatus(userId) {
    const user = DB.users.find(u => u.id === userId);
    if (!user) return;
    
    if (confirm(`Tem a certeza que deseja ${user.active ? 'desactivar' : 'activar'} o utilizador ${user.username}?`)) {
        user.active = !user.active;
        saveDatabase();
        loadUsersTable();
        showNotification(`Utilizador ${user.active ? 'activado' : 'desactivado'} com sucesso!`);
    }
}

// Delete user
function deleteUser(userId) {
    const user = DB.users.find(u => u.id === userId);
    if (!user) return;
    
    if (user.username === 'admin') {
        showNotification('Não é possível excluir o utilizador administrador principal.', 'error');
        return;
    }
    
    if (confirm(`Tem a certeza que deseja excluir o utilizador ${user.username}? Esta acção é irreversível.`)) {
        DB.users = DB.users.filter(u => u.id !== userId);
        saveDatabase();
        loadUsersTable();
        showNotification('Utilizador excluído com sucesso!');
    }
}

// Export users
function exportUsers() {
    showLoading(true);
    
    setTimeout(() => {
        const wb = XLSX.utils.book_new();
        const data = DB.users.map(user => ({
            'ID': user.id,
            'Username': user.username,
            'Nome Completo': user.fullName,
            'Email': user.email || '',
            'Função': user.role,
            'Apartamento': user.apartment || '',
            'Estado': user.active ? 'Activo' : 'Inactivo',
            'Criado em': new Date(user.createdAt).toLocaleDateString('pt-PT')
        }));
        
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Utilizadores');
        
        XLSX.writeFile(wb, `utilizadores_h21_${new Date().toISOString().split('T')[0]}.xlsx`);
        
        showLoading(false);
        showNotification('Lista de utilizadores exportada com sucesso!');
    }, 500);
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const registerUserBtn = document.getElementById('registerUserBtn');
    if (registerUserBtn) {
        registerUserBtn.addEventListener('click', registerUser);
    }
    
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', addUser);
    }
    
    const exportUsersBtn = document.getElementById('exportUsersBtn');
    if (exportUsersBtn) {
        exportUsersBtn.addEventListener('click', exportUsers);
    }
});