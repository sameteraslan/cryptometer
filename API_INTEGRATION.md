# API Integration Documentation

## Overview

The Crypto Analyzer now integrates with **real cryptocurrency exchanges** to fetch live market data. The application uses a multi-source approach with automatic fallback to ensure data reliability.

## Data Sources

### Primary Sources

1. **Binance API** (Primary)
   - Endpoint: `https://api.binance.com/api/v3`
   - Features:
     - Real-time price data for 80+ cryptocurrencies
     - 24-hour price change, volume, high/low
     - Historical OHLCV (candlestick) data
     - No authentication required for public endpoints
     - Updates every 30 seconds

2. **CoinGecko API** (Fallback)
   - Endpoint: `https://api.coingecko.com/api/v3`
   - Features:
     - Aggregated market data from multiple exchanges
     - Coverage of 13+ million tokens
     - 24-hour change and volume data
     - Free tier with 30 calls/minute

3. **Mock Data Generator** (Final Fallback)
   - Used when both APIs are unavailable
   - Generates realistic simulated data
   - Maintains consistency during development/offline mode

## Architecture

### APIService Class (`apiService.js`)

The core service that handles all API interactions:

```javascript
class APIService {
    // Fetches prices from multiple sources with fallback
    async getAllPrices()

    // Gets historical candlestick data
    async getHistoricalData(symbol, timeRange, interval)

    // Starts real-time updates with custom interval
    startRealTimeUpdates(callback, updateInterval = 30000)
}
```

### CryptoDataManager Integration (`cryptoData.js`)

Enhanced to support both real and simulated data:

```javascript
class CryptoDataManager {
    // Toggle between real API and simulated data
    setDataSource(useRealData)

    // Async method that uses real API when available
    async generateHistoricalData(symbol, timeRange, interval)
}
```

## Features

### Real-Time Price Updates

- **Update Frequency**: Every 30 seconds for real API data
- **Supported Coins**: 80+ major cryptocurrencies from Binance
- **Data Points**: Current price, 24h change %, 24h volume, 24h high/low

### Historical Data

- **Time Ranges**: 24h, 7d, 30d, 3m, 6m, 1y, 2y, all time
- **Intervals**: 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M
- **Data Format**: OHLCV (Open, High, Low, Close, Volume)
- **Source Priority**:
  1. Binance klines/candlestick data
  2. Simulated data with realistic patterns

### Automatic Fallback System

The application intelligently switches between data sources:

```
Request Data
    ↓
Try Binance API
    ↓ (on failure)
Try CoinGecko API
    ↓ (on failure)
Use Mock Data Generator
```

## User Controls

### Settings Page Toggle

Users can switch between real and simulated data:

1. Navigate to **Settings** page
2. Find **"Use Real API Data"** toggle
3. Toggle ON: Real API data from Binance/CoinGecko
4. Toggle OFF: Simulated data

A notification appears confirming the data source change.

## Symbol Mapping

The application maintains mappings between our internal symbols and exchange-specific identifiers:

### Binance Mapping
```javascript
'BTC' → 'BTCUSDT'
'ETH' → 'ETHUSDT'
'SOL' → 'SOLUSDT'
// ... 80+ mappings
```

### CoinGecko Mapping
```javascript
'BTC' → 'bitcoin'
'ETH' → 'ethereum'
'SOL' → 'solana'
// ... 100+ mappings
```

## Rate Limits

### Binance
- **Public endpoints**: No authentication required
- **Weight limit**: 1200 requests per minute
- **IP limit**: 2400 requests per 5 minutes

### CoinGecko
- **Free tier**: 30 calls per minute
- **Recommended**: Our 30-second update interval stays well within limits

## Error Handling

The system includes comprehensive error handling:

1. **Network Errors**: Automatically falls back to next data source
2. **Rate Limiting**: Respects API limits with 30-second intervals
3. **Invalid Symbols**: Returns simulated data for unmapped coins
4. **Timeout**: 30-second fetch timeout prevents hanging

## Console Logging

Useful debug messages appear in browser console:

```
✅ Using real API data from Binance and CoinGecko
💹 Prices updated from API
📊 Using real historical data for BTC
🔄 Switched to real API data
```

## Performance Optimization

### Caching
- **Price cache**: 30 seconds
- **Historical cache**: 5 minutes
- Reduces API calls and improves response time

### Data Sampling
- Large datasets are sampled to 200 points max
- Maintains chart performance with real-time updates

## CORS Considerations

Both Binance and CoinGecko APIs support CORS, allowing direct browser requests without a proxy.

## Future Enhancements

Potential improvements:

1. **Additional Exchanges**: Coinbase Pro, Kraken, Bybit
2. **WebSocket Streaming**: For true real-time updates
3. **Advanced Caching**: Redis/IndexedDB for offline support
4. **API Key Support**: For higher rate limits on CoinGecko Pro

## Testing

To test the integration:

1. Open browser DevTools → Console
2. Load the application
3. Check for API initialization messages
4. Navigate to Historical page
5. Select a cryptocurrency and time range
6. Monitor console for data source confirmations

## Troubleshooting

### No real data appearing
- Check browser console for errors
- Verify internet connection
- Confirm APIs are accessible (check status pages)
- Try toggling data source in Settings

### High latency
- Check network speed
- Consider enabling mock data mode
- Clear browser cache

### Missing coins
- Not all 200 coins have Binance/CoinGecko mappings
- Unmapped coins automatically use simulated data
- Check `binanceSymbolMap` in `apiService.js` to add mappings

## Files Modified

- `apiService.js` - New file with API integration logic
- `cryptoData.js` - Enhanced with async data fetching
- `router.js` - Updated historical chart rendering
- `index.html` - Added API service script and settings toggle
- `styles.css` - Added notification animations

## API Documentation Links

- **Binance API**: https://developers.binance.com/docs/binance-spot-api-docs/rest-api
- **CoinGecko API**: https://www.coingecko.com/en/api/documentation

---

*Last Updated: 2025-10-28*
