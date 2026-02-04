// Apartments management functions

// Load apartments table
function loadApartmentsTable() {
    const table = document.getElementById('apartmentsTable');
    if (!table) return;
    
    table.innerHTML = '';
    
    DB.apartments.forEach(apt => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${apt.number}</td>
            <td>${apt.floor}</td>
            <td>${apt.owner}</td>
            <td>${apt.tenant}</td>
            <td>${apt.rent.toLocaleString('pt-PT')} Kz</td>
            <td><span class="status ${apt.status}">${apt.status === 'activo' ? 'Activo' : 'Inactivo'}</span></td>
            <td>
                ${DB.currentUser.role !== 'morador' ? `
                    <button class="btn btn-sm btn-primary" onclick="editApartment(${apt.id})">Editar</button>
                    ${DB.currentUser.role === 'administrador' ? `<button class="btn btn-sm btn-danger" onclick="deleteApartment(${apt.id})">Excluir</button>` : ''}
                ` : `
                    <button class="btn btn-sm btn-primary" disabled>Ver</button>
                `}
            </td>
        `;
    });
}

// Save apartment
function saveApartment() {
    const aptNumber = document.getElementById('aptNumber').value.trim();
    const aptFloor = document.getElementById('aptFloor').value.trim();
    const ownerName = document.getElementById('ownerName').value.trim();
    const tenantName = document.getElementById('tenantName').value.trim();
    const rentValue = document.getElementById('rentValue').value.trim();
    
    if (!aptNumber || !ownerName || !rentValue) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (isNaN(rentValue) || parseFloat(rentValue) <= 0) {
        showNotification('Por favor, insira um valor de renda válido.', 'error');
        return;
    }
    
    const newApartment = {
        id: DB.apartments.length + 1,
        number: aptNumber,
        floor: aptFloor || 'N/A',
        owner: ownerName,
        tenant: tenantName || 'Vago',
        rent: parseInt(rentValue),
        status: tenantName ? 'activo' : 'inactivo'
    };
    
    DB.apartments.push(newApartment);
    saveDatabase();
    
    closeModal('addApartmentModal');
    loadApartmentsTable();
    populateApartmentDropdowns();
    showNotification('Apartamento adicionado com sucesso!');
    
    // Clear form
    document.getElementById('aptNumber').value = '';
    document.getElementById('aptFloor').value = '';
    document.getElementById('ownerName').value = '';
    document.getElementById('tenantName').value = '';
    document.getElementById('rentValue').value = '';
}

// Edit apartment
function editApartment(id) {
    const apt = DB.apartments.find(a => a.id === id);
    if (!apt) return;
    
    document.getElementById('aptNumber').value = apt.number;
    document.getElementById('aptFloor').value = apt.floor;
    document.getElementById('ownerName').value = apt.owner;
    document.getElementById('tenantName').value = apt.tenant;
    document.getElementById('rentValue').value = apt.rent;
    
    // Store the ID for update
    document.getElementById('aptNumber').dataset.editingId = id;
    
    openModal('addApartmentModal');
}

// Delete apartment
function deleteApartment(id) {
    if (confirm('Tem a certeza que deseja excluir este apartamento?')) {
        DB.apartments = DB.apartments.filter(a => a.id !== id);
        saveDatabase();
        loadApartmentsTable();
        populateApartmentDropdowns();
        showNotification('Apartamento excluído com sucesso!');
    }
}

// Export apartments
function exportApartments() {
    showLoading(true);
    
    setTimeout(() => {
        const wb = XLSX.utils.book_new();
        const data = DB.apartments.map(apt => ({
            'Apartamento': apt.number,
            'Andar': apt.floor,
            'Proprietário': apt.owner,
            'Inquilino': apt.tenant,
            'Valor Renda': `${apt.rent.toLocaleString('pt-PT')} Kz`,
            'Estado': apt.status === 'activo' ? 'Activo' : 'Inactivo'
        }));
        
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Apartamentos');
        
        XLSX.writeFile(wb, `apartamentos_h21_${new Date().toISOString().split('T')[0]}.xlsx`);
        
        showLoading(false);
        showNotification('Dados dos apartamentos exportados com sucesso!');
    }, 500);
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const saveApartmentBtn = document.getElementById('saveApartmentBtn');
    if (saveApartmentBtn) {
        saveApartmentBtn.addEventListener('click', saveApartment);
    }
    
    const exportApartmentsBtn = document.getElementById('exportApartmentsBtn');
    if (exportApartmentsBtn) {
        exportApartmentsBtn.addEventListener('click', exportApartments);
    }
});