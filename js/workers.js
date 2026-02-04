// Workers management functions

// Load workers table
function loadWorkersTable() {
    const table = document.getElementById('workersTable');
    if (!table) return;
    
    table.innerHTML = '';
    
    DB.workers.forEach(worker => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${worker.name}</td>
            <td>${worker.position}</td>
            <td>${worker.baseSalary.toLocaleString('pt-PT')} Kz</td>
            <td>${worker.extraHours.toLocaleString('pt-PT')} Kz</td>
            <td>${worker.total.toLocaleString('pt-PT')} Kz</td>
            <td><span class="status ${worker.status}">${worker.status === 'pago' ? 'Pago' : 'Pendente'}</span></td>
            <td>
                ${DB.currentUser.role !== 'morador' ? `
                    ${worker.status === 'pago' ? 
                        `<button class="btn btn-sm btn-primary" onclick="generateWorkerReceipt('${worker.name}', '${worker.total.toLocaleString('pt-PT')} Kz')">Recibo</button>` :
                        `<button class="btn btn-sm btn-success" onclick="payWorker(${worker.id})">Pagar</button>
                         <button class="btn btn-sm btn-primary" onclick="generateWorkerReceipt('${worker.name}', '${worker.total.toLocaleString('pt-PT')} Kz')">Recibo</button>`
                    }
                    <button class="btn btn-sm btn-warning" onclick="editWorker(${worker.id})">Editar</button>
                    ${DB.currentUser.role === 'administrador' ? `<button class="btn btn-sm btn-danger" onclick="deleteWorker(${worker.id})">Excluir</button>` : ''}
                ` : `
                    <button class="btn btn-sm btn-primary" disabled>Ver</button>
                `}
            </td>
        `;
    });
}

// Save worker
function saveWorker() {
    const name = document.getElementById('workerName').value.trim();
    const position = document.getElementById('workerPosition').value.trim();
    const baseSalary = document.getElementById('workerBaseSalary').value.trim();
    const extraHours = document.getElementById('workerExtraHours').value.trim();
    const status = document.getElementById('workerStatus').value;
    
    if (!name || !position || !baseSalary) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (isNaN(baseSalary) || parseFloat(baseSalary) <= 0) {
        showNotification('Por favor, insira um salário base válido.', 'error');
        return;
    }
    
    const total = parseInt(baseSalary) + parseInt(extraHours);
    
    const newWorker = {
        id: DB.workers.length + 1,
        name: name,
        position: position,
        baseSalary: parseInt(baseSalary),
        extraHours: parseInt(extraHours),
        total: total,
        status: status
    };
    
    DB.workers.push(newWorker);
    saveDatabase();
    
    closeModal('addWorkerModal');
    loadWorkersTable();
    loadDashboardData();
    showNotification('Funcionário adicionado com sucesso!');
    
    // Clear form
    document.getElementById('workerName').value = '';
    document.getElementById('workerPosition').value = '';
    document.getElementById('workerBaseSalary').value = '';
    document.getElementById('workerExtraHours').value = '0';
    document.getElementById('workerStatus').value = 'pendente';
}

// Edit worker
function editWorker(id) {
    const worker = DB.workers.find(w => w.id === id);
    if (!worker) return;
    
    document.getElementById('workerName').value = worker.name;
    document.getElementById('workerPosition').value = worker.position;
    document.getElementById('workerBaseSalary').value = worker.baseSalary;
    document.getElementById('workerExtraHours').value = worker.extraHours;
    
    // Store the ID for update
    document.getElementById('workerName').dataset.editingId = id;
    
    openModal('addWorkerModal');
}

// Delete worker
function deleteWorker(id) {
    const worker = DB.workers.find(w => w.id === id);
    if (!worker) return;
    
    if (confirm(`Tem a certeza que deseja excluir o funcionário ${worker.name}?`)) {
        DB.workers = DB.workers.filter(w => w.id !== id);
        saveDatabase();
        loadWorkersTable();
        loadDashboardData();
        showNotification('Funcionário excluído com sucesso!');
    }
}

// Pay worker
function payWorker(id) {
    const worker = DB.workers.find(w => w.id === id);
    if (!worker) return;
    
    if (confirm(`Tem a certeza que deseja processar o pagamento do funcionário ${worker.name}?`)) {
        worker.status = 'pago';
        saveDatabase();
        loadWorkersTable();
        showNotification(`Pagamento do funcionário ${worker.name} processado com sucesso!`);
    }
}

// Process payroll
function processPayroll() {
    if (confirm('Tem a certeza que deseja processar a folha de pagamento de todos os funcionários com status pendente?')) {
        showLoading(true);
        
        setTimeout(() => {
            DB.workers.forEach(worker => {
                if (worker.status === 'pendente') {
                    worker.status = 'pago';
                }
            });
            
            saveDatabase();
            loadWorkersTable();
            showLoading(false);
            showNotification('Folha de pagamento processada com sucesso!\nTodos os funcionários receberam os seus pagamentos.');
        }, 1500);
    }
}

// Generate worker receipt
function generateWorkerReceipt(workerName, amount) {
    const today = new Date();
    const receiptDay = String(today.getDate()).padStart(2, '0');
    const receiptMonth = String(today.getMonth() + 1).padStart(2, '0');
    const receiptYear = today.getFullYear();
    
    document.getElementById('receiptDate').textContent = `${receiptDay}/${receiptMonth}/${receiptYear}`;
    document.getElementById('receiptApt').textContent = workerName;
    document.getElementById('receiptRef').textContent = 'Folha de Pagamento - Janeiro/2026';
    document.getElementById('receiptValue').textContent = amount;
    document.getElementById('receiptTotal').textContent = amount;
    
    openModal('receiptModal');
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const saveWorkerBtn = document.getElementById('saveWorkerBtn');
    if (saveWorkerBtn) {
        saveWorkerBtn.addEventListener('click', saveWorker);
    }
    
    const processPayrollBtn = document.getElementById('processPayrollBtn');
    if (processPayrollBtn) {
        processPayrollBtn.addEventListener('click', processPayroll);
    }
});