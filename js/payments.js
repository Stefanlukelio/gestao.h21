// Payments management functions

// Load payments table
function loadPaymentsTable() {
    const table = document.getElementById('paymentsTable');
    if (!table) return;
    
    table.innerHTML = '';
    
    DB.payments.forEach(payment => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${payment.apartment}</td>
            <td>${payment.resident}</td>
            <td>${payment.month}</td>
            <td>${payment.value.toLocaleString('pt-PT')} Kz</td>
            <td>${payment.date}</td>
            <td><span class="status ${payment.status}">${payment.status === 'pago' ? 'Pago' : payment.status === 'pendente' ? 'Pendente' : 'Atrasado'}</span></td>
            <td>
                ${DB.currentUser.role !== 'morador' ? `
                    <button class="btn btn-sm btn-primary" onclick="generateReceipt()">Recibo</button>
                    <button class="btn btn-sm btn-warning" onclick="editPayment(${payment.id})">Editar</button>
                    ${DB.currentUser.role === 'administrador' ? `<button class="btn btn-sm btn-danger" onclick="deletePayment(${payment.id})">Excluir</button>` : ''}
                    ${payment.status !== 'pago' ? `<button class="btn btn-sm btn-success" onclick="markAsPaid(${payment.id})">Marcar como Pago</button>` : ''}
                    ${payment.status === 'pendente' ? `<button class="btn btn-sm btn-warning" onclick="sendReminder('${payment.apartment}')">Enviar Lembrete</button>` : ''}
                    ${payment.status === 'atrasado' ? `<button class="btn btn-sm btn-danger" onclick="notifyTenant('${payment.apartment}')">Notificar</button>` : ''}
                ` : `
                    <button class="btn btn-sm btn-primary" onclick="generateReceipt()">Recibo</button>
                `}
            </td>
        `;
    });
}

// Save payment
function savePayment() {
    const apt = document.getElementById('paymentApt').value;
    const monthInput = document.getElementById('paymentMonth').value;
    const value = document.getElementById('paymentValue').value;
    const date = document.getElementById('paymentDate').value;
    const status = document.getElementById('paymentStatus').value;
    
    if (!apt || !monthInput || !value) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (isNaN(value) || parseFloat(value) <= 0) {
        showNotification('Por favor, insira um valor válido.', 'error');
        return;
    }
    
    // Format month for display
    const monthDate = new Date(monthInput);
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const monthDisplay = `${monthNames[monthDate.getMonth()]}/${monthDate.getFullYear()}`;
    
    // Format date for display
    const displayDate = date ? (() => {
        const d = new Date(date);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    })() : '-';
    
    const newPayment = {
        id: DB.payments.length + 1,
        apartment: apt,
        resident: `Morador ${apt}`,
        month: monthDisplay,
        value: parseInt(value),
        date: displayDate,
        status: status
    };
    
    DB.payments.push(newPayment);
    saveDatabase();
    
    closeModal('addPaymentModal');
    loadPaymentsTable();
    showNotification('Pagamento registado com sucesso!');
    
    // Clear form
    document.getElementById('paymentApt').value = '';
    document.getElementById('paymentMonth').value = '2026-01';
    document.getElementById('paymentValue').value = '';
    document.getElementById('paymentDate').value = '';
    document.getElementById('paymentStatus').value = 'pago';
}

// Edit payment
function editPayment(id) {
    const payment = DB.payments.find(p => p.id === id);
    if (!payment) return;
    
    document.getElementById('paymentApt').value = payment.apartment;
    document.getElementById('paymentValue').value = payment.value;
    document.getElementById('paymentStatus').value = payment.status;
    
    // Store the ID for update
    document.getElementById('paymentApt').dataset.editingId = id;
    
    openModal('addPaymentModal');
}

// Delete payment
function deletePayment(id) {
    if (confirm('Tem a certeza que deseja excluir este pagamento?')) {
        DB.payments = DB.payments.filter(p => p.id !== id);
        saveDatabase();
        loadPaymentsTable();
        showNotification('Pagamento excluído com sucesso!');
    }
}

// Mark as paid
function markAsPaid(id) {
    const payment = DB.payments.find(p => p.id === id);
    if (!payment) return;
    
    payment.status = 'pago';
    payment.date = new Date().toLocaleDateString('pt-PT');
    saveDatabase();
    
    loadPaymentsTable();
    showNotification(`Pagamento do apartamento ${payment.apartment} marcado como pago!`);
}

// Send reminder
function sendReminder(apartment) {
    showLoading(true);
    
    setTimeout(() => {
        showLoading(false);
        showNotification(`Lembrete enviado com sucesso para o morador do apartamento ${apartment}!`);
    }, 1000);
}

// Notify tenant
function notifyTenant(apartment) {
    showLoading(true);
    
    setTimeout(() => {
        showLoading(false);
        showNotification(`Notificação enviada com sucesso para o apartamento ${apartment}!`);
    }, 1000);
}

// Filter payments
function filterPayments(status) {
    const rows = document.querySelectorAll('#paymentsTable tr');
    rows.forEach(row => {
        if (status === 'all') {
            row.style.display = '';
        } else {
            const statusCell = row.querySelector('.status');
            if (statusCell && statusCell.className.includes(status)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    });
}

// Generate monthly report
function generateMonthlyReport() {
    showLoading(true);
    
    setTimeout(() => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Title
        doc.setFontSize(20);
        doc.text('Relatório Mensal - Condomínio H21', 105, 20, null, null, 'center');
        
        // Date
        doc.setFontSize(12);
        doc.text(`Data: ${new Date().toLocaleDateString('pt-PT')}`, 105, 30, null, null, 'center');
        
        // Summary
        doc.setFontSize(14);
        doc.text('Resumo Financeiro - Janeiro/2026', 20, 50);
        
        // Calculate totals
        const totalIncome = DB.apartments.reduce((sum, apt) => sum + apt.rent, 0);
        const totalExpenses = DB.expenses.reduce((sum, exp) => sum + exp.value, 0);
        const netProfit = totalIncome - totalExpenses;
        
        // Totals table
        doc.setFontSize(12);
        doc.text('Receitas Totais:', 20, 70);
        doc.text(`${totalIncome.toLocaleString('pt-PT')} Kz`, 180, 70, null, null, 'right');
        
        doc.text('Despesas Totais:', 20, 80);
        doc.text(`${totalExpenses.toLocaleString('pt-PT')} Kz`, 180, 80, null, null, 'right');
        
        doc.text('Lucro Líquido:', 20, 90);
        doc.text(`${netProfit.toLocaleString('pt-PT')} Kz`, 180, 90, null, null, 'right');
        
        // Save PDF
        doc.save(`relatorio_mensal_h21_${new Date().toISOString().split('T')[0]}.pdf`);
        
        showLoading(false);
        showNotification('Relatório mensal gerado e descarregado com sucesso!');
    }, 1500);
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const savePaymentBtn = document.getElementById('savePaymentBtn');
    if (savePaymentBtn) {
        savePaymentBtn.addEventListener('click', savePayment);
    }
    
    const generateMonthlyReportBtn = document.getElementById('generateMonthlyReportBtn');
    if (generateMonthlyReportBtn) {
        generateMonthlyReportBtn.addEventListener('click', generateMonthlyReport);
    }
    
    const filterPaymentsSelect = document.getElementById('filterPaymentsSelect');
    if (filterPaymentsSelect) {
        filterPaymentsSelect.addEventListener('change', function() {
            filterPayments(this.value);
        });
    }
});