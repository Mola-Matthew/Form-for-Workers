// Initialize database
let members = JSON.parse(localStorage.getItem('molaTechMembers')) || [];
let currentMemberId = parseInt(localStorage.getItem('currentMemberId')) || 1;
let filteredMembers = [...members];
let profilePicData = null;

// Admin authentication
let isAdmin = false;
const ADMIN_USERNAME = 'Mola Tech';
const ADMIN_PASSWORD = 'MOLA@225567'; // Change this in production

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    isAdmin = localStorage.getItem('molaTechAdmin') === 'true';
    if (!isAdmin) {
        showLoginModal();
    } else {
        setupAdminUI();
    }
    
    // Set current date
    const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('regDate').value = today;
    
    // Load dashboard if there are members
    if (members.length > 0) {
        updateDashboard();
        updateExportCounts();
    }
});

// Login functions
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    if (!isAdmin) {
        alert('You must login to access the system');
        return;
    }
    document.getElementById('loginModal').style.display = 'none';
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('loginError');
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        isAdmin = true;
        localStorage.setItem('molaTechAdmin', 'true');
        errorMsg.style.display = 'none';
        document.getElementById('loginModal').style.display = 'none';
        setupAdminUI();
        showForm();
    } else {
        errorMsg.textContent = 'Invalid username or password';
        errorMsg.style.display = 'block';
    }
});

function setupAdminUI() {
    // Add logout button to navigation
    const navLinks = document.querySelector('.nav-links');
    const adminInfo = document.createElement('div');
    adminInfo.className = 'admin-info';
    adminInfo.innerHTML = `
        <i class="fas fa-user-shield"></i>
        <span>Admin</span>
        <button class="logout-btn" onclick="logout()">
            <i class="fas fa-sign-out-alt"></i> Logout
        </button>
    `;
    navLinks.appendChild(adminInfo);
}

function logout() {
    isAdmin = false;
    localStorage.removeItem('molaTechAdmin');
    location.reload();
}

// Navigation functions
function showForm() {
    if (!isAdmin) {
        showLoginModal();
        return;
    }
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('registrationSection').classList.add('active');
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll('.nav-links a')[0].classList.add('active');
}

function showDashboard() {
    if (!isAdmin) {
        showLoginModal();
        return;
    }
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('dashboardSection').classList.add('active');
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll('.nav-links a')[1].classList.add('active');
    updateDashboard();
}

function showExport() {
    if (!isAdmin) {
        showLoginModal();
        return;
    }
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('exportSection').classList.add('active');
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll('.nav-links a')[2].classList.add('active');
    updateDataPreview();
}

// Profile Picture Functions
function previewImage(event) {
    const input = event.target;
    const preview = document.getElementById('previewImage');
    const previewText = document.getElementById('previewText');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            previewText.style.display = 'none';
            profilePicData = e.target.result;
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

// Form submission
document.getElementById("molaForm").addEventListener("submit", async function(e) {
    e.preventDefault();
    
    const member = {
        id: currentMemberId++,
        fullName: document.getElementById("fullName").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        occupation: document.getElementById("occupation").value,
        interest: document.getElementById("interest").value,
        futureGoal: document.getElementById("futureGoal").value,
        joinReason: document.getElementById("joinReason").value,
        profilePic: profilePicData,
        registrationDate: document.getElementById("regDate").value,
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    members.push(member);
    localStorage.setItem('molaTechMembers', JSON.stringify(members));
    localStorage.setItem('currentMemberId', currentMemberId.toString());
    
    // Show success message
    const successMsg = document.getElementById("successMsg");
    successMsg.innerHTML = `
        <h3><i class="fas fa-check-circle"></i> Registration Successful!</h3>
        <p>Welcome ${member.fullName} to MOLA TECH 🚀</p>
        <p>Your Member ID: <strong>MOLA-${member.id.toString().padStart(4, '0')}</strong></p>
        <p>A confirmation email has been sent to ${member.email}</p>
    `;
    successMsg.style.display = 'block';
    
    // Clear form
    this.reset();
    document.getElementById("regDate").value = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Clear image preview
    profilePicData = null;
    document.getElementById('previewImage').style.display = 'none';
    document.getElementById('previewText').style.display = 'block';
    document.getElementById('profilePic').value = '';
    
    // Update dashboard and export counts
    updateDashboard();
    updateExportCounts();
    
    // Send confirmation email
    await sendConfirmationEmail(member);
    
    // Auto-hide message after 5 seconds
    setTimeout(() => {
        successMsg.style.display = 'none';
    }, 5000);
});

// Email function
async function sendConfirmationEmail(member) {
    try {
        const templateParams = {
            to_name: member.fullName,
            to_email: member.email,
            member_id: `MOLA-${member.id.toString().padStart(4, '0')}`,
            registration_date: member.registrationDate,
            from_name: "MOLA TECH"
        };

        const response = await emailjs.send(
            'service_pbcl28o',    // your EmailJS service ID
            'templates_v1z09q8',   // your EmailJS template ID
            templateParams
        );
        
        console.log('Email sent successfully:', response);
        return true;
    } catch (error) {
        console.error('Failed to send email:', error);
        // Fallback to simulated email
        console.log('=== EMAIL SIMULATION ===');
        console.log(`To: ${member.email}`);
        console.log(`Subject: Welcome to MOLA TECH`);
        console.log(`Message: Dear ${member.fullName}, welcome to MOLA TECH!`);
        return false;
    }
}

// Dashboard functions
function updateDashboard() {
    // Update statistics
    document.getElementById('totalMembers').textContent = members.length;
    
    const today = new Date().toDateString();
    const todayRegistrations = members.filter(m => {
        const memberDate = new Date(m.timestamp).toDateString();
        return memberDate === today;
    }).length;
    document.getElementById('todayRegistrations').textContent = todayRegistrations;
    
    // Unique interests
    const uniqueInterests = new Set(members.map(m => m.interest)).size;
    document.getElementById('uniqueInterests').textContent = uniqueInterests;
    
    // Growth rate
    const growthRate = calculateGrowthRate();
    document.getElementById('growthRate').textContent = `${growthRate}%`;
    
    // Update charts
    updateCharts();
    
    // Update table
    updateMembersTable();
}

function calculateGrowthRate() {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const recentRegistrations = members.filter(m => 
        new Date(m.timestamp) >= lastWeek
    ).length;
    
    const previousRegistrations = members.filter(m => 
        new Date(m.timestamp) >= twoWeeksAgo && new Date(m.timestamp) < lastWeek
    ).length;
    
    if (previousRegistrations === 0) return recentRegistrations > 0 ? 100 : 0;
    
    return Math.round(((recentRegistrations - previousRegistrations) / previousRegistrations) * 100);
}

// Chart functions
let interestChart, trendChart, monthlyChart;

function updateCharts() {
    // Destroy existing charts
    if (interestChart) interestChart.destroy();
    if (trendChart) trendChart.destroy();
    if (monthlyChart) monthlyChart.destroy();
    
    // Prepare data for interest chart
    const interests = {};
    members.forEach(m => {
        interests[m.interest] = (interests[m.interest] || 0) + 1;
    });
    
    const interestLabels = Object.keys(interests);
    const interestData = Object.values(interests);
    
    // Create pie chart for interests
    const interestCtx = document.getElementById('interestChart').getContext('2d');
    interestChart = new Chart(interestCtx, {
        type: 'pie',
        data: {
            labels: interestLabels,
            datasets: [{
                data: interestData,
                backgroundColor: [
                    '#2ecc71', '#3498db', '#9b59b6', '#f1c40f',
                    '#e74c3c', '#1abc9c', '#34495e', '#95a5a6'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#ecf0f1'
                    }
                }
            }
        }
    });
    
    // Prepare trend data (last 30 days)
    const trendData = [];
    const trendLabels = [];
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const registrations = members.filter(m => {
            const memberDate = new Date(m.timestamp);
            return memberDate.toDateString() === date.toDateString();
        }).length;
        
        trendLabels.push(dateString);
        trendData.push(registrations);
    }
    
    // Create trend chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: trendLabels,
            datasets: [{
                label: 'Daily Registrations',
                data: trendData,
                borderColor: '#2ecc71',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ecf0f1'
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#ecf0f1' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    ticks: { color: '#ecf0f1' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
    
    // Prepare monthly data
    const monthlyData = [];
    const monthlyLabels = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
        const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const registrations = members.filter(m => {
            const memberDate = new Date(m.timestamp);
            return memberDate >= startOfMonth && memberDate <= endOfMonth;
        }).length;
        
        monthlyLabels.push(monthName);
        monthlyData.push(registrations);
    }
    
    // Create monthly chart
    const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
    monthlyChart = new Chart(monthlyCtx, {
        type: 'bar',
        data: {
            labels: monthlyLabels,
            datasets: [{
                label: 'Monthly Registrations',
                data: monthlyData,
                backgroundColor: 'rgba(46, 204, 113, 0.7)',
                borderColor: '#2ecc71',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ecf0f1'
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#ecf0f1' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    ticks: { color: '#ecf0f1' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Table functions
function updateMembersTable() {
    const tableBody = document.getElementById('membersTableBody');
    tableBody.innerHTML = '';
    
    members.slice(-20).reverse().forEach(member => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>MOLA-${member.id.toString().padStart(4, '0')}</td>
            <td>${member.fullName}</td>
            <td>${member.email}</td>
            <td><span class="interest-tag">${member.interest}</span></td>
            <td>${new Date(member.timestamp).toLocaleDateString()}</td>
            <td>
                <button class="action-btn" onclick="viewMember(${member.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn delete" onclick="deleteMember(${member.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function sortMembers() {
    const sortBy = document.getElementById('sortBy').value;
    
    let sortedMembers = [...members];
    
    switch(sortBy) {
        case 'newest':
            sortedMembers.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            break;
        case 'oldest':
            sortedMembers.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            break;
        case 'name':
            sortedMembers.sort((a, b) => a.fullName.localeCompare(b.fullName));
            break;
        case 'interest':
            sortedMembers.sort((a, b) => a.interest.localeCompare(b.interest));
            break;
    }
    
    updateTableWithData(sortedMembers);
}

function updateTableWithData(data) {
    const tableBody = document.getElementById('membersTableBody');
    tableBody.innerHTML = '';
    
    data.slice(-20).reverse().forEach(member => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>MOLA-${member.id.toString().padStart(4, '0')}</td>
            <td>${member.fullName}</td>
            <td>${member.email}</td>
            <td><span class="interest-tag">${member.interest}</span></td>
            <td>${new Date(member.timestamp).toLocaleDateString()}</td>
            <td>
                <button class="action-btn" onclick="viewMember(${member.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn delete" onclick="deleteMember(${member.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function searchMembers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredMembers = members.filter(m => 
        m.fullName.toLowerCase().includes(searchTerm) ||
        m.email.toLowerCase().includes(searchTerm) ||
        m.interest.toLowerCase().includes(searchTerm)
    );
    
    updateTableWithData(filteredMembers);
}

// Member management
function viewMember(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    let profilePicHTML = '';
    if (member.profilePic) {
        profilePicHTML = `
        <div class="detail-item">
            <label>Profile Picture</label>
            <img src="${member.profilePic}" alt="Profile" style="max-width: 150px; border-radius: 50%; margin-top: 10px;">
        </div>
        `;
    }
    
    document.getElementById('memberDetails').innerHTML = `
        ${profilePicHTML}
        <div class="detail-item">
            <label>Member ID</label>
            <p>MOLA-${member.id.toString().padStart(4, '0')}</p>
        </div>
        <div class="detail-item">
            <label>Full Name</label>
            <p>${member.fullName}</p>
        </div>
        <div class="detail-item">
            <label>Email</label>
            <p>${member.email}</p>
        </div>
        <div class="detail-item">
            <label>Phone</label>
            <p>${member.phone}</p>
        </div>
        <div class="detail-item">
            <label>Occupation</label>
            <p>${member.occupation}</p>
        </div>
        <div class="detail-item">
            <label>Area of Interest</label>
            <p>${member.interest}</p>
        </div>
        <div class="detail-item">
            <label>Future Goal</label>
            <p>${member.futureGoal}</p>
        </div>
        <div class="detail-item">
            <label>Join Reason</label>
            <p>${member.joinReason}</p>
        </div>
        <div class="detail-item">
            <label>Registration Date</label>
            <p>${member.registrationDate}</p>
        </div>
    `;
    
    document.getElementById('memberModal').style.display = 'block';
}

function deleteMember(id) {
    if (confirm('Are you sure you want to delete this member?')) {
        members = members.filter(m => m.id !== id);
        localStorage.setItem('molaTechMembers', JSON.stringify(members));
        filteredMembers = filteredMembers.filter(m => m.id !== id);
        updateDashboard();
        updateDataPreview();
        updateExportCounts();
    }
}

function closeModal() {
    document.getElementById('memberModal').style.display = 'none';
}

// Export filter functions
function applyFilters() {
    filteredMembers = [...members];
    
    // Date filter
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;
    
    if (dateFrom) {
        filteredMembers = filteredMembers.filter(m => {
            const memberDate = new Date(m.timestamp);
            const fromDate = new Date(dateFrom);
            return memberDate >= fromDate;
        });
    }
    
    if (dateTo) {
        filteredMembers = filteredMembers.filter(m => {
            const memberDate = new Date(m.timestamp);
            const toDate = new Date(dateTo);
            toDate.setHours(23, 59, 59, 999);
            return memberDate <= toDate;
        });
    }
    
    // Interest filter
    const interestSelect = document.getElementById('filterInterest');
    const selectedInterests = Array.from(interestSelect.selectedOptions).map(opt => opt.value);
    if (selectedInterests.length > 0 && !selectedInterests.includes('')) {
        filteredMembers = filteredMembers.filter(m => selectedInterests.includes(m.interest));
    }
    
    // Occupation filter
    const occupationFilter = document.getElementById('filterOccupation').value.toLowerCase();
    if (occupationFilter) {
        filteredMembers = filteredMembers.filter(m => 
            m.occupation.toLowerCase().includes(occupationFilter)
        );
    }
    
    // Update preview and counts
    updateDataPreview();
    updateExportCounts();
}

function clearFilters() {
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    document.getElementById('filterInterest').selectedIndex = 0;
    document.getElementById('filterOccupation').value = '';
    
    filteredMembers = [...members];
    updateDataPreview();
    updateExportCounts();
}

function updateDataPreview() {
    const preview = document.getElementById('dataPreview');
    if (filteredMembers.length === 0) {
        preview.innerHTML = '<p>No registration data available.</p>';
        return;
    }
    
    let html = '<table style="width:100%; border-collapse:collapse; color:white;">';
    html += '<thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Interest</th><th>Date</th></tr></thead><tbody>';
    
    filteredMembers.slice(-5).reverse().forEach(member => {
        html += `<tr>
            <td>MOLA-${member.id.toString().padStart(4, '0')}</td>
            <td>${member.fullName}</td>
            <td>${member.email}</td>
            <td>${member.interest}</td>
            <td>${new Date(member.timestamp).toLocaleDateString()}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    preview.innerHTML = html;
}

function updateExportCounts() {
    document.getElementById('excelCount').textContent = `${filteredMembers.length} records`;
    document.getElementById('csvCount').textContent = `${filteredMembers.length} records`;
    document.getElementById('pdfCount').textContent = `${filteredMembers.length} records`;
    document.getElementById('printCount').textContent = `${filteredMembers.length} records`;
}

// Export functions
function exportToExcel() {
    if (filteredMembers.length === 0) {
        alert('No data to export!');
        return;
    }
    
    const data = filteredMembers.map(m => ({
        'Member ID': `MOLA-${m.id.toString().padStart(4, '0')}`,
        'Full Name': m.fullName,
        'Email': m.email,
        'Phone': m.phone,
        'Occupation': m.occupation,
        'Interest': m.interest,
        'Future Goal': m.futureGoal,
        'Join Reason': m.joinReason,
        'Registration Date': m.registrationDate
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "MOLA TECH Members");
    
    const fileName = `MOLA_TECH_Members_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

function exportToCSV() {
    if (filteredMembers.length === 0) {
        alert('No data to export!');
        return;
    }
    
    const headers = ['Member ID', 'Full Name', 'Email', 'Phone', 'Occupation', 'Interest', 'Future Goal', 'Join Reason', 'Registration Date'];
    const csvRows = [
        headers.join(','),
        ...filteredMembers.map(m => [
            `"MOLA-${m.id.toString().padStart(4, '0')}"`,
            `"${m.fullName}"`,
            `"${m.email}"`,
            `"${m.phone}"`,
            `"${m.occupation}"`,
            `"${m.interest}"`,
            `"${m.futureGoal.replace(/"/g, '""')}"`,
            `"${m.joinReason.replace(/"/g, '""')}"`,
            `"${m.registrationDate}"`
        ].join(','))
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `MOLA_TECH_Members_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
}

function exportToPDF() {
    if (filteredMembers.length === 0) {
        alert('No data to export!');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.setTextColor(46, 204, 113);
    doc.text('MOLA TECH Members Report', 14, 22);
    
    // Subtitle
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Records: ${filteredMembers.length}`, 14, 38);
    
    // Table data
    const tableData = filteredMembers.map(m => [
        `MOLA-${m.id.toString().padStart(4, '0')}`,
        m.fullName,
        m.email,
        m.phone,
        m.occupation,
        m.interest,
        m.registrationDate
    ]);
    
    // Create table
    doc.autoTable({
        head: [['ID', 'Name', 'Email', 'Phone', 'Occupation', 'Interest', 'Date']],
        body: tableData,
        startY: 45,
        theme: 'grid',
        headStyles: {
            fillColor: [46, 204, 113],
            textColor: 255
        },
        styles: {
            fontSize: 8
        }
    });
    
    // Save PDF
    doc.save(`MOLA_TECH_Members_${new Date().toISOString().split('T')[0]}.pdf`);
}

function printRegistrations() {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>MOLA TECH Members Report</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #2ecc71; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th { background: #2ecc71; color: white; padding: 10px; text-align: left; }
                td { padding: 10px; border: 1px solid #ddd; }
                tr:nth-child(even) { background: #f9f9f9; }
                .print-date { margin-bottom: 20px; color: #666; }
            </style>
        </head>
        <body>
            <h1>MOLA TECH Members Report</h1>
            <div class="print-date">Generated: ${new Date().toLocaleString()}</div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Interest</th>
                        <th>Registration Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredMembers.map(m => `
                        <tr>
                            <td>MOLA-${m.id.toString().padStart(4, '0')}</td>
                            <td>${m.fullName}</td>
                            <td>${m.email}</td>
                            <td>${m.phone}</td>
                            <td>${m.interest}</td>
                            <td>${m.registrationDate}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <script>
                window.onload = function() {
                    window.print();
                    window.onafterprint = function() {
                        window.close();
                    }
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const memberModal = document.getElementById('memberModal');
    const loginModal = document.getElementById('loginModal');
    
    if (event.target === memberModal) {
        memberModal.style.display = 'none';
    }
    if (event.target === loginModal) {
        loginModal.style.display = 'none';
    }
}

// Add interest tag CSS
const style = document.createElement('style');
style.textContent = `
    .interest-tag {
        background: rgba(46, 204, 113, 0.2);
        color: #2ecc71;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
    }
`;
document.head.appendChild(style);