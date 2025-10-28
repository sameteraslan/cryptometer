// Cryptocurrency Data Manager
// Integrates with real APIs (Binance, CoinGecko) and provides fallback mock data

const CRYPTOCURRENCIES = [
    // Top 50 by Market Cap
    { id: 'BTC', name: 'Bitcoin', symbol: 'BTC', basePrice: 43250, icon: '₿' },
    { id: 'ETH', name: 'Ethereum', symbol: 'ETH', basePrice: 2280, icon: 'Ξ' },
    { id: 'USDT', name: 'Tether', symbol: 'USDT', basePrice: 1.00, icon: '₮' },
    { id: 'BNB', name: 'Binance Coin', symbol: 'BNB', basePrice: 315.20, icon: '⬡' },
    { id: 'SOL', name: 'Solana', symbol: 'SOL', basePrice: 98.50, icon: '◎' },
    { id: 'XRP', name: 'Ripple', symbol: 'XRP', basePrice: 0.62, icon: '✕' },
    { id: 'USDC', name: 'USD Coin', symbol: 'USDC', basePrice: 1.00, icon: '○' },
    { id: 'ADA', name: 'Cardano', symbol: 'ADA', basePrice: 0.58, icon: '₳' },
    { id: 'DOGE', name: 'Dogecoin', symbol: 'DOGE', basePrice: 0.088, icon: 'Ð' },
    { id: 'AVAX', name: 'Avalanche', symbol: 'AVAX', basePrice: 36.80, icon: '▲' },
    { id: 'TRX', name: 'TRON', symbol: 'TRX', basePrice: 0.105, icon: '◈' },
    { id: 'DOT', name: 'Polkadot', symbol: 'DOT', basePrice: 7.25, icon: '●' },
    { id: 'MATIC', name: 'Polygon', symbol: 'MATIC', basePrice: 0.92, icon: '⬡' },
    { id: 'LINK', name: 'Chainlink', symbol: 'LINK', basePrice: 14.85, icon: '◬' },
    { id: 'TON', name: 'Toncoin', symbol: 'TON', basePrice: 2.45, icon: '◆' },
    { id: 'SHIB', name: 'Shiba Inu', symbol: 'SHIB', basePrice: 0.00001, icon: '🐕' },
    { id: 'LTC', name: 'Litecoin', symbol: 'LTC', basePrice: 72.30, icon: 'Ł' },
    { id: 'UNI', name: 'Uniswap', symbol: 'UNI', basePrice: 6.45, icon: '🦄' },
    { id: 'ATOM', name: 'Cosmos', symbol: 'ATOM', basePrice: 10.25, icon: '⚛' },
    { id: 'XMR', name: 'Monero', symbol: 'XMR', basePrice: 165.40, icon: 'ɱ' },
    { id: 'ETC', name: 'Ethereum Classic', symbol: 'ETC', basePrice: 26.50, icon: 'ξ' },
    { id: 'BCH', name: 'Bitcoin Cash', symbol: 'BCH', basePrice: 245.80, icon: 'Ƀ' },
    { id: 'XLM', name: 'Stellar', symbol: 'XLM', basePrice: 0.125, icon: '✨' },
    { id: 'ICP', name: 'Internet Computer', symbol: 'ICP', basePrice: 12.85, icon: '∞' },
    { id: 'NEAR', name: 'NEAR Protocol', symbol: 'NEAR', basePrice: 2.85, icon: 'N' },
    { id: 'APT', name: 'Aptos', symbol: 'APT', basePrice: 8.95, icon: '⚡' },
    { id: 'FIL', name: 'Filecoin', symbol: 'FIL', basePrice: 5.85, icon: '⚡' },
    { id: 'HBAR', name: 'Hedera', symbol: 'HBAR', basePrice: 0.075, icon: 'ℏ' },
    { id: 'ARB', name: 'Arbitrum', symbol: 'ARB', basePrice: 1.15, icon: '◆' },
    { id: 'VET', name: 'VeChain', symbol: 'VET', basePrice: 0.035, icon: 'V' },
    { id: 'OP', name: 'Optimism', symbol: 'OP', basePrice: 2.45, icon: '🔴' },
    { id: 'ALGO', name: 'Algorand', symbol: 'ALGO', basePrice: 0.195, icon: '△' },
    { id: 'AAVE', name: 'Aave', symbol: 'AAVE', basePrice: 95.40, icon: '👻' },
    { id: 'GRT', name: 'The Graph', symbol: 'GRT', basePrice: 0.165, icon: '◐' },
    { id: 'QNT', name: 'Quant', symbol: 'QNT', basePrice: 98.50, icon: 'Q' },
    { id: 'STX', name: 'Stacks', symbol: 'STX', basePrice: 0.925, icon: '◈' },
    { id: 'INJ', name: 'Injective', symbol: 'INJ', basePrice: 12.65, icon: '↗' },
    { id: 'IMX', name: 'Immutable X', symbol: 'IMX', basePrice: 1.85, icon: '✕' },
    { id: 'RUNE', name: 'THORChain', symbol: 'RUNE', basePrice: 5.25, icon: 'ᚱ' },
    { id: 'FTM', name: 'Fantom', symbol: 'FTM', basePrice: 0.425, icon: '♦' },
    { id: 'MKR', name: 'Maker', symbol: 'MKR', basePrice: 1625, icon: 'M' },
    { id: 'SAND', name: 'The Sandbox', symbol: 'SAND', basePrice: 0.485, icon: '⬢' },
    { id: 'MANA', name: 'Decentraland', symbol: 'MANA', basePrice: 0.565, icon: '◆' },
    { id: 'XTZ', name: 'Tezos', symbol: 'XTZ', basePrice: 1.05, icon: 'ꜩ' },
    { id: 'THETA', name: 'Theta Network', symbol: 'THETA', basePrice: 1.25, icon: 'θ' },
    { id: 'AXS', name: 'Axie Infinity', symbol: 'AXS', basePrice: 7.65, icon: '⚔' },
    { id: 'EGLD', name: 'MultiversX', symbol: 'EGLD', basePrice: 48.50, icon: '⚡' },
    { id: 'FLOW', name: 'Flow', symbol: 'FLOW', basePrice: 0.895, icon: '◈' },
    { id: 'FXS', name: 'Frax Share', symbol: 'FXS', basePrice: 8.45, icon: '◇' },
    { id: 'KAVA', name: 'Kava', symbol: 'KAVA', basePrice: 0.965, icon: 'K' },

    // Next 50 (51-100)
    { id: 'EOS', name: 'EOS', symbol: 'EOS', basePrice: 0.825, icon: '◈' },
    { id: 'APE', name: 'ApeCoin', symbol: 'APE', basePrice: 1.45, icon: '🦍' },
    { id: 'CRV', name: 'Curve DAO', symbol: 'CRV', basePrice: 0.685, icon: '◯' },
    { id: 'LDO', name: 'Lido DAO', symbol: 'LDO', basePrice: 2.15, icon: '◎' },
    { id: 'KCS', name: 'KuCoin Token', symbol: 'KCS', basePrice: 9.85, icon: 'K' },
    { id: 'CAKE', name: 'PancakeSwap', symbol: 'CAKE', basePrice: 2.45, icon: '🥞' },
    { id: 'ZIL', name: 'Zilliqa', symbol: 'ZIL', basePrice: 0.0285, icon: 'Z' },
    { id: 'ENJ', name: 'Enjin Coin', symbol: 'ENJ', basePrice: 0.385, icon: '⬡' },
    { id: 'CHZ', name: 'Chiliz', symbol: 'CHZ', basePrice: 0.095, icon: '🌶' },
    { id: '1INCH', name: '1inch', symbol: '1INCH', basePrice: 0.465, icon: '🦄' },
    { id: 'SNX', name: 'Synthetix', symbol: 'SNX', basePrice: 2.85, icon: '⬢' },
    { id: 'COMP', name: 'Compound', symbol: 'COMP', basePrice: 52.40, icon: '◆' },
    { id: 'ZRX', name: '0x', symbol: 'ZRX', basePrice: 0.425, icon: '◇' },
    { id: 'BAT', name: 'Basic Attention Token', symbol: 'BAT', basePrice: 0.235, icon: '△' },
    { id: 'DASH', name: 'Dash', symbol: 'DASH', basePrice: 28.75, icon: 'Đ' },
    { id: 'ZEC', name: 'Zcash', symbol: 'ZEC', basePrice: 32.50, icon: 'ⓩ' },
    { id: 'WAVES', name: 'Waves', symbol: 'WAVES', basePrice: 2.15, icon: '◈' },
    { id: 'QTUM', name: 'Qtum', symbol: 'QTUM', basePrice: 3.05, icon: '◆' },
    { id: 'ICX', name: 'ICON', symbol: 'ICX', basePrice: 0.285, icon: '◈' },
    { id: 'ONT', name: 'Ontology', symbol: 'ONT', basePrice: 0.245, icon: '◆' },
    { id: 'ZEN', name: 'Horizen', symbol: 'ZEN', basePrice: 9.85, icon: 'Z' },
    { id: 'RVN', name: 'Ravencoin', symbol: 'RVN', basePrice: 0.025, icon: '◈' },
    { id: 'DCR', name: 'Decred', symbol: 'DCR', basePrice: 15.85, icon: 'Đ' },
    { id: 'SC', name: 'Siacoin', symbol: 'SC', basePrice: 0.0045, icon: 'S' },
    { id: 'DGB', name: 'DigiByte', symbol: 'DGB', basePrice: 0.0085, icon: 'D' },
    { id: 'MINA', name: 'Mina Protocol', symbol: 'MINA', basePrice: 0.685, icon: 'M' },
    { id: 'CELO', name: 'Celo', symbol: 'CELO', basePrice: 0.615, icon: '◈' },
    { id: 'ONE', name: 'Harmony', symbol: 'ONE', basePrice: 0.0165, icon: '◆' },
    { id: 'ANKR', name: 'Ankr', symbol: 'ANKR', basePrice: 0.035, icon: '⚓' },
    { id: 'AUDIO', name: 'Audius', symbol: 'AUDIO', basePrice: 0.185, icon: '♫' },
    { id: 'BAND', name: 'Band Protocol', symbol: 'BAND', basePrice: 1.35, icon: '◈' },
    { id: 'BAL', name: 'Balancer', symbol: 'BAL', basePrice: 3.85, icon: '◆' },
    { id: 'REN', name: 'Ren', symbol: 'REN', basePrice: 0.065, icon: '◆' },
    { id: 'STORJ', name: 'Storj', symbol: 'STORJ', basePrice: 0.485, icon: '◈' },
    { id: 'SKL', name: 'SKALE', symbol: 'SKL', basePrice: 0.055, icon: 'S' },
    { id: 'CELR', name: 'Celer Network', symbol: 'CELR', basePrice: 0.0185, icon: 'C' },
    { id: 'SXP', name: 'Solar', symbol: 'SXP', basePrice: 0.385, icon: 'S' },
    { id: 'OMG', name: 'OMG Network', symbol: 'OMG', basePrice: 0.725, icon: '◆' },
    { id: 'IOST', name: 'IOST', symbol: 'IOST', basePrice: 0.0085, icon: 'I' },
    { id: 'IOTA', name: 'IOTA', symbol: 'IOTA', basePrice: 0.225, icon: 'ι' },
    { id: 'NEM', name: 'NEM', symbol: 'NEM', basePrice: 0.045, icon: 'Ɲ' },
    { id: 'LSK', name: 'Lisk', symbol: 'LSK', basePrice: 1.15, icon: 'Ł' },
    { id: 'STEEM', name: 'Steem', symbol: 'STEEM', basePrice: 0.215, icon: 'S' },
    { id: 'REP', name: 'Augur', symbol: 'REP', basePrice: 12.50, icon: 'R' },
    { id: 'KNC', name: 'Kyber Network', symbol: 'KNC', basePrice: 0.685, icon: 'K' },
    { id: 'LRC', name: 'Loopring', symbol: 'LRC', basePrice: 0.285, icon: '◯' },
    { id: 'BNT', name: 'Bancor', symbol: 'BNT', basePrice: 0.485, icon: 'B' },
    { id: 'OCEAN', name: 'Ocean Protocol', symbol: 'OCEAN', basePrice: 0.525, icon: '◈' },
    { id: 'RSR', name: 'Reserve Rights', symbol: 'RSR', basePrice: 0.0065, icon: 'R' },

    // Next 50 (101-150)
    { id: 'PERP', name: 'Perpetual Protocol', symbol: 'PERP', basePrice: 0.785, icon: '◆' },
    { id: 'DYDX', name: 'dYdX', symbol: 'DYDX', basePrice: 2.35, icon: '◇' },
    { id: 'YFI', name: 'yearn.finance', symbol: 'YFI', basePrice: 8450, icon: '◆' },
    { id: 'SUSHI', name: 'SushiSwap', symbol: 'SUSHI', basePrice: 0.985, icon: '🍣' },
    { id: 'UMA', name: 'UMA', symbol: 'UMA', basePrice: 2.45, icon: '◆' },
    { id: 'ALPHA', name: 'Alpha Finance', symbol: 'ALPHA', basePrice: 0.125, icon: 'α' },
    { id: 'RLC', name: 'iExec RLC', symbol: 'RLC', basePrice: 1.85, icon: 'R' },
    { id: 'NMR', name: 'Numeraire', symbol: 'NMR', basePrice: 18.50, icon: 'N' },
    { id: 'BADGER', name: 'Badger DAO', symbol: 'BADGER', basePrice: 3.25, icon: '🦡' },
    { id: 'RARI', name: 'Rarible', symbol: 'RARI', basePrice: 2.15, icon: 'R' },
    { id: 'QUICK', name: 'QuickSwap', symbol: 'QUICK', basePrice: 48.50, icon: '◆' },
    { id: 'CVX', name: 'Convex Finance', symbol: 'CVX', basePrice: 4.85, icon: 'C' },
    { id: 'SPELL', name: 'Spell Token', symbol: 'SPELL', basePrice: 0.00085, icon: '✨' },
    { id: 'FEI', name: 'Fei Protocol', symbol: 'FEI', basePrice: 0.995, icon: 'F' },
    { id: 'TRIBE', name: 'Tribe', symbol: 'TRIBE', basePrice: 0.485, icon: 'T' },
    { id: 'RAY', name: 'Raydium', symbol: 'RAY', basePrice: 0.985, icon: '◈' },
    { id: 'SRM', name: 'Serum', symbol: 'SRM', basePrice: 0.385, icon: 'S' },
    { id: 'TULIP', name: 'Tulip Protocol', symbol: 'TULIP', basePrice: 12.50, icon: '🌷' },
    { id: 'STEP', name: 'Step Finance', symbol: 'STEP', basePrice: 0.085, icon: 'S' },
    { id: 'ORCA', name: 'Orca', symbol: 'ORCA', basePrice: 1.25, icon: '◈' },
    { id: 'GMT', name: 'STEPN', symbol: 'GMT', basePrice: 0.285, icon: 'G' },
    { id: 'GST', name: 'Green Satoshi Token', symbol: 'GST', basePrice: 0.025, icon: 'G' },
    { id: 'PEOPLE', name: 'ConstitutionDAO', symbol: 'PEOPLE', basePrice: 0.045, icon: 'P' },
    { id: 'LOOKS', name: 'LooksRare', symbol: 'LOOKS', basePrice: 0.125, icon: '👀' },
    { id: 'BLUR', name: 'Blur', symbol: 'BLUR', basePrice: 0.385, icon: '◆' },
    { id: 'SUI', name: 'Sui', symbol: 'SUI', basePrice: 0.825, icon: '◈' },
    { id: 'SEI', name: 'Sei', symbol: 'SEI', basePrice: 0.485, icon: 'S' },
    { id: 'BONK', name: 'Bonk', symbol: 'BONK', basePrice: 0.000015, icon: '🐕' },
    { id: 'PEPE', name: 'Pepe', symbol: 'PEPE', basePrice: 0.0000012, icon: '🐸' },
    { id: 'WLD', name: 'Worldcoin', symbol: 'WLD', basePrice: 2.85, icon: '◯' },
    { id: 'TIA', name: 'Celestia', symbol: 'TIA', basePrice: 8.95, icon: '◈' },
    { id: 'JUP', name: 'Jupiter', symbol: 'JUP', basePrice: 0.785, icon: '♃' },
    { id: 'PYTH', name: 'Pyth Network', symbol: 'PYTH', basePrice: 0.425, icon: 'P' },
    { id: 'DYM', name: 'Dymension', symbol: 'DYM', basePrice: 3.25, icon: 'D' },
    { id: 'STRK', name: 'Starknet', symbol: 'STRK', basePrice: 1.15, icon: '◆' },
    { id: 'MANTA', name: 'Manta Network', symbol: 'MANTA', basePrice: 2.45, icon: 'M' },
    { id: 'ALT', name: 'AltLayer', symbol: 'ALT', basePrice: 0.185, icon: 'A' },
    { id: 'PRIME', name: 'Echelon Prime', symbol: 'PRIME', basePrice: 12.50, icon: 'P' },
    { id: 'MAGIC', name: 'Magic', symbol: 'MAGIC', basePrice: 0.685, icon: '✨' },
    { id: 'GMX', name: 'GMX', symbol: 'GMX', basePrice: 48.50, icon: 'G' },
    { id: 'RDNT', name: 'Radiant Capital', symbol: 'RDNT', basePrice: 0.285, icon: 'R' },
    { id: 'JOE', name: 'JoeJoe', symbol: 'JOE', basePrice: 0.485, icon: 'J' },
    { id: 'VELO', name: 'Velodrome', symbol: 'VELO', basePrice: 0.125, icon: 'V' },
    { id: 'HFT', name: 'Hashflow', symbol: 'HFT', basePrice: 0.385, icon: 'H' },
    { id: 'METIS', name: 'Metis', symbol: 'METIS', basePrice: 42.50, icon: 'M' },
    { id: 'BOBA', name: 'Boba Network', symbol: 'BOBA', basePrice: 0.285, icon: 'B' },
    { id: 'GLMR', name: 'Moonbeam', symbol: 'GLMR', basePrice: 0.385, icon: '◈' },
    { id: 'MOVR', name: 'Moonriver', symbol: 'MOVR', basePrice: 12.50, icon: 'M' },
    { id: 'KDA', name: 'Kadena', symbol: 'KDA', basePrice: 0.985, icon: 'K' },

    // Final 50 (151-200)
    { id: 'ROSE', name: 'Oasis Network', symbol: 'ROSE', basePrice: 0.085, icon: '🌹' },
    { id: 'ACA', name: 'Acala', symbol: 'ACA', basePrice: 0.085, icon: 'A' },
    { id: 'CFG', name: 'Centrifuge', symbol: 'CFG', basePrice: 0.485, icon: 'C' },
    { id: 'PHA', name: 'Phala Network', symbol: 'PHA', basePrice: 0.125, icon: 'P' },
    { id: 'LIT', name: 'Litentry', symbol: 'LIT', basePrice: 0.785, icon: 'L' },
    { id: 'CLVCLV', name: 'Clover Finance', symbol: 'CLV', basePrice: 0.065, icon: '🍀' },
    { id: 'ASTR', name: 'Astar', symbol: 'ASTR', basePrice: 0.085, icon: '★' },
    { id: 'SDN', name: 'Shiden', symbol: 'SDN', basePrice: 0.285, icon: 'S' },
    { id: 'KILT', name: 'KILT Protocol', symbol: 'KILT', basePrice: 0.985, icon: 'K' },
    { id: 'BNC', name: 'Bifrost', symbol: 'BNC', basePrice: 0.385, icon: 'B' },
    { id: 'XCM', name: 'CoinMetro', symbol: 'XCM', basePrice: 0.125, icon: 'X' },
    { id: 'TEER', name: 'Integritee', symbol: 'TEER', basePrice: 0.285, icon: 'T' },
    { id: 'KUJI', name: 'Kujira', symbol: 'KUJI', basePrice: 0.685, icon: 'K' },
    { id: 'OSMO', name: 'Osmosis', symbol: 'OSMO', basePrice: 0.585, icon: '◈' },
    { id: 'JUNO', name: 'Juno', symbol: 'JUNO', basePrice: 0.385, icon: 'J' },
    { id: 'SCRT', name: 'Secret', symbol: 'SCRT', basePrice: 0.485, icon: 'S' },
    { id: 'EVMOS', name: 'Evmos', symbol: 'EVMOS', basePrice: 0.125, icon: 'E' },
    { id: 'CRO', name: 'Cronos', symbol: 'CRO', basePrice: 0.085, icon: 'C' },
    { id: 'KLAY', name: 'Klaytn', symbol: 'KLAY', basePrice: 0.185, icon: 'K' },
    { id: 'CTK', name: 'CertiK', symbol: 'CTK', basePrice: 0.685, icon: 'C' },
    { id: 'SFP', name: 'SafePal', symbol: 'SFP', basePrice: 0.485, icon: 'S' },
    { id: 'TWT', name: 'Trust Wallet Token', symbol: 'TWT', basePrice: 0.985, icon: 'T' },
    { id: 'BAKE', name: 'BakerySwap', symbol: 'BAKE', basePrice: 0.285, icon: '🍞' },
    { id: 'BURGER', name: 'BurgerSwap', symbol: 'BURGER', basePrice: 0.485, icon: '🍔' },
    { id: 'ALPACA', name: 'Alpaca Finance', symbol: 'ALPACA', basePrice: 0.285, icon: '🦙' },
    { id: 'XVS', name: 'Venus', symbol: 'XVS', basePrice: 8.50, icon: 'V' },
    { id: 'LINA', name: 'Linear Finance', symbol: 'LINA', basePrice: 0.0085, icon: 'L' },
    { id: 'SFM', name: 'SafeMoon', symbol: 'SFM', basePrice: 0.00025, icon: '🌙' },
    { id: 'C98', name: 'Coin98', symbol: 'C98', basePrice: 0.285, icon: 'C' },
    { id: 'ATA', name: 'Automata', symbol: 'ATA', basePrice: 0.125, icon: 'A' },
    { id: 'PROM', name: 'Prometeus', symbol: 'PROM', basePrice: 8.50, icon: 'P' },
    { id: 'EPX', name: 'Ellipsis', symbol: 'EPX', basePrice: 0.00025, icon: 'E' },
    { id: 'FORTH', name: 'Ampleforth Governance', symbol: 'FORTH', basePrice: 3.85, icon: 'F' },
    { id: 'ELF', name: 'aelf', symbol: 'ELF', basePrice: 0.385, icon: 'E' },
    { id: 'DENT', name: 'Dent', symbol: 'DENT', basePrice: 0.00085, icon: 'D' },
    { id: 'KEY', name: 'SelfKey', symbol: 'KEY', basePrice: 0.0045, icon: 'K' },
    { id: 'OGN', name: 'Origin Protocol', symbol: 'OGN', basePrice: 0.125, icon: 'O' },
    { id: 'REQ', name: 'Request', symbol: 'REQ', basePrice: 0.085, icon: 'R' },
    { id: 'WTC', name: 'Waltonchain', symbol: 'WTC', basePrice: 0.385, icon: 'W' },
    { id: 'DATA', name: 'Streamr', symbol: 'DATA', basePrice: 0.045, icon: 'D' },
    { id: 'POWR', name: 'Power Ledger', symbol: 'POWR', basePrice: 0.285, icon: 'P' },
    { id: 'RCN', name: 'Ripio Credit Network', symbol: 'RCN', basePrice: 0.00085, icon: 'R' },
    { id: 'AMB', name: 'Ambrosus', symbol: 'AMB', basePrice: 0.0085, icon: 'A' },
    { id: 'BLZ', name: 'Bluzelle', symbol: 'BLZ', basePrice: 0.125, icon: 'B' },
    { id: 'EDO', name: 'Eidoo', symbol: 'EDO', basePrice: 0.385, icon: 'E' },
    { id: 'GXS', name: 'GXChain', symbol: 'GXS', basePrice: 0.485, icon: 'G' },
    { id: 'NAV', name: 'NavCoin', symbol: 'NAV', basePrice: 0.085, icon: 'N' },
    { id: 'VIBE', name: 'VIBE', symbol: 'VIBE', basePrice: 0.025, icon: 'V' },
    { id: 'ARDR', name: 'Ardor', symbol: 'ARDR', basePrice: 0.085, icon: 'A' },
    { id: 'NULS', name: 'Nuls', symbol: 'NULS', basePrice: 0.285, icon: 'N' }
];

class CryptoDataManager {
    constructor() {
        this.cryptos = this.initializeCryptos();
        this.priceHistory = {};
        this.trades = [];
        this.useRealData = true; // Toggle for using real API data
        this.apiService = null; // Will be initialized when APIService is available
        this.updateIntervalId = null;
        this.tradeIntervalId = null;
        this.startDataFetching();
    }

    initializeCryptos() {
        return CRYPTOCURRENCIES.map(crypto => ({
            ...crypto,
            price: crypto.basePrice,
            change24h: (Math.random() - 0.5) * 15, // -7.5% to +7.5%
            high24h: crypto.basePrice * (1 + Math.random() * 0.1),
            low24h: crypto.basePrice * (1 - Math.random() * 0.1),
            volume24h: crypto.basePrice * (Math.random() * 1000000 + 500000),
            marketCap: crypto.basePrice * (Math.random() * 10000000 + 5000000),
            circulatingSupply: Math.floor(Math.random() * 1000000000 + 1000000),
            lastUpdate: Date.now()
        }));
    }

    startDataFetching() {
        // Initialize API service if available
        if (window.APIService) {
            this.apiService = new window.APIService();
            console.log('✅ Using real API data from Binance and CoinGecko');
        }

        // Initial data fetch
        this.fetchPrices();

        // Update prices based on data source
        if (this.useRealData && this.apiService) {
            // Update every 30 seconds for real API data
            this.updateIntervalId = setInterval(() => {
                this.fetchPrices();
            }, 30000);
        } else {
            // Update every 2 seconds for simulated data
            this.updateIntervalId = setInterval(() => {
                this.updatePrices();
            }, 2000);
        }

        // Generate trades every 500ms
        this.tradeIntervalId = setInterval(() => {
            this.generateTrade();
        }, 500);
    }

    async fetchPrices() {
        if (!this.useRealData || !this.apiService) {
            this.updatePrices();
            return;
        }

        try {
            const prices = await this.apiService.getAllPrices();

            // Update crypto prices with API data
            this.cryptos.forEach(crypto => {
                const priceData = prices[crypto.symbol];

                if (priceData) {
                    // API returned data for this crypto
                    if (typeof priceData === 'object') {
                        crypto.price = priceData.price;
                        crypto.change24h = priceData.change24h || crypto.change24h;
                        crypto.volume24h = priceData.volume24h || crypto.volume24h;
                        crypto.high24h = priceData.high24h || crypto.high24h;
                        crypto.low24h = priceData.low24h || crypto.low24h;
                    } else {
                        crypto.price = priceData;
                    }
                } else {
                    // No API data, simulate price movement
                    const volatility = crypto.basePrice * 0.001;
                    const change = (Math.random() - 0.5) * volatility;
                    crypto.price = Math.max(crypto.basePrice * 0.5, crypto.price + change);
                    crypto.change24h = ((crypto.price - crypto.basePrice) / crypto.basePrice) * 100;
                }

                // Store price history
                if (!this.priceHistory[crypto.id]) {
                    this.priceHistory[crypto.id] = [];
                }
                this.priceHistory[crypto.id].push({
                    price: crypto.price,
                    timestamp: Date.now()
                });

                // Keep only last 100 prices
                if (this.priceHistory[crypto.id].length > 100) {
                    this.priceHistory[crypto.id].shift();
                }

                crypto.lastUpdate = Date.now();
            });

            console.log('💹 Prices updated from API');
        } catch (error) {
            console.error('Error fetching API prices, using simulation:', error);
            this.updatePrices();
        }
    }

    updatePrices() {
        this.cryptos.forEach(crypto => {
            // Simulate price movement
            const volatility = crypto.basePrice * 0.001; // 0.1% movement
            const change = (Math.random() - 0.5) * volatility;
            crypto.price = Math.max(crypto.basePrice * 0.5, crypto.price + change);

            // Update 24h stats
            crypto.high24h = Math.max(crypto.high24h, crypto.price);
            crypto.low24h = Math.min(crypto.low24h, crypto.price);
            crypto.change24h = ((crypto.price - crypto.basePrice) / crypto.basePrice) * 100;

            // Store price history
            if (!this.priceHistory[crypto.id]) {
                this.priceHistory[crypto.id] = [];
            }
            this.priceHistory[crypto.id].push({
                price: crypto.price,
                timestamp: Date.now()
            });

            // Keep only last 100 prices
            if (this.priceHistory[crypto.id].length > 100) {
                this.priceHistory[crypto.id].shift();
            }

            crypto.lastUpdate = Date.now();
        });
    }

    // Toggle between real and simulated data
    setDataSource(useRealData) {
        this.useRealData = useRealData;

        // Clear existing intervals
        if (this.updateIntervalId) clearInterval(this.updateIntervalId);

        // Restart with new data source
        if (this.useRealData && this.apiService) {
            console.log('🔄 Switched to real API data');
            this.fetchPrices();
            this.updateIntervalId = setInterval(() => {
                this.fetchPrices();
            }, 30000);
        } else {
            console.log('🔄 Switched to simulated data');
            this.updatePrices();
            this.updateIntervalId = setInterval(() => {
                this.updatePrices();
            }, 2000);
        }
    }

    generateTrade() {
        const crypto = this.cryptos[Math.floor(Math.random() * this.cryptos.length)];
        const isBuy = Math.random() > 0.5;
        const amount = Math.random() * 100 + 10;
        const total = amount * crypto.price;

        const trade = {
            id: Date.now() + Math.random(),
            symbol: crypto.symbol,
            name: crypto.name,
            type: isBuy ? 'buy' : 'sell',
            amount: amount,
            price: crypto.price,
            total: total,
            exchange: this.getRandomExchange(),
            timestamp: Date.now()
        };

        this.trades.unshift(trade);

        // Keep only last 500 trades
        if (this.trades.length > 500) {
            this.trades = this.trades.slice(0, 500);
        }
    }

    getRandomExchange() {
        const exchanges = ['Binance', 'Coinbase', 'Kraken', 'KuCoin', 'Bybit', 'OKX'];
        return exchanges[Math.floor(Math.random() * exchanges.length)];
    }

    getCrypto(symbol) {
        return this.cryptos.find(c => c.symbol === symbol);
    }

    getAllCryptos() {
        return this.cryptos;
    }

    getTopCryptos(count = 10) {
        return [...this.cryptos]
            .sort((a, b) => b.marketCap - a.marketCap)
            .slice(0, count);
    }

    getTopGainers(count = 10) {
        return [...this.cryptos]
            .sort((a, b) => b.change24h - a.change24h)
            .slice(0, count);
    }

    getTopLosers(count = 10) {
        return [...this.cryptos]
            .sort((a, b) => a.change24h - b.change24h)
            .slice(0, count);
    }

    getTrades(count = 50) {
        return this.trades.slice(0, count);
    }

    getTradesBySymbol(symbol, count = 50) {
        return this.trades.filter(t => t.symbol === symbol).slice(0, count);
    }

    getPriceHistory(symbol, count = 50) {
        const history = this.priceHistory[symbol] || [];
        return history.slice(-count);
    }

    searchCryptos(query) {
        const lowerQuery = query.toLowerCase();
        return this.cryptos.filter(crypto =>
            crypto.name.toLowerCase().includes(lowerQuery) ||
            crypto.symbol.toLowerCase().includes(lowerQuery)
        );
    }

    // Generate historical data for charts with realistic patterns
    async generateHistoricalData(symbol, timeRange = '1y', interval = '1d') {
        // Try to get real API data first
        if (this.useRealData && this.apiService) {
            try {
                const realData = await this.apiService.getHistoricalData(symbol, timeRange, interval);
                if (realData && realData.length > 0) {
                    console.log(`📊 Using real historical data for ${symbol}`);
                    return realData;
                }
            } catch (error) {
                console.warn(`Could not fetch real data for ${symbol}, using simulated data:`, error);
            }
        }

        // Fall back to simulated data
        return this.generateMockHistoricalData(symbol, timeRange, interval);
    }

    generateMockHistoricalData(symbol, timeRange = '1y', interval = '1d') {
        const crypto = this.getCrypto(symbol);
        if (!crypto) return [];

        const data = [];
        const now = Date.now();

        // Calculate time period and interval
        const { totalMs, intervalMs, dataPoints } = this.calculateTimeParams(timeRange, interval);

        if (dataPoints === 0) return [];

        // Create a realistic price trajectory with trends, cycles, and volatility
        let currentPrice = crypto.basePrice * 0.6; // Start at 60% of current price
        const targetPrice = crypto.basePrice; // End at current price

        // Generate seed for consistent randomization per crypto
        const seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

        for (let i = dataPoints - 1; i >= 0; i--) {
            const timestamp = now - (i * intervalMs);
            const progress = (dataPoints - 1 - i) / (dataPoints - 1); // 0 to 1

            // Overall trend: gradually move from start price to target price
            const trendPrice = currentPrice + ((targetPrice - currentPrice) * progress);

            // Add seasonal/cyclical patterns (simulating market cycles)
            const cycle = Math.sin((progress * Math.PI * 4) + (seed % 100) / 10) * 0.1;

            // Add weekly patterns (weekends typically have lower volume/volatility)
            const date = new Date(timestamp);
            const dayOfWeek = date.getDay();
            const weekendEffect = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.98 : 1.0;

            // Add monthly patterns (beginning/end of month volatility)
            const dayOfMonth = date.getDate();
            const monthEffect = (dayOfMonth <= 5 || dayOfMonth >= 25) ? 1.02 : 1.0;

            // Daily volatility (random walk)
            const dailyChange = (Math.random() - 0.5) * 0.04; // ±2% daily change
            currentPrice = currentPrice * (1 + dailyChange);

            // Combine all factors
            const price = trendPrice * (1 + cycle) * weekendEffect * monthEffect;

            // Occasional "flash crashes" or "pumps" (1% chance each day)
            const randomEvent = Math.random();
            let eventMultiplier = 1;
            if (randomEvent < 0.005) {
                eventMultiplier = 0.85; // 15% flash crash
            } else if (randomEvent > 0.995) {
                eventMultiplier = 1.20; // 20% pump
            }

            const finalPrice = price * eventMultiplier;

            // Calculate OHLC (Open, High, Low, Close)
            const dailyVolatility = finalPrice * 0.03; // 3% intraday range
            const open = finalPrice * (1 + (Math.random() - 0.5) * 0.01);
            const close = finalPrice * (1 + (Math.random() - 0.5) * 0.01);
            const high = Math.max(open, close) + (Math.random() * dailyVolatility);
            const low = Math.min(open, close) - (Math.random() * dailyVolatility);

            // Volume patterns (higher volume on big price movements)
            const priceChangePercent = data.length > 0 ? Math.abs((finalPrice - data[data.length - 1]?.price || finalPrice) / finalPrice) : 0;
            const volumeMultiplier = 1 + (priceChangePercent * 10);
            const baseVolume = crypto.basePrice * (50000 + (Math.random() * 100000));
            const volume = baseVolume * volumeMultiplier * weekendEffect;

            // Format date based on interval
            const dateFormat = this.getDateFormat(interval);
            const formattedDate = this.formatDate(date, dateFormat);

            data.push({
                timestamp,
                date: formattedDate,
                price: finalPrice,
                volume: volume,
                high: high,
                low: low,
                open: open,
                close: close
            });
        }

        return data;
    }

    calculateTimeParams(timeRange, interval) {
        const minute = 60 * 1000;
        const hour = 60 * minute;
        const day = 24 * hour;
        const week = 7 * day;
        const month = 30 * day;
        const year = 365 * day;

        let totalMs = 0;
        let intervalMs = 0;

        // Calculate total time range
        switch(timeRange) {
            case '24h': totalMs = day; break;
            case '7d': totalMs = 7 * day; break;
            case '30d': totalMs = 30 * day; break;
            case '3m': totalMs = 3 * month; break;
            case '6m': totalMs = 6 * month; break;
            case '1y': totalMs = year; break;
            case '2y': totalMs = 2 * year; break;
            case 'all': totalMs = 3 * year; break;
            default: totalMs = year;
        }

        // Calculate interval
        switch(interval) {
            case '1m': intervalMs = minute; break;
            case '5m': intervalMs = 5 * minute; break;
            case '15m': intervalMs = 15 * minute; break;
            case '30m': intervalMs = 30 * minute; break;
            case '1h': intervalMs = hour; break;
            case '4h': intervalMs = 4 * hour; break;
            case '1d': intervalMs = day; break;
            case '1w': intervalMs = week; break;
            case '1M': intervalMs = month; break;
            default: intervalMs = day;
        }

        const dataPoints = Math.floor(totalMs / intervalMs);

        return { totalMs, intervalMs, dataPoints };
    }

    getDateFormat(interval) {
        // Return format type based on interval
        if (['1m', '5m', '15m', '30m'].includes(interval)) return 'time';
        if (['1h', '4h'].includes(interval)) return 'hourly';
        if (interval === '1d') return 'daily';
        if (interval === '1w') return 'weekly';
        if (interval === '1M') return 'monthly';
        return 'daily';
    }

    formatDate(date, format) {
        const options = {
            time: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
            hourly: { month: 'short', day: 'numeric', hour: '2-digit' },
            daily: { month: 'short', day: 'numeric' },
            weekly: { month: 'short', day: 'numeric', year: 'numeric' },
            monthly: { month: 'short', year: 'numeric' }
        };

        return date.toLocaleString('en-US', options[format] || options.daily);
    }

    getAvailableIntervals(timeRange) {
        // Return appropriate intervals for each time range
        const intervals = {
            '24h': [
                { value: '1m', label: '1 Minute' },
                { value: '5m', label: '5 Minutes' },
                { value: '15m', label: '15 Minutes' },
                { value: '30m', label: '30 Minutes' },
                { value: '1h', label: '1 Hour' }
            ],
            '7d': [
                { value: '15m', label: '15 Minutes' },
                { value: '30m', label: '30 Minutes' },
                { value: '1h', label: '1 Hour' },
                { value: '4h', label: '4 Hours' },
                { value: '1d', label: '1 Day' }
            ],
            '30d': [
                { value: '1h', label: '1 Hour' },
                { value: '4h', label: '4 Hours' },
                { value: '1d', label: '1 Day' }
            ],
            '3m': [
                { value: '4h', label: '4 Hours' },
                { value: '1d', label: '1 Day' },
                { value: '1w', label: '1 Week' }
            ],
            '6m': [
                { value: '1d', label: '1 Day' },
                { value: '1w', label: '1 Week' }
            ],
            '1y': [
                { value: '1d', label: '1 Day' },
                { value: '1w', label: '1 Week' },
                { value: '1M', label: '1 Month' }
            ],
            '2y': [
                { value: '1d', label: '1 Day' },
                { value: '1w', label: '1 Week' },
                { value: '1M', label: '1 Month' }
            ],
            'all': [
                { value: '1w', label: '1 Week' },
                { value: '1M', label: '1 Month' }
            ]
        };

        return intervals[timeRange] || intervals['1y'];
    }

    // Generate market statistics
    getMarketStats() {
        const totalMarketCap = this.cryptos.reduce((sum, c) => sum + c.marketCap, 0);
        const totalVolume = this.cryptos.reduce((sum, c) => sum + c.volume24h, 0);
        const avgChange = this.cryptos.reduce((sum, c) => sum + c.change24h, 0) / this.cryptos.length;

        const btcDominance = (this.cryptos.find(c => c.symbol === 'BTC')?.marketCap / totalMarketCap) * 100;

        return {
            totalMarketCap,
            totalVolume,
            avgChange,
            btcDominance,
            totalCoins: this.cryptos.length,
            gainers: this.cryptos.filter(c => c.change24h > 0).length,
            losers: this.cryptos.filter(c => c.change24h < 0).length
        };
    }
}

// Initialize global instance
window.cryptoData = new CryptoDataManager();

console.log('✅ Crypto Data Manager initialized with', CRYPTOCURRENCIES.length, 'cryptocurrencies');