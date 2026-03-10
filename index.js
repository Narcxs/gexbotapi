const express = require('express');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const config = require('./config');
const { startAutoFetch } = require('./fetcher');

const app = express();
const LOCK_FILE = path.join(__dirname, 'token_locks.json');

// --- LOG DES REQUÊTES ---
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.socket.remoteAddress}`);
    next();
});

// --- GESTION DU VERROUILLAGE IP ---
let tokenLocks = {};
if (fsSync.existsSync(LOCK_FILE)) {
    try {
        tokenLocks = JSON.parse(fsSync.readFileSync(LOCK_FILE, 'utf8'));
    } catch (e) {
        tokenLocks = {};
    }
}

const authMiddleware = async (req, res, next) => {
    const token = req.query.token;
    let clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    if (clientIp.includes('::ffff:')) clientIp = clientIp.split(':').reverse()[0];

    if (!token || !config.ALLOWED_TOKENS.includes(token)) {
        console.warn(`[🛑] Accès refusé : Token '${token}' inconnu.`);
        return res.status(401).json({ error: 'Token inconnu ou non autorisé.' });
    }

    if (!tokenLocks[token]) {
        tokenLocks[token] = clientIp;
        await fs.writeFile(LOCK_FILE, JSON.stringify(tokenLocks, null, 2));
        console.log(`[🔐 LOCK] Token '${token}' -> IP: ${clientIp}`);
    } else if (tokenLocks[token] !== clientIp) {
        console.warn(`[🛑] Accès refusé : Token '${token}' est déjà utilisé par ${tokenLocks[token]}`);
        return res.status(403).json({ error: 'Token déjà utilisé par une autre IP.' });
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
