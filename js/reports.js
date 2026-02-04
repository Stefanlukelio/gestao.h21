// Reports management functions

// Generate report
function generateReport() {
    const month = document.getElementById('reportMonth').value;
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const monthName = monthNames[parseInt(month) - 1];
    
    const reportContent = document.getElementById('reportContent');
    if (reportContent) {
        const h4 = reportContent.querySelector('h4');
        if (h4) {
            h4.textContent = `Resumo Financeiro - ${monthName}/2026`;
        }
    }
    
    showNotification(`Relatório para ${monthName}/2026 gerado com sucesso!`);
}

// Print report
function printReport() {
    const reportContent = document.getElementById('reportContent');
    if (!reportContent) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Relatório - Condomínio H21</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    h2, h4, h5 { color: #2c3e50; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                    th { background-color: #2c3e50; color: white; }
                </style>
            </head>
            <body>
                <h2>Relatório de Contas - Condomínio H21</h2>
                ${reportContent.innerHTML}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', function() {
    const generateReportBtn = document.getElementById('generateReportBtn');
    if (generateReportBtn) {
        generateReportBtn.addEventListener('click', generateReport);
    }
    
    const printReportBtn = document.getElementById('printReportBtn');
    if (printReportBtn) {
        printReportBtn.addEventListener('click', printReport);
    }
});