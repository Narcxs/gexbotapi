module.exports = {
    // API GexBot
    GEXBOT_KEY: 'HLPC9j1Bfh6c',
    FETCH_INTERVAL: 2000,

    // Tickers et Paramètres
    TICKERS: ['ES_SPX', 'NQ_NDX'],
    CLASSIC_PERIODS: ['full', 'zero', 'one'],
    STATE_GREEKS: ['delta_zero', 'gamma_zero', 'delta_one', 'gamma_one'],

    // Liste des tokens autorisés (sans IP)
    // Le premier utilisateur qui utilise un token le bloque sur son IP.
    ALLOWED_TOKENS: [
        'xg5syRj5qxUTEywb',
        '1W2BMNaop0TFaX2t',
    ],

    PORT: 3000
};
