# 📈 Stock Market Terminal

A lightweight, interactive **Stock Market Terminal** built using **Flask** and **Yahoo Finance (yfinance)**.  
This web application allows users to search stock tickers, view historical price data, check live prices, and read recent company news — all through a clean and simple interface.

---

## 🚀 Features

### 🔍 Ticker Search
- Search and auto-suggest stock symbols using Yahoo Finance.

### 📊 Historical Stock Data
- View Open, High, Low, Close (OHLC) prices
- Access volume data
- Select custom time periods

### 💹 Live Price Updates
- Displays latest market price
- Shows daily percentage change

### 📰 Latest Company News
- Fetches recent news related to the selected stock

### 🌐 Simple Web Interface
- Clean frontend served using Flask templates
- Lightweight and easy to use

---

## 🧠 Tech Stack

- **Backend:** Python, Flask  
- **Financial Data API:** Yahoo Finance via `yfinance`  
- **Frontend:** HTML, CSS, JavaScript  
- **HTTP Requests:** `requests`

---

## 📦 Installation

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/mrohan2203/stock-market-terminal.git
cd stock-market-terminal
```

### 2️⃣ Create Virtual Environment (Recommended)

```bash
python3 -m venv venv
source venv/bin/activate     # On Windows: venv\Scripts\activate
```

### 3️⃣ Install Dependencies

```bash
pip install flask yfinance requests
```

---

## ▶️ Running the Application

Start the Flask server:

```bash
python app.py
```

Open your browser and go to:

```
http://localhost:8080
```

---

## 📁 Project Structure

```
stock-market-terminal/
│
├── app.py               # Main Flask backend
├── templates/           # HTML templates
├── static/              # CSS, JS, assets
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Route | Description |
|-------|------------|
| `/` | Main homepage |
| `/search_ticker?q=` | Search for stock tickers |
| `/get_stock_data` | Get historical stock data + news |
| `/get_live_price` | Get latest price and daily change |

---

## ⚠️ Disclaimer

This project is for educational and demonstration purposes only.  
It does **not** provide financial advice. Stock market investments involve risk.

---

## 💡 Future Improvements

- Add technical indicators (RSI, MACD, Moving Averages)
- Real-time WebSocket updates
- Caching for faster responses
- Docker support
- Deployment to cloud platforms (Render / Railway / AWS)

---

## 🤝 Contributing

Pull requests are welcome!  
If you'd like to improve the UI, add features, or optimize performance, feel free to fork the repository and submit a PR.

---

## 📜 License

No license currently specified.  
Consider adding an MIT License for open-source usage.
