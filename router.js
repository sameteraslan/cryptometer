// Page Router and Main Application Controller

class CryptoApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.selectedCrypto = null;
        this.alertsManager = new AlertsManager();
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupSearch();
        this.renderDashboard();
        this.startAutoUpdate();
        this.setupFAQ();
    }

    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                this.navigateTo(page);
            });
        });
    }

    navigateTo(page) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        // Hide all pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });

        // Show selected page
        document.getElementById(`${page}-page`).classList.add('active');

        this.currentPage = page;

        // Load page-specific content
        switch(page) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'live-trades':
                this.renderLiveTrades();
                break;
            case 'historical':
                this.renderHistorical();
                break;
            case 'alerts':
                this.renderAlerts();
                break;
            case 'support':
                this.renderSupport();
                break;
            case 'api':
                this.renderAPI();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    setupSearch() {
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();

            if (query.length < 2) {
                searchResults.style.display = 'none';
                return;
            }

            const results = window.cryptoData.searchCryptos(query);
            this.renderSearchResults(results);
        });

        // Close search results when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                searchResults.style.display = 'none';
            }
        });
    }

    renderSearchResults(results) {
        const searchResults = document.getElementById('searchResults');

        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-item">No results found</div>';
            searchResults.style.display = 'block';
            return;
        }

        searchResults.innerHTML = results.slice(0, 10).map(crypto => `
            <div class="search-item" data-symbol="${crypto.symbol}">
                <span class="crypto-icon">${crypto.icon}</span>
                <div class="search-info">
                    <div class="search-name">${crypto.name}</div>
                    <div class="search-symbol">${crypto.symbol}</div>
                </div>
                <div class="search-price ${crypto.change24h >= 0 ? 'positive' : 'negative'}">
                    $${crypto.price.toFixed(2)}
                </div>
            </div>
        `).join('');

        searchResults.style.display = 'block';

        // Add click handlers
        searchResults.querySelectorAll('.search-item').forEach(item => {
            item.addEventListener('click', () => {
                const symbol = item.dataset.symbol;
                this.openTradingModal(symbol);
                searchResults.style.display = 'none';
                document.getElementById('searchInput').value = '';
            });
        });
    }

    renderDashboard() {
        // Update market stats
        const stats = window.cryptoData.getMarketStats();
        document.getElementById('totalMarketCap').textContent = this.formatCurrency(stats.totalMarketCap);
        document.getElementById('totalVolume').textContent = this.formatCurrency(stats.totalVolume);
        document.getElementById('btcDominance').textContent = stats.btcDominance.toFixed(2) + '%';
        document.getElementById('totalCoins').textContent = stats.totalCoins;

        // Render crypto table
        this.renderCryptoTable();

        // Setup filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.renderCryptoTable(e.target.dataset.filter);
            });
        });
    }

    renderCryptoTable(filter = 'all') {
        let cryptos;

        switch(filter) {
            case 'gainers':
                cryptos = window.cryptoData.getTopGainers();
                break;
            case 'losers':
                cryptos = window.cryptoData.getTopLosers();
                break;
            default:
                cryptos = window.cryptoData.getAllCryptos();
        }

        const tbody = document.getElementById('cryptoTableBody');
        tbody.innerHTML = cryptos.map((crypto, index) => `
            <tr class="crypto-row" data-symbol="${crypto.symbol}">
                <td>${index + 1}</td>
                <td>
                    <div class="crypto-name-cell">
                        <span class="crypto-icon">${crypto.icon}</span>
                        <div>
                            <div class="crypto-name">${crypto.name}</div>
                            <div class="crypto-symbol">${crypto.symbol}</div>
                        </div>
                    </div>
                </td>
                <td class="crypto-price">$${crypto.price.toFixed(crypto.price < 1 ? 4 : 2)}</td>
                <td class="${crypto.change24h >= 0 ? 'positive' : 'negative'}">
                    ${crypto.change24h >= 0 ? '+' : ''}${crypto.change24h.toFixed(2)}%
                </td>
                <td>${this.formatCurrency(crypto.volume24h)}</td>
                <td>${this.formatCurrency(crypto.marketCap)}</td>
                <td>
                    <button class="trade-btn-sm" data-symbol="${crypto.symbol}">Trade</button>
                </td>
            </tr>
        `).join('');

        // Add click handlers
        tbody.querySelectorAll('.trade-btn-sm').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openTradingModal(btn.dataset.symbol);
            });
        });

        tbody.querySelectorAll('.crypto-row').forEach(row => {
            row.addEventListener('click', () => {
                this.openTradingModal(row.dataset.symbol);
            });
        });
    }

    renderLiveTrades() {
        const container = document.getElementById('liveTradesContainer');

        const updateTrades = () => {
            const trades = window.cryptoData.getTrades(50);

            container.innerHTML = trades.map(trade => {
                const timeAgo = this.getTimeAgo(trade.timestamp);
                return `
                    <div class="live-trade-item ${trade.type}">
                        <div class="trade-badge ${trade.type}">${trade.type.toUpperCase()}</div>
                        <div class="trade-crypto">
                            <span class="trade-name">${trade.name}</span>
                            <span class="trade-symbol">${trade.symbol}</span>
                        </div>
                        <div class="trade-details">
                            <div>Amount: <strong>${trade.amount.toFixed(4)}</strong></div>
                            <div>Price: <strong>$${trade.price.toFixed(trade.price < 1 ? 4 : 2)}</strong></div>
                            <div>Total: <strong>$${trade.total.toFixed(2)}</strong></div>
                        </div>
                        <div class="trade-exchange">${trade.exchange}</div>
                        <div class="trade-time">${timeAgo}</div>
                    </div>
                `;
            }).join('');
        };

        updateTrades();
        this.liveTradesInterval = setInterval(updateTrades, 1000);
    }

    renderHistorical() {
        const cryptoSelect = document.getElementById('historicalCryptoSelect');
        const timeRangeSelect = document.getElementById('historicalTimeRange');
        const intervalSelect = document.getElementById('historicalInterval');
        const refreshBtn = document.getElementById('refreshHistoricalBtn');
        const cryptos = window.cryptoData.getAllCryptos();

        // Populate cryptocurrency dropdown
        cryptoSelect.innerHTML = cryptos.map(crypto =>
            `<option value="${crypto.symbol}">${crypto.name} (${crypto.symbol})</option>`
        ).join('');

        // Initialize intervals based on default time range
        this.updateIntervalOptions('1y');

        // Initialize indicators
        this.selectedIndicators = [];
        this.chartRenderer = new ChartWithIndicators(this);
        this.renderIndicatorsList();

        // Event listeners
        cryptoSelect.addEventListener('change', () => {
            this.renderHistoricalChart();
        });

        timeRangeSelect.addEventListener('change', () => {
            this.updateIntervalOptions(timeRangeSelect.value);
            this.renderHistoricalChart();
        });

        intervalSelect.addEventListener('change', () => {
            this.renderHistoricalChart();
        });

        refreshBtn.addEventListener('click', () => {
            this.renderHistoricalChart();
            this.showRefreshAnimation(refreshBtn);
        });

        // Category filter buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.renderIndicatorsList(e.target.dataset.category);
            });
        });

        // Initial render
        this.renderHistoricalChart();
    }

    renderIndicatorsList(category = 'all') {
        const container = document.getElementById('indicatorsList');
        const indicators = window.technicalIndicators.indicators;

        const filtered = category === 'all'
            ? indicators
            : indicators.filter(ind => ind.category === category);

        container.innerHTML = filtered.map(indicator => `
            <div class="indicator-item">
                <label class="indicator-checkbox">
                    <input type="checkbox"
                           data-indicator="${indicator.id}"
                           ${this.selectedIndicators.includes(indicator.id) ? 'checked' : ''}>
                    <span class="indicator-name">${indicator.name}</span>
                    <span class="indicator-category ${indicator.category}">${indicator.category}</span>
                </label>
            </div>
        `).join('');

        // Add event listeners
        container.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const indicatorId = e.target.dataset.indicator;
                if (e.target.checked) {
                    this.selectedIndicators.push(indicatorId);
                } else {
                    this.selectedIndicators = this.selectedIndicators.filter(id => id !== indicatorId);
                }
                this.renderHistoricalChart();
                this.updateSignals();
            });
        });
    }

    async updateSignals() {
        const signalsContainer = document.getElementById('signalsList');

        if (this.selectedIndicators.length === 0) {
            signalsContainer.innerHTML = '<p class="no-signals">Select indicators to generate trading signals</p>';
            return;
        }

        const symbol = document.getElementById('historicalCryptoSelect').value;
        const timeRange = document.getElementById('historicalTimeRange').value;
        const interval = document.getElementById('historicalInterval').value;
        const data = await window.cryptoData.generateHistoricalData(symbol, timeRange, interval);

        const signals = window.technicalIndicators.generateSignals(data, this.selectedIndicators);

        if (signals.length === 0) {
            signalsContainer.innerHTML = '<p class="no-signals">No strong signals detected</p>';
            return;
        }

        signalsContainer.innerHTML = signals.map(signal => `
            <div class="signal-item ${signal.type.toLowerCase()}">
                <div class="signal-type ${signal.type.toLowerCase()}">${signal.type}</div>
                <div class="signal-details">
                    <strong>${signal.indicator}</strong>
                    <span>${signal.reason}</span>
                    ${signal.value ? `<span class="signal-value">${signal.value}</span>` : ''}
                </div>
            </div>
        `).join('');
    }

    updateIntervalOptions(timeRange) {
        const intervalSelect = document.getElementById('historicalInterval');
        const intervals = window.cryptoData.getAvailableIntervals(timeRange);

        intervalSelect.innerHTML = intervals.map(interval =>
            `<option value="${interval.value}">${interval.label}</option>`
        ).join('');
    }

    showRefreshAnimation(button) {
        const icon = button.querySelector('i');
        icon.style.animation = 'spin 0.5s linear';
        setTimeout(() => {
            icon.style.animation = '';
        }, 500);
    }

    async renderHistoricalChart() {
        const symbol = document.getElementById('historicalCryptoSelect').value;
        const timeRange = document.getElementById('historicalTimeRange').value;
        const interval = document.getElementById('historicalInterval').value;

        // Show loading indicator
        const chartCanvas = document.getElementById('historicalChart');
        if (chartCanvas) {
            const ctx = chartCanvas.getContext('2d');
            ctx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
            ctx.fillStyle = '#6b7280';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Loading data...', chartCanvas.width / 2, chartCanvas.height / 2);
        }

        const data = await window.cryptoData.generateHistoricalData(symbol, timeRange, interval);
        const crypto = window.cryptoData.getCrypto(symbol);

        if (!data || data.length === 0) {
            console.error('No data generated');
            return;
        }

        // Determine sampling based on data size
        let sampledData = data;
        const maxPoints = 200;
        if (data.length > maxPoints) {
            const step = Math.ceil(data.length / maxPoints);
            sampledData = data.filter((_, index) => index % step === 0);
        }

        // Use the new chart renderer with indicators
        this.chartRenderer.render(data, sampledData, crypto, this.selectedIndicators || []);

        // Update stats with data
        const avgPrice = data.reduce((sum, d) => sum + d.price, 0) / data.length;
        const high = Math.max(...data.map(d => d.high));
        const low = Math.min(...data.map(d => d.low));
        const startPrice = data[0].price;
        const endPrice = data[data.length - 1].price;
        const priceChange = endPrice - startPrice;
        const priceChangePercent = (priceChange / startPrice) * 100;

        // Calculate total volume
        const totalVolume = data.reduce((sum, d) => sum + d.volume, 0);

        // Get time range label
        const timeRangeLabels = {
            '24h': '24 Hour',
            '7d': '7 Day',
            '30d': '30 Day',
            '3m': '3 Month',
            '6m': '6 Month',
            '1y': '1 Year',
            '2y': '2 Year',
            'all': 'All Time'
        };
        const rangeLabel = timeRangeLabels[timeRange] || 'Period';

        // Update info text
        const intervalLabels = {
            '1m': '1-minute', '5m': '5-minute', '15m': '15-minute', '30m': '30-minute',
            '1h': '1-hour', '4h': '4-hour', '1d': 'daily', '1w': 'weekly', '1M': 'monthly'
        };
        const intervalLabel = intervalLabels[interval] || interval;

        document.getElementById('historicalInfoText').textContent =
            `Showing ${rangeLabel.toLowerCase()} data with ${intervalLabel} intervals (${data.length} data points)`;

        document.getElementById('historicalStats').innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-label">${rangeLabel} Average</span>
                    <span class="stat-value">$${avgPrice.toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">${rangeLabel} High</span>
                    <span class="stat-value positive">$${high.toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">${rangeLabel} Low</span>
                    <span class="stat-value negative">$${low.toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">${rangeLabel} Change</span>
                    <span class="stat-value ${priceChange >= 0 ? 'positive' : 'negative'}">
                        ${priceChange >= 0 ? '+' : ''}${priceChangePercent.toFixed(2)}%
                    </span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Price Range</span>
                    <span class="stat-value">$${(high - low).toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Total Volume</span>
                    <span class="stat-value">${this.formatCurrency(totalVolume)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Start Price</span>
                    <span class="stat-value">$${startPrice.toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">End Price</span>
                    <span class="stat-value">$${endPrice.toFixed(crypto.basePrice < 1 ? 4 : 2)}</span>
                </div>
            </div>
        `;
    }

    renderAlerts() {
        const cryptoSelect = document.getElementById('alertCrypto');
        const cryptos = window.cryptoData.getAllCryptos();

        cryptoSelect.innerHTML = '<option value="">Select Cryptocurrency</option>' +
            cryptos.map(crypto =>
                `<option value="${crypto.symbol}">${crypto.name} (${crypto.symbol})</option>`
            ).join('');

        document.getElementById('createAlertBtn').addEventListener('click', () => {
            this.createAlert();
        });

        this.alertsManager.renderAlerts();
    }

    createAlert() {
        const symbol = document.getElementById('alertCrypto').value;
        const condition = document.getElementById('alertCondition').value;
        const price = parseFloat(document.getElementById('alertPrice').value);

        if (!symbol || !price || price <= 0) {
            alert('Please fill all fields correctly');
            return;
        }

        this.alertsManager.addAlert(symbol, condition, price);

        // Clear form
        document.getElementById('alertCrypto').value = '';
        document.getElementById('alertPrice').value = '';
    }

    renderSupport() {
        // Support page is mostly static HTML
    }

    renderAPI() {
        // API page is mostly static HTML
    }

    renderSettings() {
        // Add data source toggle functionality
        const dataSourceToggle = document.getElementById('dataSourceToggle');

        if (dataSourceToggle) {
            // Set initial state
            dataSourceToggle.checked = window.cryptoData.useRealData;

            // Add event listener
            dataSourceToggle.addEventListener('change', (e) => {
                window.cryptoData.setDataSource(e.target.checked);

                // Show notification
                const notification = document.createElement('div');
                notification.className = 'settings-notification';
                notification.textContent = e.target.checked
                    ? '✅ Switched to Real API Data (Binance/CoinGecko)'
                    : '✅ Switched to Simulated Data';
                notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #10b981;
                    color: white;
                    padding: 15px 20px;
                    border-radius: 8px;
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                `;
                document.body.appendChild(notification);

                setTimeout(() => {
                    notification.remove();
                }, 3000);
            });
        }
    }

    openTradingModal(symbol) {
        this.selectedCrypto = window.cryptoData.getCrypto(symbol);
        window.tradingSystem.openTradeModal(this.selectedCrypto);
    }

    setupFAQ() {
        document.querySelectorAll('.faq-question').forEach(question => {
            question.addEventListener('click', () => {
                const item = question.parentElement;
                item.classList.toggle('active');
            });
        });
    }

    startAutoUpdate() {
        setInterval(() => {
            if (this.currentPage === 'dashboard') {
                const stats = window.cryptoData.getMarketStats();
                document.getElementById('totalMarketCap').textContent = this.formatCurrency(stats.totalMarketCap);
                document.getElementById('totalVolume').textContent = this.formatCurrency(stats.totalVolume);
                document.getElementById('btcDominance').textContent = stats.btcDominance.toFixed(2) + '%';

                // Update table prices without full re-render
                document.querySelectorAll('.crypto-row').forEach(row => {
                    const symbol = row.dataset.symbol;
                    const crypto = window.cryptoData.getCrypto(symbol);
                    if (crypto) {
                        const priceCell = row.querySelector('.crypto-price');
                        if (priceCell) {
                            priceCell.textContent = '$' + crypto.price.toFixed(crypto.price < 1 ? 4 : 2);
                        }
                    }
                });
            }
        }, 2000);
    }

    formatCurrency(value) {
        if (value >= 1e12) return '$' + (value / 1e12).toFixed(2) + 'T';
        if (value >= 1e9) return '$' + (value / 1e9).toFixed(2) + 'B';
        if (value >= 1e6) return '$' + (value / 1e6).toFixed(2) + 'M';
        if (value >= 1e3) return '$' + (value / 1e3).toFixed(2) + 'K';
        return '$' + value.toFixed(2);
    }

    getTimeAgo(timestamp) {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    }
}

// Alerts Manager
class AlertsManager {
    constructor() {
        this.alerts = this.loadAlerts();
        this.checkAlerts();
    }

    loadAlerts() {
        const saved = localStorage.getItem('priceAlerts');
        return saved ? JSON.parse(saved) : [];
    }

    saveAlerts() {
        localStorage.setItem('priceAlerts', JSON.stringify(this.alerts));
    }

    addAlert(symbol, condition, targetPrice) {
        const crypto = window.cryptoData.getCrypto(symbol);
        const alert = {
            id: Date.now(),
            symbol,
            name: crypto.name,
            condition,
            targetPrice,
            currentPrice: crypto.price,
            created: Date.now(),
            triggered: false
        };

        this.alerts.push(alert);
        this.saveAlerts();
        this.renderAlerts();

        this.showNotification(`Alert created for ${crypto.name} at $${targetPrice}`, 'success');
    }

    removeAlert(id) {
        this.alerts = this.alerts.filter(a => a.id !== id);
        this.saveAlerts();
        this.renderAlerts();
    }

    checkAlerts() {
        setInterval(() => {
            this.alerts.forEach(alert => {
                if (alert.triggered) return;

                const crypto = window.cryptoData.getCrypto(alert.symbol);
                let shouldTrigger = false;

                if (alert.condition === 'above' && crypto.price >= alert.targetPrice) {
                    shouldTrigger = true;
                } else if (alert.condition === 'below' && crypto.price <= alert.targetPrice) {
                    shouldTrigger = true;
                }

                if (shouldTrigger) {
                    alert.triggered = true;
                    this.saveAlerts();
                    this.showNotification(
                        `🔔 Alert: ${alert.name} is now ${alert.condition} $${alert.targetPrice}!`,
                        'warning'
                    );
                    this.renderAlerts();
                }
            });
        }, 3000);
    }

    renderAlerts() {
        const container = document.getElementById('alertsList');

        if (this.alerts.length === 0) {
            container.innerHTML = '<p class="no-data">No alerts created yet</p>';
            return;
        }

        container.innerHTML = this.alerts.map(alert => `
            <div class="alert-item ${alert.triggered ? 'triggered' : ''}">
                <div class="alert-info">
                    <strong>${alert.name} (${alert.symbol})</strong>
                    <span>Price ${alert.condition} $${alert.targetPrice.toFixed(2)}</span>
                    ${alert.triggered ? '<span class="alert-status">✓ Triggered</span>' : ''}
                </div>
                <button class="btn-remove" data-id="${alert.id}">Remove</button>
            </div>
        `).join('');

        // Add remove handlers
        container.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                this.removeAlert(parseInt(btn.dataset.id));
            });
        });
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            background: type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#ef4444',
            color: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: '10000',
            maxWidth: '400px'
        });

        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 5000);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CryptoApp();
});