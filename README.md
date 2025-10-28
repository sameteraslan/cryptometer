# CRYPTOMETER 📊

A real-time cryptocurrency analytics dashboard with advanced charting, technical indicators, and automated trading system simulation.

![CRYPTOMETER Dashboard](https://img.shields.io/badge/Status-Active-success)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🌐 Live Demo

**[View Live Demo](https://sameteraslan.github.io/cryptometer/)**

Experience the full-featured crypto analytics dashboard in action!

## 🚀 Features

### 📈 Real-Time Market Data
- **Live Price Updates**: Real-time cryptocurrency prices from Binance and CoinGecko APIs
- **80+ Cryptocurrencies**: Track major coins including BTC, ETH, SOL, BNB, and more
- **Auto-Refresh**: Automatic updates every 30 seconds
- **Multi-Source Fallback**: Automatic failover between Binance → CoinGecko → Mock data

### 📊 Advanced Charting
- **Interactive Charts**: Powered by Chart.js with responsive design
- **Multiple Timeframes**: 24h, 7d, 30d, 3m, 6m, 1y, 2y, all-time
- **Candlestick Charts**: OHLCV data visualization
- **Volume Analysis**: Trading volume tracking and analysis

### 🔧 Technical Indicators
- **Moving Averages**: SMA, EMA with customizable periods
- **RSI (Relative Strength Index)**: Momentum oscillator
- **MACD**: Trend-following momentum indicator
- **Bollinger Bands**: Volatility indicator
- **Stochastic Oscillator**: Momentum indicator
- **ATR (Average True Range)**: Volatility measurement

### 🤖 Automated Trading System
- **Strategy Simulation**: Test trading strategies with historical data
- **Risk Management**: Position sizing and stop-loss implementation
- **Performance Metrics**: Win rate, profit factor, Sharpe ratio
- **Trade History**: Detailed logs of all simulated trades
- **Multi-Indicator Strategies**: Combine multiple signals for entries/exits

### 📱 User Interface
- **Modern Dark Theme**: Eye-friendly dark interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Interactive Navigation**: Easy-to-use sidebar navigation
- **Real-Time Alerts**: Price movement notifications
- **Customizable Settings**: Toggle between real and simulated data

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charting**: [Chart.js](https://www.chartjs.org/)
- **APIs**: 
  - [Binance API](https://binance-docs.github.io/apidocs/)
  - [CoinGecko API](https://www.coingecko.com/en/api)
- **Icons**: [Font Awesome 6](https://fontawesome.com/)

## 📦 Installation

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection for API data
- (Optional) Local web server for development

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/sameteraslan/cryptometer.git
   cd cryptometer
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser, or
   - Use a local web server (recommended):
   
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js http-server
   npx http-server
   ```

3. **Access the dashboard**
   - If using a web server: Open `http://localhost:8000`
   - If opening directly: Double-click `index.html`

## 📂 Project Structure

```
cryptometer/
├── index.html              # Main HTML file
├── styles.css              # Stylesheet
├── script.js               # Main application logic
├── router.js               # Page routing system
├── apiService.js           # API integration service
├── cryptoData.js           # Data management & generation
├── indicators.js           # Technical indicators calculations
├── trading.js              # Trading UI and controls
├── tradingSystem.js        # Trading strategy simulation
├── chartWithIndicators.js  # Advanced charting with indicators
├── API_INTEGRATION.md      # API documentation
└── README.md               # This file
```

## 🔌 API Integration

The application uses a robust multi-source API system:

### Data Sources (Priority Order)
1. **Binance API** - Primary source for real-time data
2. **CoinGecko API** - Fallback for aggregated data
3. **Mock Generator** - Offline/development mode

### Configuration

Toggle between real and simulated data in the **Settings** page:
- **Real API Data**: Live market data (default)
- **Simulated Data**: Consistent mock data for testing

For detailed API documentation, see [API_INTEGRATION.md](./API_INTEGRATION.md)

## 🎯 Usage Guide

### Dashboard View
- View real-time prices for 80+ cryptocurrencies
- Monitor 24-hour price changes and volume
- Quick access to market overview

### Live Trades View
- Detailed price charts with multiple timeframes
- Apply technical indicators to charts
- Analyze market trends

### Trading System
1. Select a cryptocurrency from the dropdown
2. Choose timeframe and indicators
3. Configure strategy parameters (RSI levels, MA periods, etc.)
4. Click "Start Trading Simulation"
5. Monitor trades in real-time
6. View performance metrics and trade history

### Historical Analysis
- Access historical price data
- Compare different time periods
- Export data for further analysis

## ⚙️ Configuration

### Update Intervals
Default real-time update: 30 seconds
```javascript
// Modify in apiService.js
const updateInterval = 30000; // milliseconds
```

### Supported Cryptocurrencies
The application automatically fetches data for 80+ coins from Binance. Add custom symbols in `apiService.js`:
```javascript
const additionalSymbols = ['ADAUSDT', 'DOTUSDT'];
```

## 🐛 Troubleshooting

### API Rate Limits
- **Binance**: No auth required for public endpoints, but rate limited to ~1200 requests/minute
- **CoinGecko**: Free tier limited to 30 calls/minute
- **Solution**: The app implements automatic rate limiting and fallback

### CORS Issues
If you encounter CORS errors when opening `index.html` directly:
- Use a local web server (see Quick Start)
- Or enable CORS in your browser for testing (not recommended for production)

### No Data Loading
1. Check internet connection
2. Verify API endpoints are accessible
3. Check browser console for errors
4. Toggle to "Simulated Data" in Settings

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Samet Eraslan**

- GitHub: [@sameteraslan](https://github.com/sameteraslan)

## 🙏 Acknowledgments

- [Binance API](https://binance-docs.github.io/apidocs/) for real-time market data
- [CoinGecko API](https://www.coingecko.com/en/api) for aggregated crypto data
- [Chart.js](https://www.chartjs.org/) for beautiful charts
- [Font Awesome](https://fontawesome.com/) for icons

## 📧 Contact & Support

For questions, issues, or suggestions:
- Open an issue on GitHub
- Contact via social media (links in the app)

---

**Note**: This is a simulation tool for educational purposes. Not financial advice. Do your own research before making any investment decisions.
