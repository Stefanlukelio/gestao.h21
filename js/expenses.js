// Expenses management functions

// Load expenses table
function loadExpensesTable() {
    const table = document.getElementById('expensesTable');
    if (!table) return;
    
    table.innerHTML = '';
    
    DB.expenses.forEach(expense => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${expense.date}</td>
            <td>${expense.description}</td>
            <td>${expense.category}</td>
            <td>${expense.supplier || '-'}</td>
            <td>${expense.value.toLocaleString('pt-PT')} Kz</td>
            <td><span class="status ${expense.status}">${expense.status === 'pago' ? 'Pago' : 'Pendente'}</span></td>
            <td>
                ${DB.currentUser.role !== 'morador' ? `
                    <button class="btn btn-sm btn-primary" onclick="viewExpenseDetails(${expense.id})">Ver Detalhes</button>
                    ${expense.status !== 'pago' ? `<button class="btn btn-sm btn-success" onclick="payExpense(${expense.id})">Pagar</button>` : ''}
                    ${DB.currentUser.role === 'administrador' ? `<button class="btn btn-sm btn-danger" onclick="deleteExpense(${expense.id})">Excluir</button>` : ''}
                ` : `
                    <button class="btn btn-sm btn-primary" disabled>Ver</button>
                `}
            </td>
        `;
    });
}

// Save expense
function saveExpense() {
    const date = document.getElementById('expenseDate').value;
    const category = document.getElementById('expenseCategory').value;
    const description = document.getElementById('expenseDescription').value.trim();
    const supplier = document.getElementById('expenseSupplier').value.trim();
    const value = document.getElementById('expenseValue').value.trim();
    const status = document.getElementById('expenseStatus').value;
    
    if (!date || !category || !description || !value) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (isNaN(value) || parseFloat(value) <= 0) {
        showNotification('Por favor, insira um valor válido.', 'error');
        return;
    }
    
    // Format date for display
    const displayDate = (() => {
        const d = new Date(date);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    })();
    
    const newExpense = {
        id: DB.expenses.length + 1,
        date: displayDate,
        description: description,
        category: category,
        supplier: supplier || '-',
        value: parseInt(value),
        status: status
    };
    
    DB.expenses.push(newExpense);
    saveDatabase();
    
    closeModal('addExpenseModal');
    loadExpensesTable();
    loadDashboardData();
    showNotification('Despesa adicionada com sucesso!');
    
    // Clear form
    document.getElementById('expenseDate').value = '';
    document.getElementById('expenseCategory').value = 'Utilidades';
    document.getElementById('expenseDescription').value = '';
    document.getElementById('expenseSupplier').value = '';
    document.getElementById('expenseValue').value = '';
    document.getElementById('expenseStatus').value = 'pendente';
}

// View expense details
function viewExpenseDetails(id) {
    const expense = DB.expenses.find(e => e.id === id);
    if (!expense) return;
    
    alert(`Detalhes da Despesa:\n\n` +
          `Data: ${expense.date}\n` +
          `Descrição: ${expense.description}\n` +
          `Categoria: ${expense.category}\n` +
          `Fornecedor: ${expense.supplier}\n` +
          `Valor: ${expense.value.toLocaleString('pt-PT')} Kz\n` +
          `Estado: ${expense.status === 'pago' ? 'Pago' : 'Pendente'}`);
}

// Pay expense
function payExpense(id) {
    const expense = DB.expenses.find(e => e.id === id);
    if (!expense) return;
    
    if (confirm(`Tem a certeza que deseja marcar a despesa "${expense.description}" como paga?`)) {
        expense.status = 'pago';
        saveDatabase();
        loadExpensesTable();
        showNotification('Despesa marcada como paga com sucesso!');
    }
}

// Delete expense
function deleteExpense(id) {
    const expense = DB.expenses.find(e => e.id === id);
    if (!expense) return;
    
    if (confirm(`Tem a certeza que deseja excluir a despesa "${expense.description}"?`)) {
        DB.expenses = DB.expenses.filter(e => e.id !== id);
        saveDatabase();
        loadExpensesTable();
        loadDashboardData();
        showNotification('Despesa excluída com sucesso!');
    }
}

// Export expenses
function exportExpenses() {
    showLoading(true);
    
    setTimeout(() => {
        const wb = XLSX.utils.book_new();
        const data = DB.expenses.map(exp => ({
            'Data': exp.date,
            'Descrição': exp.description,
            'Categoria': exp.category,
            'Fornecedor': exp.supplier,
            'Valor': `${exp.value.toLocaleString('pt-PT')} Kz`,
            'Estado': exp.status === 'pago' ? 'Pago' : 'Pendente'
        }));
        
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Despesas');
        
        XLSX.writeFile(wb, `despesas_h21_${new Date().toISOString().split('T')[0]}.xlsx`);
        
        showLoading(false);
        showNotification('Relatório de despesas exportado com sucesso!');
    }, 500);
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const saveExpenseBtn = document.getElementById('saveExpenseBtn');
    if (saveExpenseBtn) {
        saveExpenseBtn.addEventListener('click', saveExpense);
    }
    
    const exportExpensesBtn = document.getElementById('exportExpensesBtn');
    if (exportExpensesBtn) {
        exportExpensesBtn.addEventListener('click', exportExpenses);
    }
});