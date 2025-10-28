// Real-time cryptocurrency data API service
// Integrates multiple data sources: Binance, CoinGecko, and fallback to mock data

class APIService {
    constructor() {
        this.binanceBaseUrl = 'https://api.binance.com/api/v3';
        this.coinGeckoBaseUrl = 'https://api.coingecko.com/api/v3';
        this.priceCache = new Map();
        this.historicalCache = new Map();
        this.cacheExpiry = 30000; // 30 seconds for price cache
        this.historicalCacheExpiry = 300000; // 5 minutes for historical data

        // Map our crypto IDs to Binance trading pairs
        this.binanceSymbolMap = {
            'BTC': 'BTCUSDT', 'ETH': 'ETHUSDT', 'USDT': 'USDTUSD', 'BNB': 'BNBUSDT',
            'SOL': 'SOLUSDT', 'XRP': 'XRPUSDT', 'USDC': 'USDCUSDT', 'ADA': 'ADAUSDT',
            'AVAX': 'AVAXUSDT', 'DOGE': 'DOGEUSDT', 'TRX': 'TRXUSDT', 'DOT': 'DOTUSDT',
            'MATIC': 'MATICUSDT', 'LTC': 'LTCUSDT', 'SHIB': 'SHIBUSDT', 'BCH': 'BCHUSDT',
            'LINK': 'LINKUSDT', 'UNI': 'UNIUSDT', 'ATOM': 'ATOMUSDT', 'XLM': 'XLMUSDT',
            'ETC': 'ETCUSDT', 'XMR': 'XMRUSDT', 'ICP': 'ICPUSDT', 'FIL': 'FILUSDT',
            'APT': 'APTUSDT', 'ARB': 'ARBUSDT', 'OP': 'OPUSDT', 'NEAR': 'NEARUSDT',
            'VET': 'VETUSDT', 'ALGO': 'ALGOUSDT', 'HBAR': 'HBARUSDT', 'INJ': 'INJUSDT',
            'QNT': 'QNTUSDT', 'GRT': 'GRTUSDT', 'AAVE': 'AAVEUSDT', 'RUNE': 'RUNEUSDT',
            'FTM': 'FTMUSDT', 'EOS': 'EOSUSDT', 'AXS': 'AXSUSDT', 'SAND': 'SANDUSDT',
            'MANA': 'MANAUSDT', 'XTZ': 'XTZUSDT', 'THETA': 'THETAUSDT', 'CHZ': 'CHZUSDT',
            'EGLD': 'EGLDUSDT', 'BSV': 'BSVUSDT', 'MINA': 'MINAUSDT', 'FLR': 'FLRUSDT',
            'CAKE': 'CAKEUSDT', 'KAVA': 'KAVAUSDT', 'ZEC': 'ZECUSDT', 'NEO': 'NEOUSDT',
            'DASH': 'DASHUSDT', 'COMP': 'COMPUSDT', 'MKR': 'MKRUSDT', 'SNX': 'SNXUSDT',
            'SUSHI': 'SUSHIUSDT', 'CRV': 'CRVUSDT', 'YFI': 'YFIUSDT', 'BAT': 'BATUSDT',
            'ENJ': 'ENJUSDT', 'GALA': 'GALAUSDT', 'LRC': 'LRCUSDT', '1INCH': '1INCHUSDT',
            'ZRX': 'ZRXUSDT', 'OMG': 'OMGUSDT', 'REN': 'RENUSDT', 'BNT': 'BNTUSDT',
            'HOT': 'HOTUSDT', 'QTUM': 'QTUMUSDT', 'ZIL': 'ZILUSDT', 'ICX': 'ICXUSDT',
            'ONT': 'ONTUSDT', 'ZEN': 'ZENUSDT', 'WAVES': 'WAVESUSDT', 'ANKR': 'ANKRUSDT'
        };

        // Map to CoinGecko IDs (lowercase, full names)
        this.coinGeckoIdMap = {
            'BTC': 'bitcoin', 'ETH': 'ethereum', 'USDT': 'tether', 'BNB': 'binancecoin',
            'SOL': 'solana', 'XRP': 'ripple', 'USDC': 'usd-coin', 'ADA': 'cardano',
            'AVAX': 'avalanche-2', 'DOGE': 'dogecoin', 'TRX': 'tron', 'DOT': 'polkadot',
            'MATIC': 'matic-network', 'LTC': 'litecoin', 'SHIB': 'shiba-inu', 'BCH': 'bitcoin-cash',
            'LINK': 'chainlink', 'UNI': 'uniswap', 'ATOM': 'cosmos', 'XLM': 'stellar',
            'ETC': 'ethereum-classic', 'XMR': 'monero', 'ICP': 'internet-computer', 'FIL': 'filecoin',
            'APT': 'aptos', 'ARB': 'arbitrum', 'OP': 'optimism', 'NEAR': 'near',
            'VET': 'vechain', 'ALGO': 'algorand', 'HBAR': 'hedera-hashgraph', 'INJ': 'injective-protocol',
            'QNT': 'quant-network', 'GRT': 'the-graph', 'AAVE': 'aave', 'RUNE': 'thorchain',
            'FTM': 'fantom', 'EOS': 'eos', 'AXS': 'axie-infinity', 'SAND': 'the-sandbox',
            'MANA': 'decentraland', 'XTZ': 'tezos', 'THETA': 'theta-token', 'CHZ': 'chiliz',
            'EGLD': 'elrond-erd-2', 'BSV': 'bitcoin-cash-sv', 'MINA': 'mina-protocol', 'FLR': 'flare-networks',
            'CAKE': 'pancakeswap-token', 'KAVA': 'kava', 'ZEC': 'zcash', 'NEO': 'neo',
            'DASH': 'dash', 'COMP': 'compound-governance-token', 'MKR': 'maker', 'SNX': 'havven',
            'SUSHI': 'sushi', 'CRV': 'curve-dao-token', 'YFI': 'yearn-finance', 'BAT': 'basic-attention-token',
            'ENJ': 'enjincoin', 'GALA': 'gala', 'LRC': 'loopring', '1INCH': '1inch',
            'ZRX': '0x', 'OMG': 'omisego', 'REN': 'republic-protocol', 'BNT': 'bancor',
            'HOT': 'holotoken', 'QTUM': 'qtum', 'ZIL': 'zilliqa', 'ICX': 'icon',
            'ONT': 'ontology', 'ZEN': 'zencash', 'WAVES': 'waves', 'ANKR': 'ankr',
            'SUI': 'sui', 'SEI': 'sei-network', 'TIA': 'celestia', 'STRK': 'starknet',
            'PYTH': 'pyth-network', 'WLD': 'worldcoin', 'ORDI': 'ordinals', 'BONK': 'bonk',
            'PEPE': 'pepe', 'WIF': 'dogwifcoin', 'FLOKI': 'floki', 'BLUR': 'blur'
        };
    }

    // Fetch all cryptocurrency prices
    async getAllPrices() {
        try {
            // Try Binance first (faster, more reliable)
            const prices = await this.getBinancePrices();
            if (prices && Object.keys(prices).length > 0) {
                return prices;
            }

            // Fallback to CoinGecko
            const cgPrices = await this.getCoinGeckoPrices();
            if (cgPrices && Object.keys(cgPrices).length > 0) {
                return cgPrices;
            }

            // Fallback to mock data if both fail
            console.warn('APIs unavailable, using mock data');
            return this.getMockPrices();
        } catch (error) {
            console.error('Error fetching prices:', error);
            return this.getMockPrices();
        }
    }

    // Get prices from Binance API
    async getBinancePrices() {
        try {
            const response = await fetch(`${this.binanceBaseUrl}/ticker/price`);
            if (!response.ok) throw new Error('Binance API failed');

            const data = await response.json();
            const prices = {};

            // Convert Binance format to our format
            data.forEach(ticker => {
                // Find matching symbol in our map
                const symbol = Object.keys(this.binanceSymbolMap).find(
                    key => this.binanceSymbolMap[key] === ticker.symbol
                );

                if (symbol) {
                    prices[symbol] = parseFloat(ticker.price);
                }
            });

            // Add 24h change data
            const changeResponse = await fetch(`${this.binanceBaseUrl}/ticker/24hr`);
            if (changeResponse.ok) {
                const changeData = await changeResponse.json();
                changeData.forEach(ticker => {
                    const symbol = Object.keys(this.binanceSymbolMap).find(
                        key => this.binanceSymbolMap[key] === ticker.symbol
                    );

                    if (symbol && prices[symbol]) {
                        prices[symbol] = {
                            price: prices[symbol],
                            change24h: parseFloat(ticker.priceChangePercent),
                            volume24h: parseFloat(ticker.volume),
                            high24h: parseFloat(ticker.highPrice),
                            low24h: parseFloat(ticker.lowPrice)
                        };
                    }
                });
            }

            return prices;
        } catch (error) {
            console.error('Binance API error:', error);
            return null;
        }
    }

    // Get prices from CoinGecko API
    async getCoinGeckoPrices() {
        try {
            // Get list of all CoinGecko IDs we need
            const ids = Object.values(this.coinGeckoIdMap).join(',');

            const response = await fetch(
                `${this.coinGeckoBaseUrl}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`
            );

            if (!response.ok) throw new Error('CoinGecko API failed');

            const data = await response.json();
            const prices = {};

            // Convert CoinGecko format to our format
            Object.entries(this.coinGeckoIdMap).forEach(([symbol, cgId]) => {
                if (data[cgId]) {
                    prices[symbol] = {
                        price: data[cgId].usd,
                        change24h: data[cgId].usd_24h_change || 0,
                        volume24h: data[cgId].usd_24h_vol || 0
                    };
                }
            });

            return prices;
        } catch (error) {
            console.error('CoinGecko API error:', error);
            return null;
        }
    }

    // Get historical data from Binance
    async getHistoricalData(symbol, timeRange = '1y', interval = '1d') {
        const cacheKey = `${symbol}-${timeRange}-${interval}`;

        // Check cache first
        if (this.historicalCache.has(cacheKey)) {
            const cached = this.historicalCache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.historicalCacheExpiry) {
                return cached.data;
            }
        }

        try {
            const binanceSymbol = this.binanceSymbolMap[symbol];
            if (!binanceSymbol) {
                return this.getMockHistoricalData(symbol, timeRange, interval);
            }

            // Convert our interval format to Binance format
            const binanceInterval = this.convertIntervalToBinance(interval);
            const limit = this.getDataPointsForRange(timeRange, interval);

            const response = await fetch(
                `${this.binanceBaseUrl}/klines?symbol=${binanceSymbol}&interval=${binanceInterval}&limit=${limit}`
            );

            if (!response.ok) throw new Error('Binance historical data failed');

            const data = await response.json();

            // Convert Binance klines to our format
            const historicalData = data.map(kline => ({
                timestamp: kline[0],
                date: new Date(kline[0]).toISOString(),
                open: parseFloat(kline[1]),
                high: parseFloat(kline[2]),
                low: parseFloat(kline[3]),
                close: parseFloat(kline[4]),
                price: parseFloat(kline[4]), // close price
                volume: parseFloat(kline[5])
            }));

            // Cache the result
            this.historicalCache.set(cacheKey, {
                timestamp: Date.now(),
                data: historicalData
            });

            return historicalData;
        } catch (error) {
            console.error('Error fetching historical data:', error);
            return this.getMockHistoricalData(symbol, timeRange, interval);
        }
    }

    // Convert our interval format to Binance format
    convertIntervalToBinance(interval) {
        const map = {
            '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
            '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '1M'
        };
        return map[interval] || '1d';
    }

    // Calculate how many data points we need for a time range
    getDataPointsForRange(timeRange, interval) {
        const ranges = {
            '24h': { '1m': 1440, '5m': 288, '15m': 96, '30m': 48, '1h': 24 },
            '7d': { '15m': 672, '30m': 336, '1h': 168, '4h': 42, '1d': 7 },
            '30d': { '1h': 720, '4h': 180, '1d': 30 },
            '3m': { '4h': 540, '1d': 90, '1w': 12 },
            '6m': { '1d': 180, '1w': 26, '1M': 6 },
            '1y': { '1d': 365, '1w': 52, '1M': 12 },
            '2y': { '1w': 104, '1M': 24 },
            'all': { '1w': 520, '1M': 120 }
        };

        return ranges[timeRange]?.[interval] || 365;
    }

    // Fallback to mock data generator
    getMockPrices() {
        if (!window.cryptoData) return {};

        const prices = {};
        window.cryptoData.CRYPTOCURRENCIES.forEach(crypto => {
            const mockData = window.cryptoData.generateMockData(crypto.basePrice);
            prices[crypto.symbol] = {
                price: mockData.currentPrice,
                change24h: mockData.change24h,
                volume24h: mockData.volume24h,
                high24h: mockData.high24h,
                low24h: mockData.low24h
            };
        });

        return prices;
    }

    // Fallback to mock historical data
    getMockHistoricalData(symbol, timeRange, interval) {
        if (!window.cryptoData) return [];
        return window.cryptoData.generateHistoricalData(symbol, timeRange, interval);
    }

    // Initialize real-time price updates
    startRealTimeUpdates(callback, updateInterval = 30000) {
        // Initial fetch
        this.getAllPrices().then(prices => {
            if (callback) callback(prices);
        });

        // Set up periodic updates
        return setInterval(async () => {
            const prices = await this.getAllPrices();
            if (callback) callback(prices);
        }, updateInterval);
    }

    // Stop real-time updates
    stopRealTimeUpdates(intervalId) {
        if (intervalId) {
            clearInterval(intervalId);
        }
    }
}

// Export for use in other modules
window.APIService = APIService;
