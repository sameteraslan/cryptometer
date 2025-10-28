// Chart.js Configuration
Chart.defaults.color = '#9ca3af';
Chart.defaults.borderColor = '#1a1f2e';

// Volume & Volatility Chart
const volumeCtx = document.getElementById('volumeChart');
if (volumeCtx) {
    const volumeChart = new Chart(volumeCtx, {
        type: 'line',
        data: {
            labels: generateTimeLabels(50),
            datasets: [
                {
                    label: 'SOL-USDT (Binance)',
                    data: generateRandomData(50, 95, 105),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 2,
                    pointHoverRadius: 4
                },
                {
                    label: 'Volume',
                    data: generateRandomData(50, 90, 100),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 2,
                    pointHoverRadius: 4
                },
                {
                    label: 'Price',
                    data: generateRandomData(50, 85, 95),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 2,
                    pointHoverRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        color: '#9ca3af'
                    }
                },
                tooltip: {
                    backgroundColor: '#1a1f2e',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#9ca3af',
                    displayColors: true
                }
            },
            scales: {
                x: {
                    grid: {
                        color: '#1a1f2e',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6b7280',
                        maxTicksLimit: 10
                    }
                },
                y: {
                    grid: {
                        color: '#1a1f2e',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6b7280',
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });

    // Add volume bars at the bottom
    const volumeBarsCanvas = document.createElement('canvas');
    volumeBarsCanvas.id = 'volumeBars';
    volumeCtx.parentElement.appendChild(volumeBarsCanvas);

    // Volume bars overlay
    const volumeBars = new Chart(volumeBarsCanvas, {
        type: 'bar',
        data: {
            labels: generateTimeLabels(50),
            datasets: [{
                label: 'Volume',
                data: generateRandomData(50, 10, 50),
                backgroundColor: function(context) {
                    const index = context.dataIndex;
                    return index % 2 === 0 ? 'rgba(59, 130, 246, 0.6)' : 'rgba(16, 185, 129, 0.6)';
                },
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    display: false,
                    beginAtZero: true
                }
            }
        }
    });
}

// Net Volume Chart
const netVolumeCtx = document.getElementById('netVolumeChart');
if (netVolumeCtx) {
    const netVolumeChart = new Chart(netVolumeCtx, {
        type: 'bar',
        data: {
            labels: generateTimeLabels(60),
            datasets: [{
                label: 'SOL-USDT (Binance)',
                data: generateNetVolumeData(60),
                backgroundColor: function(context) {
                    const value = context.parsed.y;
                    return value >= 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)';
                },
                borderWidth: 0,
                barPercentage: 0.9
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        color: '#9ca3af'
                    }
                },
                tooltip: {
                    backgroundColor: '#1a1f2e',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#9ca3af',
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += context.parsed.y.toFixed(2) + 'M';
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: '#1a1f2e',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6b7280',
                        maxTicksLimit: 12
                    }
                },
                y: {
                    grid: {
                        color: '#1a1f2e',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6b7280',
                        callback: function(value) {
                            return value + 'M';
                        }
                    }
                }
            }
        }
    });
}

// Helper Functions
function generateTimeLabels(count) {
    const labels = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
        const time = new Date(now - i * 60000); // 1 minute intervals
        labels.push(time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    }
    return labels;
}

function generateRandomData(count, min, max) {
    const data = [];
    let prev = (min + max) / 2;
    for (let i = 0; i < count; i++) {
        const change = (Math.random() - 0.5) * 5;
        prev = Math.max(min, Math.min(max, prev + change));
        data.push(prev.toFixed(2));
    }
    return data;
}

function generateNetVolumeData(count) {
    const data = [];
    for (let i = 0; i < count; i++) {
        const value = (Math.random() - 0.5) * 40;
        data.push(value.toFixed(2));
    }
    return data;
}

// Dynamic Table Updates (simulating live data)
function updateTables() {
    const tables = document.querySelectorAll('.activity-table table tbody');
    tables.forEach(tbody => {
        const rows = tbody.querySelectorAll('tr');
        if (rows.length > 0) {
            // Update time stamps
            rows.forEach(row => {
                const timeCell = row.querySelector('td:last-child');
                if (timeCell) {
                    const currentText = timeCell.textContent;
                    const match = currentText.match(/-(\d+) sec ago/);
                    if (match) {
                        const seconds = parseInt(match[1]) + 1;
                        timeCell.textContent = `-${seconds} sec ago`;
                    }
                }
            });
        }
    });
}

// Update timestamps every second
setInterval(updateTables, 1000);

// Add interactivity to trade rows
document.querySelectorAll('.trade-row').forEach(row => {
    row.addEventListener('mouseenter', function() {
        this.style.transform = 'translateX(5px)';
        this.style.transition = 'transform 0.2s';
    });

    row.addEventListener('mouseleave', function() {
        this.style.transform = 'translateX(0)';
    });
});

// Nav menu active state
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
    });
});

// Time selector change handlers
document.querySelectorAll('.time-selector').forEach(selector => {
    selector.addEventListener('change', function() {
        console.log('Time range changed to:', this.value);
        // Here you would typically reload chart data
    });
});

// Search functionality
const searchBar = document.querySelector('.search-bar');
if (searchBar) {
    searchBar.addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Search...';
        input.style.background = 'transparent';
        input.style.border = 'none';
        input.style.outline = 'none';
        input.style.color = '#e0e0e0';
        input.style.width = '100%';

        if (!this.querySelector('input')) {
            this.appendChild(input);
            input.focus();
        }
    });
}

// Dark mode toggle (placeholder)
const moonIcon = document.querySelector('.fa-moon');
if (moonIcon) {
    moonIcon.addEventListener('click', function() {
        console.log('Dark mode toggle clicked');
        // Dark mode functionality would go here
    });
}

// Notification bell
const bellIcon = document.querySelector('.fa-bell');
if (bellIcon) {
    bellIcon.addEventListener('click', function() {
        alert('No new notifications');
    });
}

// Add smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Price updates are handled by trading.js with real API data

// Add loading animation on analyze button
const analyzeBtn = document.querySelector('.analyze-btn');
if (analyzeBtn) {
    analyzeBtn.addEventListener('click', function() {
        const originalText = this.textContent;
        this.textContent = 'ANALYZING...';
        this.disabled = true;

        setTimeout(() => {
            this.textContent = originalText;
            this.disabled = false;
            alert('Analysis complete! Check the charts below for insights.');
        }, 2000);
    });
}

// Console welcome message
console.log('%c🚀 CRYPTOMETER Analytics Dashboard', 'color: #10b981; font-size: 20px; font-weight: bold;');
console.log('%cReal-time crypto market analysis at your fingertips', 'color: #6b7280; font-size: 14px;');