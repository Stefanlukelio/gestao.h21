// Utility functions

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Show loading
function showLoading(show = true) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
}

// Open modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
});

// Close modal with data attribute
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('[data-modal-close]').forEach(element => {
        element.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal-close');
            closeModal(modalId);
        });
    });
    
    document.querySelectorAll('[data-modal]').forEach(element => {
        element.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            openModal(modalId);
        });
    });
});

// Generate receipt
function generateReceipt() {
    const today = new Date();
    const receiptDay = String(today.getDate()).padStart(2, '0');
    const receiptMonth = String(today.getMonth() + 1).padStart(2, '0');
    const receiptYear = today.getFullYear();
    
    document.getElementById('receiptDate').textContent = `${receiptDay}/${receiptMonth}/${receiptYear}`;
    document.getElementById('receiptApt').textContent = '101';
    document.getElementById('receiptRef').textContent = 'Janeiro/2026';
    document.getElementById('receiptValue').textContent = '25.000 Kz';
    document.getElementById('receiptTotal').textContent = '25.000 Kz';
    
    openModal('receiptModal');
}

// Print receipt
function printReceipt() {
    const receiptContent = document.getElementById('receiptContent');
    if (!receiptContent) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Recibo - Condomínio H21</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .receipt { max-width: 600px; margin: 0 auto; }
                </style>
            </head>
            <body>
                ${receiptContent.innerHTML}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Download receipt as PDF
function downloadReceipt() {
    showLoading(true);
    
    setTimeout(() => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Add receipt content
        doc.setFontSize(20);
        doc.text('CONDOMÍNIO H21', 105, 20, null, null, 'center');
        
        doc.setFontSize(12);
        doc.text('Rua das Flores, 123 - Maianga', 105, 30, null, null, 'center');
        doc.text('Luanda, Angola', 105, 35, null, null, 'center');
        
        doc.setFontSize(14);
        doc.text(`Recibo Nº: 2026-001`, 20, 50);
        doc.text(`Data: ${document.getElementById('receiptDate').textContent}`, 180, 50, null, null, 'right');
        
        doc.text(`Apartamento: ${document.getElementById('receiptApt').textContent}`, 20, 60);
        doc.text(`Referência: ${document.getElementById('receiptRef').textContent}`, 180, 60, null, null, 'right');
        
        doc.setFontSize(16);
        doc.text('Valor Recebido:', 20, 80);
        doc.setFontSize(24);
        doc.text(document.getElementById('receiptValue').textContent, 20, 95);
        
        doc.setFontSize(18);
        doc.text(`Total: ${document.getElementById('receiptTotal').textContent}`, 180, 120, null, null, 'right');
        
        doc.setFontSize(14);
        doc.text('Síndico', 105, 150, null, null, 'center');
        doc.text('João Silva', 105, 157, null, null, 'center');
        
        doc.save(`recibo_h21_${new Date().toISOString().split('T')[0]}.pdf`);
        
        showLoading(false);
        showNotification('Recibo gerado e descarregado com sucesso!');
    }, 1000);
}

// Set up receipt button
document.addEventListener('DOMContentLoaded', function() {
    const receiptBtn = document.getElementById('receiptBtn');
    if (receiptBtn) {
        receiptBtn.addEventListener('click', generateReceipt);
    }
    
    const printReceiptBtn = document.getElementById('printReceiptBtn');
    if (printReceiptBtn) {
        printReceiptBtn.addEventListener('click', printReceipt);
    }
    
    const downloadReceiptBtn = document.getElementById('downloadReceiptBtn');
    if (downloadReceiptBtn) {
        downloadReceiptBtn.addEventListener('click', downloadReceipt);
    }
});