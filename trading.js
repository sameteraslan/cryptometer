// Trading System with Real API Data and Virtual Portfolio

class TradingSystem {
    constructor() {
        this.currentPrice = 0;
        this.portfolio = this.loadPortfolio();
        this.transactions = this.loadTransactions();
        this.tradeType = 'buy';
        this.priceHistory = [];
        this.init();
    }

    init() {
        this.fetchRealPrice();
        setInterval(() => this.fetchRealPrice(), 10000); // Update every 10 seconds
        this.updateUI();
        this.setupEventListeners();
    }

    // Fetch real SOL price from CoinGecko API (free, no API key required)
    async fetchRealPrice() {
        try {
            const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
            const data = await response.json();

            if (data && data.solana && data.solana.usd) {
                this.currentPrice = data.solana.usd;
                this.priceHistory.push({
                    price: this.currentPrice,
                    timestamp: new Date()
                });

                // Keep only last 100 prices
                if (this.priceHistory.length > 100) {
                    this.priceHistory.shift();
                }

                this.updatePriceDisplay();
                this.updatePortfolioValue();
            }
        } catch (error) {
            console.error('Error fetching price:', error);
            // Fallback to simulated price if API fails
            this.currentPrice = this.currentPrice || 200.67;
            this.simulatePriceChange();
        }
    }

    simulatePriceChange() {
        const change = (Math.random() - 0.5) * 2;
        this.currentPrice = Math.max(1, this.currentPrice + change);
        this.updatePriceDisplay();
    }

    updatePriceDisplay() {
        const priceElements = document.querySelectorAll('.price');
        priceElements.forEach(el => {
            el.textContent = this.currentPrice.toFixed(2);
        });
    }

    loadPortfolio() {
        const saved = localStorage.getItem('cryptoPortfolio');
        return saved ? JSON.parse(saved) : {
            usdt: 10000,
            sol: 0,
            initialValue: 10000
        };
    }

    savePortfolio() {
        localStorage.setItem('cryptoPortfolio', JSON.stringify(this.portfolio));
    }

    loadTransactions() {
        const saved = localStorage.getItem('cryptoTransactions');
        return saved ? JSON.parse(saved) : [];
    }

    saveTransactions() {
        localStorage.setItem('cryptoTransactions', JSON.stringify(this.transactions));
    }

    setupEventListeners() {
        // Buy button
        document.getElementById('buyBtn').addEventListener('click', () => {
            this.openModal('buy');
        });

        // Sell button
        document.getElementById('sellBtn').addEventListener('click', () => {
            this.openModal('sell');
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to reset your portfolio? This will delete all transactions and reset your balance to $10,000.')) {
                this.resetPortfolio();
            }
        });

        // Modal close
        document.querySelector('.close-modal').addEventListener('click', () => {
            this.closeModal();
        });

        // Click outside modal to close
        document.getElementById('tradingModal').addEventListener('click', (e) => {
            if (e.target.id === 'tradingModal') {
                this.closeModal();
            }
        });

        // Trade amount input
        const tradeAmountInput = document.getElementById('tradeAmount');
        tradeAmountInput.addEventListener('input', () => {
            this.updateTotalCost();
        });

        // Quick percentage buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const percent = parseInt(e.target.dataset.percent);
                this.setTradeAmountByPercent(percent);
            });
        });

        // Execute trade button
        document.getElementById('executeTradeBtn').addEventListener('click', () => {
            this.executeTrade();
        });
    }

    openModal(type) {
        this.tradeType = type;
        const modal = document.getElementById('tradingModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBalance = document.getElementById('modalBalance');
        const executeBtn = document.getElementById('executeTradeBtn');

        if (type === 'buy') {
            modalTitle.textContent = 'Buy SOL';
            modalBalance.textContent = this.portfolio.usdt.toFixed(2) + ' USDT';
            executeBtn.textContent = 'Buy SOL';
            executeBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        } else {
            modalTitle.textContent = 'Sell SOL';
            modalBalance.textContent = this.portfolio.sol.toFixed(4) + ' SOL';
            executeBtn.textContent = 'Sell SOL';
            executeBtn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
        }

        document.getElementById('modalPrice').textContent = this.currentPrice.toFixed(2) + ' USDT';
        document.getElementById('tradeAmount').value = '';
        document.getElementById('totalCost').value = '';

        modal.classList.add('active');
    }

    closeModal() {
        document.getElementById('tradingModal').classList.remove('active');
    }

    updateTotalCost() {
        const amount = parseFloat(document.getElementById('tradeAmount').value) || 0;
        const total = amount * this.currentPrice;
        document.getElementById('totalCost').value = total.toFixed(2);
    }

    setTradeAmountByPercent(percent) {
        let amount;

        if (this.tradeType === 'buy') {
            const availableUSDT = this.portfolio.usdt * (percent / 100);
            amount = availableUSDT / this.currentPrice;
        } else {
            amount = this.portfolio.sol * (percent / 100);
        }

        document.getElementById('tradeAmount').value = amount.toFixed(4);
        this.updateTotalCost();
    }

    executeTrade() {
        const amount = parseFloat(document.getElementById('tradeAmount').value);

        if (!amount || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        const totalCost = amount * this.currentPrice;

        if (this.tradeType === 'buy') {
            if (totalCost > this.portfolio.usdt) {
                alert('Insufficient USDT balance');
                return;
            }

            this.portfolio.usdt -= totalCost;
            this.portfolio.sol += amount;

            this.addTransaction('buy', amount, this.currentPrice, totalCost);

            this.showNotification(`Successfully bought ${amount.toFixed(4)} SOL for ${totalCost.toFixed(2)} USDT`, 'success');
        } else {
            if (amount > this.portfolio.sol) {
                alert('Insufficient SOL balance');
                return;
            }

            this.portfolio.sol -= amount;
            this.portfolio.usdt += totalCost;

            this.addTransaction('sell', amount, this.currentPrice, totalCost);

            this.showNotification(`Successfully sold ${amount.toFixed(4)} SOL for ${totalCost.toFixed(2)} USDT`, 'success');
        }

        this.savePortfolio();
        this.updateUI();
        this.closeModal();
    }

    addTransaction(type, amount, price, total) {
        const transaction = {
            type,
            amount,
            price,
            total,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction); // Add to beginning

        // Keep only last 50 transactions
        if (this.transactions.length > 50) {
            this.transactions = this.transactions.slice(0, 50);
        }

        this.saveTransactions();
        this.renderTransactions();
    }

    renderTransactions() {
        const container = document.getElementById('transactionList');

        if (this.transactions.length === 0) {
            container.innerHTML = '<p class="no-transactions">No transactions yet. Start trading!</p>';
            return;
        }

        container.innerHTML = this.transactions.map(tx => {
            const date = new Date(tx.timestamp);
            const timeAgo = this.getTimeAgo(date);

            return `
                <div class="transaction-item">
                    <span class="transaction-type ${tx.type}">${tx.type.toUpperCase()}</span>
                    <div class="transaction-details">
                        <div class="transaction-amount">${tx.amount.toFixed(4)} SOL</div>
                        <div class="transaction-time">${timeAgo}</div>
                    </div>
                    <div class="transaction-price ${tx.type === 'buy' ? 'negative' : 'positive'}">
                        ${tx.type === 'buy' ? '-' : '+'}${tx.total.toFixed(2)} USDT
                    </div>
                </div>
            `;
        }).join('');
    }

    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);

        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    }

    updatePortfolioValue() {
        const portfolioValue = this.portfolio.usdt + (this.portfolio.sol * this.currentPrice);
        const profitLoss = portfolioValue - this.portfolio.initialValue;
        const profitLossPercent = ((profitLoss / this.portfolio.initialValue) * 100);

        document.getElementById('portfolioValue').textContent = portfolioValue.toFixed(2);

        const profitLossEl = document.getElementById('profitLoss');
        const sign = profitLoss >= 0 ? '+' : '';
        profitLossEl.textContent = `${sign}${profitLoss.toFixed(2)} (${sign}${profitLossPercent.toFixed(2)}%)`;
        profitLossEl.style.color = profitLoss >= 0 ? '#10b981' : '#ef4444';
    }

    updateUI() {
        document.getElementById('usdtBalance').textContent = this.portfolio.usdt.toFixed(2);
        document.getElementById('solHoldings').textContent = this.portfolio.sol.toFixed(4);
        this.updatePortfolioValue();
        this.renderTransactions();
    }

    resetPortfolio() {
        this.portfolio = {
            usdt: 10000,
            sol: 0,
            initialValue: 10000
        };
        this.transactions = [];

        this.savePortfolio();
        this.saveTransactions();
        this.updateUI();

        this.showNotification('Portfolio reset successfully!', 'success');
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            background: type === 'success' ? '#10b981' : '#ef4444',
            color: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: '10000',
            animation: 'slideIn 0.3s ease',
            fontWeight: '500'
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize trading system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.tradingSystem = new TradingSystem();
});