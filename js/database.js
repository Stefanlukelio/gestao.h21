// Database initialization and management
const DB = {
    users: [],
    apartments: [],
    payments: [],
    expenses: [],
    workers: [],
    currentUser: null
};

// Initialize database with sample data
function initDatabase() {
    const savedData = localStorage.getItem('h21_condominio_db');
    
    if (savedData) {
        const parsedData = JSON.parse(savedData);
        Object.assign(DB, parsedData);
    } else {
        // Create default admin user
        DB.users = [
            {
                id: 1,
                username: 'admin',
                password: 'admin123',
                fullName: 'Administrador do Sistema',
                email: 'admin@h21.com',
                role: 'administrador',
                apartment: null,
                active: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                username: 'gestor',
                password: 'gestor123',
                fullName: 'Gestor do Condomínio',
                email: 'gestor@h21.com',
                role: 'gestor',
                apartment: null,
                active: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                username: 'morador101',
                password: 'morador123',
                fullName: 'Maria Santos',
                email: 'maria@h21.com',
                role: 'morador',
                apartment: '101',
                active: true,
                createdAt: new Date().toISOString()
            }
        ];
        
        // Sample apartments
        DB.apartments = [
            { id: 1, number: '101', floor: '1º', owner: 'João Silva', tenant: 'Maria Santos', rent: 25000, status: 'activo' },
            { id: 2, number: '102', floor: '1º', owner: 'Pedro Almeida', tenant: 'Carlos Souza', rent: 25000, status: 'activo' },
            { id: 3, number: '201', floor: '2º', owner: 'Ana Costa', tenant: 'Lucia Ferreira', rent: 27500, status: 'activo' },
            { id: 4, number: '301', floor: '3º', owner: 'Ricardo Mendes', tenant: 'Vago', rent: 30000, status: 'inactivo' }
        ];
        
        // Sample payments
        DB.payments = [
            { id: 1, apartment: '101', resident: 'Maria Santos', month: 'Jan/2026', value: 25000, date: '15/01/2026', status: 'pago' },
            { id: 2, apartment: '102', resident: 'Carlos Souza', month: 'Jan/2026', value: 25000, date: '18/01/2026', status: 'pago' },
            { id: 3, apartment: '201', resident: 'Lucia Ferreira', month: 'Jan/2026', value: 27500, date: '-', status: 'pendente' },
            { id: 4, apartment: '301', resident: '-', month: 'Jan/2026', value: 30000, date: '-', status: 'atrasado' }
        ];
        
        // Sample expenses
        DB.expenses = [
            { id: 1, date: '05/01/2026', description: 'Água e Esgoto', category: 'Utilidades', supplier: 'Empresa de Águas de Luanda', value: 60000, status: 'pago' },
            { id: 2, date: '10/01/2026', description: 'Energia Eléctrica', category: 'Utilidades', supplier: 'ENE', value: 140000, status: 'pago' },
            { id: 3, date: '15/01/2026', description: 'Limpeza', category: 'Serviços', supplier: 'Empresa LimpaTudo', value: 75000, status: 'pago' },
            { id: 4, date: '20/01/2026', description: 'Manutenção Elevador', category: 'Manutenção', supplier: 'Tech Elevadores', value: 125000, status: 'pendente' }
        ];
        
        // Sample workers
        DB.workers = [
            { id: 1, name: 'Síndico João', position: 'Síndico', baseSalary: 100000, extraHours: 10000, total: 110000, status: 'pago' },
            { id: 2, name: 'Porteiro Carlos', position: 'Porteiro', baseSalary: 90000, extraHours: 7500, total: 97500, status: 'pago' },
            { id: 3, name: 'Zelador Pedro', position: 'Zelador', baseSalary: 80000, extraHours: 5000, total: 85000, status: 'pendente' },
            { id: 4, name: 'Ascensorista Maria', position: 'Ascensorista', baseSalary: 75000, extraHours: 0, total: 75000, status: 'pendente' }
        ];
        
        saveDatabase();
    }
    
    // Populate apartment dropdowns
    populateApartmentDropdowns();
}

// Save database to localStorage
function saveDatabase() {
    localStorage.setItem('h21_condominio_db', JSON.stringify(DB));
}

// Populate apartment dropdowns
function populateApartmentDropdowns() {
    const selects = document.querySelectorAll('select[id*="paymentApt"]');
    selects.forEach(select => {
        select.innerHTML = '<option value="">Seleccione...</option>';
        DB.apartments.forEach(apt => {
            const option = document.createElement('option');
            option.value = apt.number;
            option.textContent = apt.number;
            select.appendChild(option);
        });
    });
}