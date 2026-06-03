import React, { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedCoin, setSelectedCoin] = useState('BTC')
  
  // Starting Portfolio
  const [balance, setBalance] = useState(10000.00)
  const [holdings, setHoldings] = useState({
    BTC: 0.15,
    ETH: 1.2,
    SOL: 8.5,
    ADA: 150.0,
    DOT: 25.0
  })

  // Simulated live coin data
  const [coins, setCoins] = useState({
    BTC: { name: 'Bitcoin', symbol: 'BTC', price: 64250.00, change: 2.4, history: [63800, 63950, 64100, 64050, 64200, 64250] },
    ETH: { name: 'Ethereum', symbol: 'ETH', price: 3450.00, change: -1.2, history: [3520, 3500, 3480, 3490, 3460, 3450] },
    SOL: { name: 'Solana', symbol: 'SOL', price: 145.50, change: 5.8, history: [136, 139, 141, 140, 143, 145.5] },
    ADA: { name: 'Cardano', symbol: 'ADA', price: 0.48, change: 0.5, history: [0.475, 0.478, 0.482, 0.479, 0.481, 0.48] },
    DOT: { name: 'Polkadot', symbol: 'DOT', price: 6.20, change: -2.1, history: [6.38, 6.35, 6.31, 6.28, 6.24, 6.2] }
  })

  // Transaction history log
  const [transactions, setTransactions] = useState([
    { type: 'BUY', coin: 'BTC', amount: 0.05, total: 3200.00, date: '06/02, 10:15 AM' },
    { type: 'BUY', coin: 'SOL', amount: 5.0, total: 700.00, date: '06/02, 02:30 PM' }
  ])

  // Trade form inputs
  const [tradeAmount, setTradeAmount] = useState('')
  const [tradeType, setTradeType] = useState('BUY')

  // Digital clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Simulating market ticks every 4 seconds
  useEffect(() => {
    const market = setInterval(() => {
      setCoins(prevCoins => {
        const nextCoins = { ...prevCoins }
        Object.keys(nextCoins).forEach(symbol => {
          const coin = nextCoins[symbol]
          // Random price flux between -1.5% and +1.5%
          const changePct = (Math.random() * 3 - 1.5) / 100
          const delta = coin.price * changePct
          const nextPrice = Math.max(0.01, parseFloat((coin.price + delta).toFixed(2)))
          const nextHistory = [...coin.history.slice(1), nextPrice]
          
          nextCoins[symbol] = {
            ...coin,
            price: nextPrice,
            change: parseFloat(((nextPrice - coin.history[0]) / coin.history[0] * 100).toFixed(2)),
            history: nextHistory
          }
        })
        return nextCoins
      })
    }, 4000)

    return () => clearInterval(market)
  }, [])

  // Get total portfolio net value
  const getPortfolioValue = () => {
    let total = balance
    Object.keys(holdings).forEach(symbol => {
      total += holdings[symbol] * coins[symbol].price
    })
    return total.toFixed(2)
  }

  // Execute buy/sell transactions
  const handleTrade = (e) => {
    e.preventDefault()
    const amountVal = parseFloat(tradeAmount)
    if (isNaN(amountVal) || amountVal <= 0) return

    const coinPrice = coins[selectedCoin].price
    const totalCost = amountVal * coinPrice

    if (tradeType === 'BUY') {
      if (totalCost > balance) {
        alert('Insufficient cash balance to buy!')
        return
      }
      setBalance(prev => prev - totalCost)
      setHoldings(prev => ({
        ...prev,
        [selectedCoin]: parseFloat((prev[selectedCoin] + amountVal).toFixed(6))
      }))
      setTransactions([
        {
          type: 'BUY',
          coin: selectedCoin,
          amount: amountVal,
          total: totalCost,
          date: currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...transactions
      ])
    } else {
      if (amountVal > holdings[selectedCoin]) {
        alert(`Insufficient ${selectedCoin} holdings to sell!`)
        return
      }
      setBalance(prev => prev + totalCost)
      setHoldings(prev => ({
        ...prev,
        [selectedCoin]: parseFloat((prev[selectedCoin] - amountVal).toFixed(6))
      }))
      setTransactions([
        {
          type: 'SELL',
          coin: selectedCoin,
          amount: amountVal,
          total: totalCost,
          date: currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...transactions
      ])
    }
    setTradeAmount('')
  }

  // Render SVG chart line based on history values
  const renderChart = () => {
    const history = coins[selectedCoin].history
    const maxVal = Math.max(...history)
    const minVal = Math.min(...history)
    const padding = (maxVal - minVal) * 0.1 || 1
    const top = maxVal + padding
    const bottom = Math.max(0, minVal - padding)
    const range = top - bottom

    const width = 500
    const height = 180

    const points = history.map((val, idx) => {
      const x = (idx / (history.length - 1)) * width
      const y = height - ((val - bottom) / range) * height
      return `${x},${y}`
    }).join(' ')

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0"/>
          </linearGradient>
        </defs>
        {/* Fill Area */}
        <polygon 
          points={`0,${height} ${points} ${width},${height}`} 
          fill="url(#chartGradient)"
        />
        {/* Draw main stroke line */}
        <polyline
          fill="none"
          stroke={coins[selectedCoin].change >= 0 ? '#10b981' : '#f43f5e'}
          strokeWidth="3"
          points={points}
        />
      </svg>
    )
  }

  return (
    <div className="crypto-container">
      {/* Header */}
      <header className="crypto-header">
        <div className="brand">
          <div className="brand-logo">A</div>
          <div>
            <h1>ApexCrypto</h1>
            <p className="subtitle">Realtime Market Simulator</p>
          </div>
        </div>
        <div className="clock-widget">
          <div className="clock-time">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="clock-date">
            {currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </header>

      {/* Overview stats block */}
      <div className="portfolio-stats-card glass-card">
        <div className="stat-item">
          <span className="stat-label">Net Asset Value (USD)</span>
          <h2 className="stat-value">${getPortfolioValue()}</h2>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-label">Available Cash</span>
          <h2 className="stat-value cash">${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-label">Simulated Account</span>
          <span className="badge-pro">PRO PLAN</span>
        </div>
      </div>

      {/* Main content split grid */}
      <main className="crypto-grid">
        
        {/* Left pane: Market Watch & Interactive Chart */}
        <div className="left-pane">
          <section className="glass-card coin-list-card">
            <h3>Crypto Assets</h3>
            <div className="coin-list">
              {Object.keys(coins).map(symbol => {
                const coin = coins[symbol]
                const isSelected = selectedCoin === symbol
                return (
                  <div 
                    key={symbol} 
                    className={`coin-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedCoin(symbol)}
                  >
                    <div className="coin-meta">
                      <span className="coin-symbol-badge">{symbol}</span>
                      <div>
                        <h4>{coin.name}</h4>
                        <p className="holding-count">{holdings[symbol]} held</p>
                      </div>
                    </div>
                    <div className="coin-pricing">
                      <span className="coin-price">${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      <span className={`coin-change ${coin.change >= 0 ? 'pos' : 'neg'}`}>
                        {coin.change >= 0 ? '+' : ''}{coin.change}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Render Active Coin Chart */}
          <section className="glass-card chart-card">
            <div className="chart-header">
              <h3>{coins[selectedCoin].name} Price Dynamics</h3>
              <span className={`dynamic-change ${coins[selectedCoin].change >= 0 ? 'pos' : 'neg'}`}>
                {coins[selectedCoin].change >= 0 ? '▲' : '▼'} {coins[selectedCoin].change}% (24h)
              </span>
            </div>
            <div className="chart-wrapper">
              {renderChart()}
            </div>
          </section>
        </div>

        {/* Right pane: Transaction Engine & Logs */}
        <div className="right-pane">
          {/* Quick Trade Form */}
          <section className="glass-card trade-card">
            <h3>Trade Terminal</h3>
            <form onSubmit={handleTrade} className="trade-form">
              <div className="trade-type-selectors">
                <button 
                  type="button" 
                  className={`type-btn ${tradeType === 'BUY' ? 'active-buy' : ''}`}
                  onClick={() => setTradeType('BUY')}
                >
                  Buy {selectedCoin}
                </button>
                <button 
                  type="button" 
                  className={`type-btn ${tradeType === 'SELL' ? 'active-sell' : ''}`}
                  onClick={() => setTradeType('SELL')}
                >
                  Sell {selectedCoin}
                </button>
              </div>

              <div className="input-group">
                <label>Amount to {tradeType === 'BUY' ? 'Buy' : 'Sell'} ({selectedCoin})</label>
                <input 
                  type="number" 
                  step="any"
                  placeholder="0.00" 
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(e.target.value)}
                  className="trade-amount-input"
                />
              </div>

              <div className="estimate-calc">
                <span>Estimated cost:</span>
                <strong>
                  ${((parseFloat(tradeAmount) || 0) * coins[selectedCoin].price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </strong>
              </div>

              <button type="submit" className={`submit-trade-btn ${tradeType === 'BUY' ? 'btn-buy' : 'btn-sell'}`}>
                Confirm {tradeType} Order
              </button>
            </form>
          </section>

          {/* Logs */}
          <section className="glass-card ledger-card">
            <h3>Transaction Ledger</h3>
            <div className="ledger-rows">
              {transactions.map((tx, idx) => (
                <div key={idx} className="ledger-row">
                  <div className="ledger-meta">
                    <span className={`ledger-type-indicator ${tx.type.toLowerCase()}`}>{tx.type}</span>
                    <div>
                      <strong>{tx.amount} {tx.coin}</strong>
                      <p className="ledger-time">{tx.date}</p>
                    </div>
                  </div>
                  <strong className="ledger-total">${tx.total.toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

      </main>
    </div>
  )
}

export default App
