// Technical Indicators for Trading Signals
// Implements 20+ popular trading indicators

class TechnicalIndicators {
    constructor() {
        this.indicators = this.getAvailableIndicators();
    }

    getAvailableIndicators() {
        return [
            // Trend Indicators
            { id: 'sma', name: 'SMA - Simple Moving Average', category: 'trend', overlay: true },
            { id: 'ema', name: 'EMA - Exponential Moving Average', category: 'trend', overlay: true },
            { id: 'wma', name: 'WMA - Weighted Moving Average', category: 'trend', overlay: true },
            { id: 'bollinger', name: 'Bollinger Bands', category: 'trend', overlay: true },
            { id: 'ichimoku', name: 'Ichimoku Cloud', category: 'trend', overlay: true },

            // Momentum Indicators
            { id: 'rsi', name: 'RSI - Relative Strength Index', category: 'momentum', overlay: false },
            { id: 'macd', name: 'MACD - Moving Average Convergence Divergence', category: 'momentum', overlay: false },
            { id: 'stochastic', name: 'Stochastic Oscillator', category: 'momentum', overlay: false },
            { id: 'cci', name: 'CCI - Commodity Channel Index', category: 'momentum', overlay: false },
            { id: 'roc', name: 'ROC - Rate of Change', category: 'momentum', overlay: false },
            { id: 'williams', name: 'Williams %R', category: 'momentum', overlay: false },
            { id: 'mfi', name: 'MFI - Money Flow Index', category: 'momentum', overlay: false },

            // Volatility Indicators
            { id: 'atr', name: 'ATR - Average True Range', category: 'volatility', overlay: false },
            { id: 'keltner', name: 'Keltner Channels', category: 'volatility', overlay: true },
            { id: 'donchian', name: 'Donchian Channels', category: 'volatility', overlay: true },

            // Volume Indicators
            { id: 'obv', name: 'OBV - On Balance Volume', category: 'volume', overlay: false },
            { id: 'vwap', name: 'VWAP - Volume Weighted Average Price', category: 'volume', overlay: true },
            { id: 'adl', name: 'ADL - Accumulation/Distribution Line', category: 'volume', overlay: false },

            // Support/Resistance
            { id: 'pivot', name: 'Pivot Points', category: 'support', overlay: true },
            { id: 'fibonacci', name: 'Fibonacci Retracement', category: 'support', overlay: true },

            // Pattern Recognition
            { id: 'parabolic', name: 'Parabolic SAR', category: 'pattern', overlay: true },
            { id: 'supertrend', name: 'SuperTrend', category: 'pattern', overlay: true }
        ];
    }

    // ===== TREND INDICATORS =====

    calculateSMA(data, period = 20) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                result.push(null);
            } else {
                const sum = data.slice(i - period + 1, i + 1).reduce((acc, val) => acc + val.close, 0);
                result.push(sum / period);
            }
        }
        return result;
    }

    calculateEMA(data, period = 20) {
        const result = [];
        const multiplier = 2 / (period + 1);

        // First EMA is SMA
        const sma = data.slice(0, period).reduce((acc, val) => acc + val.close, 0) / period;
        result.push(sma);

        for (let i = period; i < data.length; i++) {
            const ema = (data[i].close - result[i - period]) * multiplier + result[i - period];
            result.push(ema);
        }

        // Pad beginning with nulls
        return new Array(period - 1).fill(null).concat(result);
    }

    calculateWMA(data, period = 20) {
        const result = [];
        const denominator = (period * (period + 1)) / 2;

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                result.push(null);
            } else {
                let sum = 0;
                for (let j = 0; j < period; j++) {
                    sum += data[i - j].close * (period - j);
                }
                result.push(sum / denominator);
            }
        }
        return result;
    }

    calculateBollingerBands(data, period = 20, stdDev = 2) {
        const sma = this.calculateSMA(data, period);
        const upper = [];
        const lower = [];

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                upper.push(null);
                lower.push(null);
            } else {
                const slice = data.slice(i - period + 1, i + 1);
                const mean = sma[i];
                const variance = slice.reduce((acc, val) => acc + Math.pow(val.close - mean, 2), 0) / period;
                const std = Math.sqrt(variance);

                upper.push(mean + (std * stdDev));
                lower.push(mean - (std * stdDev));
            }
        }

        return { middle: sma, upper, lower };
    }

    calculateIchimoku(data) {
        // Conversion Line (Tenkan-sen): (9-period high + 9-period low)/2
        const conversionLine = [];
        // Base Line (Kijun-sen): (26-period high + 26-period low)/2
        const baseLine = [];
        // Leading Span A (Senkou Span A): (Conversion + Base)/2
        const leadingSpanA = [];
        // Leading Span B (Senkou Span B): (52-period high + 52-period low)/2
        const leadingSpanB = [];

        for (let i = 0; i < data.length; i++) {
            // Conversion Line (9)
            if (i >= 8) {
                const slice = data.slice(i - 8, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));
                conversionLine.push((high + low) / 2);
            } else {
                conversionLine.push(null);
            }

            // Base Line (26)
            if (i >= 25) {
                const slice = data.slice(i - 25, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));
                baseLine.push((high + low) / 2);
            } else {
                baseLine.push(null);
            }

            // Leading Span A
            if (conversionLine[i] !== null && baseLine[i] !== null) {
                leadingSpanA.push((conversionLine[i] + baseLine[i]) / 2);
            } else {
                leadingSpanA.push(null);
            }

            // Leading Span B (52)
            if (i >= 51) {
                const slice = data.slice(i - 51, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));
                leadingSpanB.push((high + low) / 2);
            } else {
                leadingSpanB.push(null);
            }
        }

        return { conversionLine, baseLine, leadingSpanA, leadingSpanB };
    }

    // ===== MOMENTUM INDICATORS =====

    calculateRSI(data, period = 14) {
        const result = [];
        const gains = [];
        const losses = [];

        for (let i = 1; i < data.length; i++) {
            const change = data[i].close - data[i - 1].close;
            gains.push(change > 0 ? change : 0);
            losses.push(change < 0 ? -change : 0);
        }

        for (let i = 0; i < data.length; i++) {
            if (i < period) {
                result.push(null);
            } else {
                const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
                const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;

                if (avgLoss === 0) {
                    result.push(100);
                } else {
                    const rs = avgGain / avgLoss;
                    const rsi = 100 - (100 / (1 + rs));
                    result.push(rsi);
                }
            }
        }

        return result;
    }

    calculateMACD(data, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
        const fastEMA = this.calculateEMA(data, fastPeriod);
        const slowEMA = this.calculateEMA(data, slowPeriod);

        const macdLine = [];
        for (let i = 0; i < data.length; i++) {
            if (fastEMA[i] === null || slowEMA[i] === null) {
                macdLine.push(null);
            } else {
                macdLine.push(fastEMA[i] - slowEMA[i]);
            }
        }

        // Calculate signal line (EMA of MACD)
        const macdData = macdLine.filter(v => v !== null).map(v => ({ close: v }));
        const signalLine = this.calculateEMA(macdData, signalPeriod);

        // Histogram
        const histogram = [];
        let signalIndex = 0;
        for (let i = 0; i < macdLine.length; i++) {
            if (macdLine[i] === null) {
                histogram.push(null);
            } else {
                if (signalLine[signalIndex] === null) {
                    histogram.push(null);
                } else {
                    histogram.push(macdLine[i] - signalLine[signalIndex]);
                }
                signalIndex++;
            }
        }

        return { macd: macdLine, signal: signalLine, histogram };
    }

    calculateStochastic(data, period = 14, smoothK = 3, smoothD = 3) {
        const kValues = [];

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                kValues.push(null);
            } else {
                const slice = data.slice(i - period + 1, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));
                const current = data[i].close;

                const k = ((current - low) / (high - low)) * 100;
                kValues.push(k);
            }
        }

        // Smooth %K
        const smoothedK = [];
        for (let i = 0; i < kValues.length; i++) {
            if (i < smoothK - 1 || kValues[i] === null) {
                smoothedK.push(null);
            } else {
                const sum = kValues.slice(i - smoothK + 1, i + 1).reduce((a, b) => a + b, 0);
                smoothedK.push(sum / smoothK);
            }
        }

        // %D (SMA of smoothed %K)
        const dValues = [];
        for (let i = 0; i < smoothedK.length; i++) {
            if (i < smoothD - 1 || smoothedK[i] === null) {
                dValues.push(null);
            } else {
                const sum = smoothedK.slice(i - smoothD + 1, i + 1).reduce((a, b) => a + b, 0);
                dValues.push(sum / smoothD);
            }
        }

        return { k: smoothedK, d: dValues };
    }

    calculateCCI(data, period = 20) {
        const result = [];
        const constant = 0.015;

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                result.push(null);
            } else {
                const slice = data.slice(i - period + 1, i + 1);
                const typicalPrices = slice.map(d => (d.high + d.low + d.close) / 3);
                const sma = typicalPrices.reduce((a, b) => a + b, 0) / period;
                const meanDeviation = typicalPrices.reduce((acc, tp) => acc + Math.abs(tp - sma), 0) / period;

                const cci = (typicalPrices[typicalPrices.length - 1] - sma) / (constant * meanDeviation);
                result.push(cci);
            }
        }

        return result;
    }

    calculateROC(data, period = 12) {
        const result = [];

        for (let i = 0; i < data.length; i++) {
            if (i < period) {
                result.push(null);
            } else {
                const current = data[i].close;
                const past = data[i - period].close;
                const roc = ((current - past) / past) * 100;
                result.push(roc);
            }
        }

        return result;
    }

    calculateWilliamsR(data, period = 14) {
        const result = [];

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                result.push(null);
            } else {
                const slice = data.slice(i - period + 1, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));
                const close = data[i].close;

                const williamsR = ((high - close) / (high - low)) * -100;
                result.push(williamsR);
            }
        }

        return result;
    }

    calculateMFI(data, period = 14) {
        const result = [];
        const typicalPrices = data.map(d => (d.high + d.low + d.close) / 3);
        const rawMoneyFlow = data.map((d, i) => typicalPrices[i] * d.volume);

        for (let i = 1; i < data.length; i++) {
            if (i < period) {
                result.push(null);
            } else {
                let positiveFlow = 0;
                let negativeFlow = 0;

                for (let j = i - period + 1; j <= i; j++) {
                    if (typicalPrices[j] > typicalPrices[j - 1]) {
                        positiveFlow += rawMoneyFlow[j];
                    } else {
                        negativeFlow += rawMoneyFlow[j];
                    }
                }

                const moneyFlowRatio = positiveFlow / negativeFlow;
                const mfi = 100 - (100 / (1 + moneyFlowRatio));
                result.push(mfi);
            }
        }

        result.unshift(null); // Account for first comparison
        return result;
    }

    // ===== VOLATILITY INDICATORS =====

    calculateATR(data, period = 14) {
        const result = [];
        const trueRanges = [];

        for (let i = 1; i < data.length; i++) {
            const high = data[i].high;
            const low = data[i].low;
            const prevClose = data[i - 1].close;

            const tr = Math.max(
                high - low,
                Math.abs(high - prevClose),
                Math.abs(low - prevClose)
            );
            trueRanges.push(tr);
        }

        for (let i = 0; i < data.length; i++) {
            if (i < period) {
                result.push(null);
            } else {
                const atr = trueRanges.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
                result.push(atr);
            }
        }

        return result;
    }

    calculateKeltnerChannels(data, period = 20, multiplier = 2) {
        const ema = this.calculateEMA(data, period);
        const atr = this.calculateATR(data, period);

        const upper = [];
        const lower = [];

        for (let i = 0; i < data.length; i++) {
            if (ema[i] === null || atr[i] === null) {
                upper.push(null);
                lower.push(null);
            } else {
                upper.push(ema[i] + (multiplier * atr[i]));
                lower.push(ema[i] - (multiplier * atr[i]));
            }
        }

        return { middle: ema, upper, lower };
    }

    calculateDonchianChannels(data, period = 20) {
        const upper = [];
        const lower = [];
        const middle = [];

        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                upper.push(null);
                lower.push(null);
                middle.push(null);
            } else {
                const slice = data.slice(i - period + 1, i + 1);
                const high = Math.max(...slice.map(d => d.high));
                const low = Math.min(...slice.map(d => d.low));

                upper.push(high);
                lower.push(low);
                middle.push((high + low) / 2);
            }
        }

        return { upper, middle, lower };
    }

    // ===== VOLUME INDICATORS =====

    calculateOBV(data) {
        const result = [0];

        for (let i = 1; i < data.length; i++) {
            if (data[i].close > data[i - 1].close) {
                result.push(result[i - 1] + data[i].volume);
            } else if (data[i].close < data[i - 1].close) {
                result.push(result[i - 1] - data[i].volume);
            } else {
                result.push(result[i - 1]);
            }
        }

        return result;
    }

    calculateVWAP(data) {
        const result = [];
        let cumulativeTPV = 0;
        let cumulativeVolume = 0;

        for (let i = 0; i < data.length; i++) {
            const typicalPrice = (data[i].high + data[i].low + data[i].close) / 3;
            cumulativeTPV += typicalPrice * data[i].volume;
            cumulativeVolume += data[i].volume;

            result.push(cumulativeTPV / cumulativeVolume);
        }

        return result;
    }

    calculateADL(data) {
        const result = [0];

        for (let i = 1; i < data.length; i++) {
            const mfm = ((data[i].close - data[i].low) - (data[i].high - data[i].close)) / (data[i].high - data[i].low);
            const mfv = mfm * data[i].volume;
            result.push(result[i - 1] + mfv);
        }

        return result;
    }

    // ===== SUPPORT/RESISTANCE =====

    calculatePivotPoints(data) {
        const result = [];

        for (let i = 1; i < data.length; i++) {
            const prev = data[i - 1];
            const pivot = (prev.high + prev.low + prev.close) / 3;
            const r1 = (2 * pivot) - prev.low;
            const r2 = pivot + (prev.high - prev.low);
            const s1 = (2 * pivot) - prev.high;
            const s2 = pivot - (prev.high - prev.low);

            result.push({ pivot, r1, r2, s1, s2 });
        }

        result.unshift(null);
        return result;
    }

    calculateFibonacci(data) {
        const high = Math.max(...data.map(d => d.high));
        const low = Math.min(...data.map(d => d.low));
        const diff = high - low;

        return {
            level0: high,
            level236: high - (diff * 0.236),
            level382: high - (diff * 0.382),
            level500: high - (diff * 0.500),
            level618: high - (diff * 0.618),
            level786: high - (diff * 0.786),
            level100: low
        };
    }

    // ===== PATTERN RECOGNITION =====

    calculateParabolicSAR(data, acceleration = 0.02, maximum = 0.2) {
        const result = [];
        let isUptrend = true;
        let sar = data[0].low;
        let ep = data[0].high;
        let af = acceleration;

        result.push(sar);

        for (let i = 1; i < data.length; i++) {
            sar = sar + af * (ep - sar);

            if (isUptrend) {
                if (data[i].low < sar) {
                    isUptrend = false;
                    sar = ep;
                    ep = data[i].low;
                    af = acceleration;
                } else {
                    if (data[i].high > ep) {
                        ep = data[i].high;
                        af = Math.min(af + acceleration, maximum);
                    }
                }
            } else {
                if (data[i].high > sar) {
                    isUptrend = true;
                    sar = ep;
                    ep = data[i].high;
                    af = acceleration;
                } else {
                    if (data[i].low < ep) {
                        ep = data[i].low;
                        af = Math.min(af + acceleration, maximum);
                    }
                }
            }

            result.push(sar);
        }

        return result;
    }

    calculateSuperTrend(data, period = 10, multiplier = 3) {
        const atr = this.calculateATR(data, period);
        const result = [];
        let trend = 1; // 1 = uptrend, -1 = downtrend

        for (let i = 0; i < data.length; i++) {
            if (atr[i] === null) {
                result.push(null);
                continue;
            }

            const hl2 = (data[i].high + data[i].low) / 2;
            const upperBand = hl2 + (multiplier * atr[i]);
            const lowerBand = hl2 - (multiplier * atr[i]);

            if (data[i].close > upperBand) {
                trend = 1;
            } else if (data[i].close < lowerBand) {
                trend = -1;
            }

            result.push(trend === 1 ? lowerBand : upperBand);
        }

        return result;
    }

    // Generate trading signals
    generateSignals(data, indicators) {
        const signals = [];

        indicators.forEach(indicator => {
            const signal = this.getSignalForIndicator(data, indicator);
            if (signal) {
                signals.push(signal);
            }
        });

        return signals;
    }

    getSignalForIndicator(data, indicator) {
        const lastIndex = data.length - 1;

        switch(indicator) {
            case 'rsi':
                const rsi = this.calculateRSI(data);
                const rsiValue = rsi[lastIndex];
                if (rsiValue < 30) return { type: 'BUY', indicator: 'RSI', reason: 'Oversold', value: rsiValue.toFixed(2) };
                if (rsiValue > 70) return { type: 'SELL', indicator: 'RSI', reason: 'Overbought', value: rsiValue.toFixed(2) };
                break;

            case 'macd':
                const macd = this.calculateMACD(data);
                const macdValue = macd.macd[lastIndex];
                const signalValue = macd.signal[macd.signal.length - 1];
                if (macdValue > signalValue) return { type: 'BUY', indicator: 'MACD', reason: 'Bullish Crossover' };
                if (macdValue < signalValue) return { type: 'SELL', indicator: 'MACD', reason: 'Bearish Crossover' };
                break;

            // Add more signal logic for other indicators
        }

        return null;
    }
}

// Initialize global instance
window.technicalIndicators = new TechnicalIndicators();

console.log('✅ Technical Indicators initialized with 20+ indicators');