const express = require('express');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const config = require('./config');
const { startAutoFetch } = require('./fetcher');

const app = express();

// --- LOG DES REQUÊTES ---
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.socket.remoteAddress}`);
    next();
});

const authMiddleware = async (req, res, next) => {
    const token = req.query.token;

    if (!token || !config.ALLOWED_TOKENS.includes(token)) {
        console.warn(`[🛑] Accès refusé : Token '${token}' inconnu ou manquant.`);
        return res.status(401).json({ error: 'Token inconnu ou non autorisé.' });
    }

    next();
};

// --- ROUTES ---

// Route de test simple (sans auth)
app.get('/ping', (req, res) => res.send('pong'));

// Routes API avec protection
app.get('/api/classic/:ticker/:period', authMiddleware, async (req, res) => {
    const ticker = req.params.ticker.toUpperCase() === 'ES' ? 'ES_SPX' : (req.params.ticker.toUpperCase() === 'NQ' ? 'NQ_NDX' : req.params.ticker);
    const file = path.join(__dirname, 'classic', req.params.period, `${ticker}.json`);
    sendJson(file, res);
});

app.get('/api/state/:greek/:ticker', authMiddleware, async (req, res) => {
    const ticker = req.params.ticker.toUpperCase() === 'ES' ? 'ES_SPX' : (req.params.ticker.toUpperCase() === 'NQ' ? 'NQ_NDX' : req.params.ticker);
    const file = path.join(__dirname, 'state', 'greek', req.params.greek, `${ticker}.json`);
    sendJson(file, res);
});

async function sendJson(file, res) {
    try {
        const data = await fs.readFile(file, 'utf8');
        res.json(JSON.parse(data));
    } catch (e) {
        res.status(404).json({ error: 'Données indisponibles.' });
    }
}

app.listen(config.PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${config.PORT}`);
    startAutoFetch();
});
