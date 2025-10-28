// Chart rendering with technical indicators support

class ChartWithIndicators {
    constructor(app) {
        this.app = app;
        this.mainChart = null;
        this.oscillatorChart = null;
        this.colors = [
            '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
            '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16'
        ];
    }

    render(data, sampledData, crypto, selectedIndicators) {
        this.destroyCharts();

        const overlayDatasets = this.getOverlayDatasets(data, sampledData, crypto, selectedIndicators);
        const oscillatorDatasets = this.getOscillatorDatasets(data, sampledData, selectedIndicators);

        this.renderMainChart(sampledData, crypto, overlayDatasets);

        if (oscillatorDatasets.length > 0) {
            this.renderOscillatorChart(sampledData, oscillatorDatasets);
            document.getElementById('oscillatorChartContainer').style.display = 'block';
        } else {
            document.getElementById('oscillatorChartContainer').style.display = 'none';
        }
    }

    destroyCharts() {
        if (this.mainChart) {
            this.mainChart.destroy();
            this.mainChart = null;
        }
        if (this.oscillatorChart) {
            this.oscillatorChart.destroy();
            this.oscillatorChart = null;
        }
    }

    getOverlayDatasets(data, sampledData, crypto, selectedIndicators) {
        const datasets = [
            {
                label: `${crypto.name} Price`,
                data: sampledData.map(d => d.price),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 4,
                yAxisID: 'y'
            }
        ];

        let colorIndex = 1;

        selectedIndicators.forEach(indicatorId => {
            const indicator = window.technicalIndicators.indicators.find(i => i.id === indicatorId);
            if (!indicator || !indicator.overlay) return;

            const color = this.colors[colorIndex % this.colors.length];
            colorIndex++;

            switch(indicatorId) {
                case 'sma':
                    const sma = window.technicalIndicators.calculateSMA(data, 20);
                    datasets.push(this.createLineDataset('SMA(20)', this.sampleIndicator(sma, data.length, sampledData.length), color));
                    break;

                case 'ema':
                    const ema = window.technicalIndicators.calculateEMA(data, 20);
                    datasets.push(this.createLineDataset('EMA(20)', this.sampleIndicator(ema, data.length, sampledData.length), color));
                    break;

                case 'wma':
                    const wma = window.technicalIndicators.calculateWMA(data, 20);
                    datasets.push(this.createLineDataset('WMA(20)', this.sampleIndicator(wma, data.length, sampledData.length), color));
                    break;

                case 'bollinger':
                    const bb = window.technicalIndicators.calculateBollingerBands(data, 20, 2);
                    datasets.push(
                        this.createLineDataset('BB Upper', this.sampleIndicator(bb.upper, data.length, sampledData.length), color, true),
                        this.createLineDataset('BB Middle', this.sampleIndicator(bb.middle, data.length, sampledData.length), color),
                        this.createLineDataset('BB Lower', this.sampleIndicator(bb.lower, data.length, sampledData.length), color, true)
                    );
                    break;

                case 'vwap':
                    const vwap = window.technicalIndicators.calculateVWAP(data);
                    datasets.push(this.createLineDataset('VWAP', this.sampleIndicator(vwap, data.length, sampledData.length), color));
                    break;

                case 'keltner':
                    const kc = window.technicalIndicators.calculateKeltnerChannels(data, 20, 2);
                    datasets.push(
                        this.createLineDataset('KC Upper', this.sampleIndicator(kc.upper, data.length, sampledData.length), color, true),
                        this.createLineDataset('KC Middle', this.sampleIndicator(kc.middle, data.length, sampledData.length), color),
                        this.createLineDataset('KC Lower', this.sampleIndicator(kc.lower, data.length, sampledData.length), color, true)
                    );
                    break;

                case 'donchian':
                    const dc = window.technicalIndicators.calculateDonchianChannels(data, 20);
                    datasets.push(
                        this.createLineDataset('DC Upper', this.sampleIndicator(dc.upper, data.length, sampledData.length), color, true),
                        this.createLineDataset('DC Middle', this.sampleIndicator(dc.middle, data.length, sampledData.length), color),
                        this.createLineDataset('DC Lower', this.sampleIndicator(dc.lower, data.length, sampledData.length), color, true)
                    );
                    break;

                case 'parabolic':
                    const psar = window.technicalIndicators.calculateParabolicSAR(data);
                    datasets.push({
                        label: 'Parabolic SAR',
                        data: this.sampleIndicator(psar, data.length, sampledData.length),
                        borderColor: color,
                        backgroundColor: color,
                        borderWidth: 0,
                        pointRadius: 2,
                        pointStyle: 'circle',
                        showLine: false,
                        yAxisID: 'y'
                    });
                    break;

                case 'supertrend':
                    const st = window.technicalIndicators.calculateSuperTrend(data);
                    datasets.push(this.createLineDataset('SuperTrend', this.sampleIndicator(st, data.length, sampledData.length), color));
                    break;
            }
        });

        return datasets;
    }

    getOscillatorDatasets(data, sampledData, selectedIndicators) {
        const datasets = [];
        let colorIndex = 0;

        selectedIndicators.forEach(indicatorId => {
            const indicator = window.technicalIndicators.indicators.find(i => i.id === indicatorId);
            if (!indicator || indicator.overlay) return;

            const color = this.colors[colorIndex % this.colors.length];
            colorIndex++;

            switch(indicatorId) {
                case 'rsi':
                    const rsi = window.technicalIndicators.calculateRSI(data, 14);
                    datasets.push(this.createOscillatorDataset('RSI(14)', this.sampleIndicator(rsi, data.length, sampledData.length), color));
                    break;

                case 'macd':
                    const macd = window.technicalIndicators.calculateMACD(data);
                    datasets.push(
                        this.createOscillatorDataset('MACD', this.sampleIndicator(macd.macd, data.length, sampledData.length), this.colors[0]),
                        this.createOscillatorDataset('Signal', this.sampleIndicator(macd.signal, macd.signal.length, sampledData.length), this.colors[1])
                    );
                    break;

                case 'stochastic':
                    const stoch = window.technicalIndicators.calculateStochastic(data);
                    datasets.push(
                        this.createOscillatorDataset('%K', this.sampleIndicator(stoch.k, data.length, sampledData.length), this.colors[0]),
                        this.createOscillatorDataset('%D', this.sampleIndicator(stoch.d, data.length, sampledData.length), this.colors[1])
                    );
                    break;

                case 'cci':
                    const cci = window.technicalIndicators.calculateCCI(data, 20);
                    datasets.push(this.createOscillatorDataset('CCI(20)', this.sampleIndicator(cci, data.length, sampledData.length), color));
                    break;

                case 'roc':
                    const roc = window.technicalIndicators.calculateROC(data, 12);
                    datasets.push(this.createOscillatorDataset('ROC(12)', this.sampleIndicator(roc, data.length, sampledData.length), color));
                    break;

                case 'williams':
                    const williams = window.technicalIndicators.calculateWilliamsR(data, 14);
                    datasets.push(this.createOscillatorDataset('Williams %R', this.sampleIndicator(williams, data.length, sampledData.length), color));
                    break;

                case 'mfi':
                    const mfi = window.technicalIndicators.calculateMFI(data, 14);
                    datasets.push(this.createOscillatorDataset('MFI(14)', this.sampleIndicator(mfi, data.length, sampledData.length), color));
                    break;

                case 'atr':
                    const atr = window.technicalIndicators.calculateATR(data, 14);
                    datasets.push(this.createOscillatorDataset('ATR(14)', this.sampleIndicator(atr, data.length, sampledData.length), color));
                    break;

                case 'obv':
                    const obv = window.technicalIndicators.calculateOBV(data);
                    datasets.push(this.createOscillatorDataset('OBV', this.sampleIndicator(obv, data.length, sampledData.length), color));
                    break;

                case 'adl':
                    const adl = window.technicalIndicators.calculateADL(data);
                    datasets.push(this.createOscillatorDataset('ADL', this.sampleIndicator(adl, data.length, sampledData.length), color));
                    break;
            }
        });

        return datasets;
    }

    sampleIndicator(indicator, originalLength, sampleLength) {
        if (originalLength === sampleLength) return indicator;

        const step = Math.ceil(originalLength / sampleLength);
        return indicator.filter((_, index) => index % step === 0);
    }

    createLineDataset(label, data, color, dashed = false) {
        return {
            label,
            data,
            borderColor: color,
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: dashed ? [5, 5] : [],
            tension: 0.3,
            fill: false,
            pointRadius: 0,
            pointHoverRadius: 3,
            yAxisID: 'y'
        };
    }

    createOscillatorDataset(label, data, color) {
        return {
            label,
            data,
            borderColor: color,
            backgroundColor: `${color}33`,
            borderWidth: 2,
            tension: 0.3,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 3
        };
    }

    renderMainChart(sampledData, crypto, datasets) {
        const ctx = document.getElementById('historicalChart');
        this.mainChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: sampledData.map(d => d.date),
                datasets: datasets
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
                        labels: {
                            color: '#9ca3af',
                            usePointStyle: true,
                            padding: 15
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
                                const value = context.parsed.y;
                                if (value !== null) {
                                    label += '$' + value.toFixed(2);
                                }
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
                            callback: value => '$' + value.toFixed(value < 1 ? 4 : 2)
                        }
                    }
                }
            }
        });
    }

    renderOscillatorChart(sampledData, datasets) {
        const ctx = document.getElementById('oscillatorChart');
        this.oscillatorChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: sampledData.map(d => d.date),
                datasets: datasets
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
                        labels: {
                            color: '#9ca3af',
                            usePointStyle: true,
                            padding: 15
                        }
                    },
                    tooltip: {
                        backgroundColor: '#1a1f2e',
                        borderColor: '#374151',
                        borderWidth: 1,
                        padding: 12,
                        titleColor: '#fff',
                        bodyColor: '#9ca3af'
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
                            color: '#6b7280'
                        }
                    }
                }
            }
        });
    }
}

// Export for use in router
window.ChartWithIndicators = ChartWithIndicators;