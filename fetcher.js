const axios = require('axios');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const config = require('./config');

// Initialisation des dossiers
const folders = [
    'classic/full', 'classic/zero', 'classic/one',
    'state/greek/delta_zero', 'state/greek/gamma_zero',
    'state/greek/delta_one', 'state/greek/gamma_one'
];

function initFolders() {
    folders.forEach(f => {
        const dir = path.join(__dirname, f);
        if (!fsSync.existsSync(dir)) {
            fsSync.mkdirSync(dir, { recursive: true });
        }
    });
}

async function saveApiData(url, filePath) {
    try {
        const res = await axios.get(url, { timeout: 4000 });
        await fs.writeFile(filePath, JSON.stringify(res.data, null, 2));
    } catch (e) {
        // Optionnel : console.error(`Erreur fetch: ${url} - ${e.message}`);
    }
}

async function startAutoFetch() {
    initFolders();
    console.log(`[FETCHER] Automatique démarré (${config.FETCH_INTERVAL}ms)`);
    
    setInterval(async () => {
        const tasks = [];

        // Classic (ES_SPX, NQ_NDX x full, zero, one)
        config.CLASSIC_PERIODS.forEach(period => {
            config.TICKERS.forEach(ticker => {
                const url = `https://api.gexbot.com/${ticker}/classic/${period}?key=${config.GEXBOT_KEY}`;
                const file = path.join(__dirname, 'classic', period, `${ticker}.json`);
                tasks.push(saveApiData(url, file));
            });
        });

        // State (Greeks x ES_SPX, NQ_NDX)
        config.STATE_GREEKS.forEach(greek => {
            config.TICKERS.forEach(ticker => {
                const url = `https://api.gexbot.com/${ticker}/state/${greek}?key=${config.GEXBOT_KEY}`;
                const file = path.join(__dirname, 'state', 'greek', greek, `${ticker}.json`);
                tasks.push(saveApiData(url, file));
            });
        });

        await Promise.all(tasks);
        console.log(`[${new Date().toLocaleTimeString()}] ✅ Mise à jour des données terminée.`);
    }, config.FETCH_INTERVAL);
}

module.exports = { startAutoFetch };
