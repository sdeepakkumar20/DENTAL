// js/admin.js

// Admin Login Logic
const adminLoginForm = document.getElementById('admin-login-form');
if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('admin-id').value;
        const pass = document.getElementById('admin-password').value;

        if (id === 'ADMIN123' && pass === 'PASS123') {
            sessionStorage.setItem('adminLoggedIn', 'true');
            window.location.href = 'admin-dashboard.html';
        } else {
            alert('Invalid credentials!');
        }
    });
}

function logoutAdmin() {
    sessionStorage.removeItem('adminLoggedIn');
    window.location.href = 'admin-login.html';
}

// Admin Dashboard Logic
let allAppointments = [];

async function loadAdminData() {
    const tableBody = document.getElementById('admin-table-body');
    if (!tableBody) return;

    try {
        const querySnapshot = await db.collection('appointments').orderBy('createdAt', 'desc').get();
        allAppointments = [];
        querySnapshot.forEach((doc) => {
            allAppointments.push(doc.data());
        });

        updateStats();
        renderTable(allAppointments);
        renderChart();
    } catch (error) {
        console.error("Error loading admin data: ", error);
        alert('Error loading data. Check console.');
    }
}

function updateStats() {
    // Total Count
    document.getElementById('total-count').innerText = allAppointments.length;

    // Today's Count
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCount = allAppointments.filter(app => app.date === todayStr).length;
    document.getElementById('today-count').innerText = todayCount;

    // This Week Count (Simple approximation: last 7 days created)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weekCount = allAppointments.filter(app => {
        // Handle Firestore timestamp
        const created = app.createdAt ? app.createdAt.toDate() : new Date();
        return created >= oneWeekAgo;
    }).length;
    document.getElementById('week-count').innerText = weekCount;
}

function renderTable(data) {
    const tableBody = document.getElementById('admin-table-body');
    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No records found</td></tr>';
        return;
    }

    data.forEach(app => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${app.date} <br><small>${app.time}</small></td>
            <td>${app.name}</td>
            <td><span class="badge bg-info text-dark">${app.service}</span></td>
            <td>${app.phone}</td>
            <td>${app.issue || '-'}</td>
            <td>${app.status || 'Confirmed'}</td>
        `;
        tableBody.appendChild(row);
    });
}

function applyFilters() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const serviceFilter = document.getElementById('filter-service').value;
    const dateFilter = document.getElementById('filter-date').value;

    const filteredData = allAppointments.filter(app => {
        const matchesSearch = app.name.toLowerCase().includes(searchTerm) ||
            app.phone.includes(searchTerm) ||
            (app.issue && app.issue.toLowerCase().includes(searchTerm));
        const matchesService = serviceFilter ? app.service === serviceFilter : true;
        const matchesDate = dateFilter ? app.date === dateFilter : true;

        return matchesSearch && matchesService && matchesDate;
    });

    renderTable(filteredData);
}

// Chart Render
let chartInstance = null;

function renderChart() {
    const ctx = document.getElementById('appointmentsChart').getContext('2d');

    // Count per service
    const serviceCounts = {};
    allAppointments.forEach(app => {
        serviceCounts[app.service] = (serviceCounts[app.service] || 0) + 1;
    });

    const labels = Object.keys(serviceCounts);
    const data = Object.values(serviceCounts);

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Appointments by Service',
                data: data,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                    'rgba(255, 159, 64, 0.2)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function downloadCSV() {
    if (allAppointments.length === 0) {
        alert("No data to download");
        return;
    }

    const headers = ["Name", "Phone", "Service", "Date", "Time", "Issue", "Status"];
    const rows = allAppointments.map(app => [
        app.name,
        app.phone,
        app.service,
        app.date,
        app.time,
        `"${(app.issue || '').replace(/"/g, '""')}"`, // Escape quotes
        app.status
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
        + headers.join(",") + "\n"
        + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "appointments_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
