# ⚡ Quick Start Guide - دوري الشهداء

## 🚀 Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Initialize database with sample data
npm run init

# 3. Start the server
npm start

```

## 🌐 Access

- **Main Page**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin.html

## 📋 Features

### For Users:
- ✅ View all matches
- ✅ Predict match results
- ✅ View predictions and actual results
- ✅ Check accuracy statistics

### For Admins:
- ✅ Add/Edit matches
- ✅ Update match results
- ✅ View detailed statistics
- ✅ Track user prediction accuracy

## 🎯 Quick Commands

```bash
# Install dependencies
npm install

# Initialize database with sample data
npm run init

# Start server
npm start

# Start with auto-reload (development)
npm run dev
```

## 📁 Project Structure

```
amjadfootball/
├── index.html              # Main user interface
├── admin.html              # Admin panel
├── server.js               # Backend server
├── script.js               # Frontend JavaScript
├── prediction-module.js    # Prediction system
├── style.css               # Main styles
├── prediction-style.css    # Prediction styles
├── init-data.js            # Database initialization
├── package.json            # Project configuration
└── football_league.db      # SQLite database
```

## 💡 Usage Tips

1. **First Time Setup**: Run `npm run init` to populate database with sample teams and matches
2. **Making Predictions**: Click "توقع النتيجة" button on any match card
3. **Viewing Predictions**: Click "عرض التوقعات" to see all predictions
4. **Admin Operations**: Use admin.html to manage matches and results

## 🐛 Troubleshooting

**Port already in use?**
```javascript
// Change port in server.js
const PORT = process.env.PORT || 3001;
```

**Database not initialized?**
```bash
npm run init
```

**Dependencies error?**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

- Email: amjjjad120@gmail.com
- WhatsApp: +967 738 797 819

---
**Developer**: Amjad Al-Rubaie  
**Yemen - 2025**



