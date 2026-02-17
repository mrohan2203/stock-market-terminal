from flask import Flask, render_template, jsonify, request
import yfinance as yf
import requests

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/search_ticker')
def search_ticker():
    query = request.args.get('q', '')
    if not query:
        return jsonify([])
    
    try:
        # We perform the search on the backend to avoid CORS blocks
        url = f"https://query1.finance.yahoo.com/v1/finance/search?q={query}"
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers)
        data = response.json()
        
        # Filter for equities and return a clean list
        stocks = [
            {"symbol": q["symbol"], "name": q.get("shortname", "")}
            for q in data.get("quotes", []) if q.get("quoteType") == "EQUITY"
        ]
        return jsonify(stocks)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/get_stock_data')
def get_stock_data():
    ticker_symbol = request.args.get('ticker', 'AAPL').upper()
    period = request.args.get('period', '1mo')
    
    try:
        stock = yf.Ticker(ticker_symbol)
        df = stock.history(period=period)
        
        # --- NEWS FIX ---
        # Sometimes .news requires a fresh fetch or returns None
        news_list = stock.news
        if not news_list:
            # Fallback: some versions of yfinance prefer accessing news this way
            news_list = stock.get_news() 
            
        return jsonify({
            "dates": df.index.strftime('%Y-%m-%d').tolist(),
            "open": df['Open'].tolist(),
            "high": df['High'].tolist(),
            "low": df['Low'].tolist(),
            "close": df['Close'].tolist(),
            "volumes": df['Volume'].tolist(),
            "company_name": stock.info.get('longName', ticker_symbol),
            "news": news_list if news_list else [], # Ensure it's a list, not None
        })
    except Exception as e:
        print(f"Backend Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/get_live_price')
def get_live_price():
    ticker = request.args.get('ticker', 'AAPL').upper()
    try:
        stock = yf.Ticker(ticker)
        # Fetch the most recent 1-day history for the most reliable price
        latest_data = stock.history(period='1d')
        
        if not latest_data.empty:
            current_price = latest_data['Close'].iloc[-1]
            # Calculate change from previous close
            prev_close = stock.info.get('previousClose', current_price)
            change = current_price - prev_close
        else:
            # Last resort fallback
            current_price = stock.fast_info.get('last_price', 0)
            change = stock.fast_info.get('day_change', 0)

        return jsonify({
            "price": float(current_price),
            "change": float(change)
        })
    except Exception as e:
        return jsonify({"price": 0, "change": 0, "error": str(e)})

if __name__ == '__main__':
    # Using port 8080 to avoid the macOS AirPlay 403 error
    app.run(debug=True, port=8080)