const tickerInput = document.getElementById('tickerInput');
const suggestionBox = document.getElementById('suggestionBox');

// 1. UTILITY: Debounce for search
function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => { func.apply(this, args); }, timeout);
    };
}

// 2. SEARCH: Backend Proxy Search (Resolves CORS)
async function fetchSuggestions(query) {
    if (query.length < 1) { 
        suggestionBox.style.display = 'none'; 
        return; 
    }
    try {
        const response = await fetch(`/search_ticker?q=${query}`);
        const stocks = await response.json();
        
        suggestionBox.innerHTML = '';
        if (stocks.length > 0) {
            stocks.forEach(stock => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.innerHTML = `
                    <b style="color:#38bdf8">${stock.symbol}</b> 
                    <span style="color:#94a3b8; font-size:0.8rem; margin-left:10px;">${stock.name}</span>
                `;
                item.onclick = () => {
                    tickerInput.value = stock.symbol;
                    suggestionBox.style.display = 'none';
                    updateDashboard(); 
                };
                suggestionBox.appendChild(item);
            });
            suggestionBox.style.display = 'block';
        } else {
            suggestionBox.style.display = 'none';
        }
    } catch (err) {
        console.error("Proxy search failed:", err);
    }
}

// 3. MATH: Simple Moving Average calculation
function calculateSMA(data, window) {
    if (!data) return [];
    let sma = [];
    for (let i = 0; i < data.length; i++) {
        if (i < window - 1) {
            sma.push(null);
        } else {
            const slice = data.slice(i - window + 1, i + 1);
            const sum = slice.reduce((a, b) => a + b, 0);
            sma.push(sum / window);
        }
    }
    return sma;
}

// 4. MAIN: Synchronized dashboard update
async function updateDashboard() {
    const ticker = tickerInput.value.toUpperCase();
    const period = document.getElementById('periodSelect').value;

    if (!ticker) return;

    try {
        const response = await fetch(`/get_stock_data?ticker=${ticker}&period=${period}`);
        const data = await response.json();
        
        if (data.error) {
            console.error("Backend Error:", data.error);
            return;
        }

        renderMainChart(data, ticker);
        renderNewsSidebar(data.news); 
        updateLivePrice(ticker);

    } catch (err) {
        console.error("Dashboard update failed:", err);
    }
}

// 5. CHART: Plotly rendering
function renderMainChart(data, ticker) {
    const companyName = data.company_name || ticker;
    const priceSMA = calculateSMA(data.close, 20);
    const volumeSMA = calculateSMA(data.volumes, 20);

    const ohlcTrace = {
        x: data.dates, open: data.open, high: data.high, low: data.low, close: data.close,
        type: 'candlestick', name: 'Price',
        increasing: { line: { color: '#10b981' } },
        decreasing: { line: { color: '#ef4444' } }
    };

    const priceSMATrace = {
        x: data.dates, y: priceSMA, type: 'scatter', mode: 'lines', name: 'Price SMA',
        line: { color: '#fbbf24', width: 2, dash: 'dot' }
    };

    const volumeTrace = {
        x: data.dates, y: data.volumes, type: 'scatter', mode: 'lines', name: 'Volume',
        yaxis: 'y2', line: { color: 'rgba(148, 163, 184, 0.4)', width: 1.5 },
        fill: 'tozeroy', fillcolor: 'rgba(148, 163, 184, 0.1)'
    };

    const volumeSMATrace = {
        x: data.dates, y: volumeSMA, type: 'scatter', mode: 'lines', name: 'Vol SMA',
        yaxis: 'y2', line: { color: 'rgba(56, 189, 248, 0.6)', width: 2 }
    };

    const layout = {
        title: {
            text: `${companyName} (${ticker})`,
            font: { family: 'Inter, sans-serif', size: 18, color: '#38bdf8' },
            x: 0.05, y: 0.95
        },
        hovermode: 'x unified',
        paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
        margin: { t: 80, r: 50, l: 60, b: 40 },
        xaxis: { gridcolor: 'rgba(255,255,255,0.05)', rangeslider: { visible: false } },
        yaxis: { gridcolor: 'rgba(255,255,255,0.05)', tickprefix: '$', domain: [0.35, 1] },
        yaxis2: { showgrid: false, domain: [0, 0.25], anchor: 'x', overlaying: 'y', side: 'right', showticklabels: false }
    };

    Plotly.newPlot('chart', [ohlcTrace, priceSMATrace, volumeTrace, volumeSMATrace], layout, {responsive: true});
}

// 6. NEWS: Fixed mapping for nested 'content' objects
function renderNewsSidebar(newsArray) {
    const newsFeed = document.getElementById('news-feed');
    
    if (!newsArray || !Array.isArray(newsArray) || newsArray.length === 0) {
        newsFeed.innerHTML = '<p class="placeholder-text">No recent news available.</p>';
        return;
    }

    newsFeed.innerHTML = newsArray.slice(0, 8).map(article => {
        // FIXED: Access nested 'content' fields based on your console log
        const content = article.content || {};
        const title = content.title || article.title || 'Headline Unavailable';
        
        // Handle nested publisher name
        const publisher = (content.provider && content.provider.displayName) 
                        || article.publisher 
                        || 'Finance News';
        
        // Handle date strings or timestamps
        const rawDate = content.pubDate || article.providerPublishTime || article.publishDate;
        const dateStr = rawDate ? new Date(rawDate).toLocaleDateString() : 'Recent';
        
        // Handle nested canonical link
        const link = (content.clickThroughUrl && content.clickThroughUrl.url) 
                   || article.link 
                   || '#';

        return `
            <div class="news-card">
                <a href="${link}" target="_blank" rel="noopener">
                    ${title}
                </a>
                <span class="news-date">${dateStr} | ${publisher}</span>
            </div>
        `;
    }).join('');
}

// 7. BADGE: Live price polling
async function updateLivePrice(ticker) {
    if (!ticker) return;
    try {
        const response = await fetch(`/get_live_price?ticker=${ticker}`);
        const data = await response.json();
        
        if (data && data.price > 0) {
            document.getElementById('tickerDisplay').innerText = ticker;
            document.getElementById('livePrice').innerText = `$${data.price.toFixed(2)}`;
            const changeEl = document.getElementById('priceChange');
            const prefix = data.change >= 0 ? '+' : '';
            changeEl.innerText = `(${prefix}${data.change.toFixed(2)})`;
            changeEl.className = data.change >= 0 ? 'price-up' : 'price-down';
        }
    } catch (err) {
        console.warn("Live Poll failed:", err);
    }
}

// 8. EVENTS
document.getElementById('periodSelect').addEventListener('change', updateDashboard);
tickerInput.addEventListener('input', debounce((e) => fetchSuggestions(e.target.value)));

document.addEventListener('click', (e) => { 
    if (!tickerInput.contains(e.target) && !suggestionBox.contains(e.target)) 
        suggestionBox.style.display = 'none'; 
});

document.addEventListener('DOMContentLoaded', () => {
    tickerInput.value = ''; 
    document.getElementById('periodSelect').selectedIndex = 0;
});