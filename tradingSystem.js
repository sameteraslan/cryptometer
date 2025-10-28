// Multi-Cryptocurrency Trading System

class TradingSystem {
    constructor() {
        this.portfolio = this.loadPortfolio();
        this.transactions = this.loadTransactions();
        this.selectedCrypto = null;
        this.init();
    }

    init() {
        this.updateUI();
        this.setupEventListeners();
        this.startPortfolioUpdate();
    }

    loadPortfolio() {
        const saved = localStorage.getItem('multiCryptoPortfolio');
        return saved ? JSON.parse(saved) : {
            usdt: 10000,
            holdings: {}, // { 'BTC': 0.5, 'ETH': 2.3, etc. }
            initialValue: 10000
        };
    }

    savePortfolio() {
        localStorage.setItem('multiCryptoPortfolio', JSON.stringify(this.portfolio));
    }

    loadTransactions() {
        const saved = localStorage.getItem('multiCryptoTransactions');
        return saved ? JSON.parse(saved) : [];
    }

    saveTransactions() {
        localStorage.setItem('multiCryptoTransactions', JSON.stringify(this.transactions));
    }

    setupEventListeners() {
        // Reset button
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to reset your portfolio? This will delete all transactions and reset your balance to $10,000.')) {
                    this.resetPortfolio();
                }
            });
        }

        // Modal close
        const closeModal = document.querySelector('.close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // Click outside modal to close
        const modal = document.getElementById('tradingModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target.id === 'tradingModal') {
                    this.closeModal();
                }
            });
        }

        // Trade amount input
        const tradeAmountInput = document.getElementById('tradeAmount');
        if (tradeAmountInput) {
            tradeAmountInput.addEventListener('input', () => {
                this.updateTotalCost();
            });
        }

        // Quick percentage buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const percent = parseInt(e.target.dataset.percent);
                this.setTradeAmountByPercent(percent);
            });
        });

        // Execute trade buttons
        const buyBtn = document.getElementById('executeBuyBtn');
        const sellBtn = document.getElementById('executeSellBtn');

        if (buyBtn) {
            buyBtn.addEventListener('click', () => {
                this.executeTrade('buy');
            });
        }

        if (sellBtn) {
            sellBtn.addEventListener('click', () => {
                this.executeTrade('sell');
            });
        }
    }

    openTradeModal(crypto) {
        this.selectedCrypto = crypto;
        const modal = document.getElementById('tradingModal');

        document.getElementById('modalCryptoName').textContent = crypto.name;
        document.getElementById('modalCryptoSymbol').textContent = crypto.symbol;
        document.getElementById('modalPrice').textContent = crypto.price.toFixed(crypto.price < 1 ? 4 : 2) + ' USDT';

        const holding = this.portfolio.holdings[crypto.symbol] || 0;
        document.getElementById('modalBalance').textContent =
            `${this.portfolio.usdt.toFixed(2)} USDT | ${holding.toFixed(4)} ${crypto.symbol}`;

        document.getElementById('tradeAmount').value = '';
        document.getElementById('totalCost').value = '';

        modal.classList.add('active');
    }

    closeModal() {
        document.getElementById('tradingModal').classList.remove('active');
    }

    updateTotalCost() {
        if (!this.selectedCrypto) return;

        const amount = parseFloat(document.getElementById('tradeAmount').value) || 0;
        const total = amount * this.selectedCrypto.price;
        document.getElementById('totalCost').value = total.toFixed(2);
    }

    setTradeAmountByPercent(percent) {
        if (!this.selectedCrypto) return;

        // For quick buttons, always calculate based on USDT balance for buying
        const availableUSDT = this.portfolio.usdt * (percent / 100);
        const amount = availableUSDT / this.selectedCrypto.price;

        document.getElementById('tradeAmount').value = amount.toFixed(4);
        this.updateTotalCost();
    }

    executeTrade(type) {
        if (!this.selectedCrypto) return;

        const amount = parseFloat(document.getElementById('tradeAmount').value);

        if (!amount || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        const totalCost = amount * this.selectedCrypto.price;

        if (type === 'buy') {
            if (totalCost > this.portfolio.usdt) {
                alert('Insufficient USDT balance');
                return;
            }

            this.portfolio.usdt -= totalCost;

            if (!this.portfolio.holdings[this.selectedCrypto.symbol]) {
                this.portfolio.holdings[this.selectedCrypto.symbol] = 0;
            }
            this.portfolio.holdings[this.selectedCrypto.symbol] += amount;

            this.addTransaction('buy', this.selectedCrypto.symbol, this.selectedCrypto.name, amount, this.selectedCrypto.price, totalCost);

            this.showNotification(
                `Successfully bought ${amount.toFixed(4)} ${this.selectedCrypto.symbol} for ${totalCost.toFixed(2)} USDT`,
                'success'
            );
        } else {
            const currentHolding = this.portfolio.holdings[this.selectedCrypto.symbol] || 0;

            if (amount > currentHolding) {
                alert(`Insufficient ${this.selectedCrypto.symbol} balance`);
                return;
            }

            this.portfolio.holdings[this.selectedCrypto.symbol] -= amount;
            this.portfolio.usdt += totalCost;

            // Remove holding if 0
            if (this.portfolio.holdings[this.selectedCrypto.symbol] < 0.0001) {
                delete this.portfolio.holdings[this.selectedCrypto.symbol];
            }

            this.addTransaction('sell', this.selectedCrypto.symbol, this.selectedCrypto.name, amount, this.selectedCrypto.price, totalCost);

            this.showNotification(
                `Successfully sold ${amount.toFixed(4)} ${this.selectedCrypto.symbol} for ${totalCost.toFixed(2)} USDT`,
                'success'
            );
        }

        this.savePortfolio();
        this.updateUI();
        this.closeModal();
    }

    addTransaction(type, symbol, name, amount, price, total) {
        const transaction = {
            type,
            symbol,
            name,
            amount,
            price,
            total,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);

        // Keep only last 100 transactions
        if (this.transactions.length > 100) {
            this.transactions = this.transactions.slice(0, 100);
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
                        <div class="transaction-amount">${tx.amount.toFixed(4)} ${tx.symbol}</div>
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

    calculatePortfolioValue() {
        let totalValue = this.portfolio.usdt;

        Object.entries(this.portfolio.holdings).forEach(([symbol, amount]) => {
            const crypto = window.cryptoData.getCrypto(symbol);
            if (crypto && amount > 0) {
                totalValue += amount * crypto.price;
            }
        });

        return totalValue;
    }

    updateUI() {
        const usdtBalance = document.getElementById('usdtBalance');
        const cryptoHoldings = document.getElementById('cryptoHoldings');
        const portfolioValue = document.getElementById('portfolioValue');
        const profitLoss = document.getElementById('profitLoss');

        if (usdtBalance) {
            usdtBalance.textContent = this.portfolio.usdt.toFixed(2);
        }

        if (cryptoHoldings) {
            const holdingsCount = Object.keys(this.portfolio.holdings).length;
            cryptoHoldings.textContent = holdingsCount + ' coin' + (holdingsCount !== 1 ? 's' : '');
        }

        const totalValue = this.calculatePortfolioValue();

        if (portfolioValue) {
            portfolioValue.textContent = totalValue.toFixed(2);
        }

        if (profitLoss) {
            const profit = totalValue - this.portfolio.initialValue;
            const profitPercent = ((profit / this.portfolio.initialValue) * 100);
            const sign = profit >= 0 ? '+' : '';

            profitLoss.textContent = `${sign}${profit.toFixed(2)} (${sign}${profitPercent.toFixed(2)}%)`;
            profitLoss.style.color = profit >= 0 ? '#10b981' : '#ef4444';
        }

        this.renderTransactions();
    }

    startPortfolioUpdate() {
        // Update portfolio value every 2 seconds as prices change
        setInterval(() => {
            const portfolioValue = document.getElementById('portfolioValue');
            const profitLoss = document.getElementById('profitLoss');

            if (portfolioValue) {
                const totalValue = this.calculatePortfolioValue();
                portfolioValue.textContent = totalValue.toFixed(2);

                if (profitLoss) {
                    const profit = totalValue - this.portfolio.initialValue;
                    const profitPercent = ((profit / this.portfolio.initialValue) * 100);
                    const sign = profit >= 0 ? '+' : '';

                    profitLoss.textContent = `${sign}${profit.toFixed(2)} (${sign}${profitPercent.toFixed(2)}%)`;
                    profitLoss.style.color = profit >= 0 ? '#10b981' : '#ef4444';
                }
            }
        }, 2000);
    }

    resetPortfolio() {
        this.portfolio = {
            usdt: 10000,
            holdings: {},
            initialValue: 10000
        };
        this.transactions = [];

        this.savePortfolio();
        this.saveTransactions();
        this.updateUI();

        this.showNotification('Portfolio reset successfully!', 'success');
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
            background: type === 'success' ? '#10b981' : '#ef4444',
            color: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: '10000',
            animation: 'slideIn 0.3s ease',
            fontWeight: '500',
            maxWidth: '400px'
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