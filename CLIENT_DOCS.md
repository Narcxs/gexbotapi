# 🚀 GexBot Proxy Server - Documentation & Setup

Ce serveur sert de proxy pour l'API GexBot, avec une mise en cache locale et une protection par token liée à l'IP.

---

## 📡 Endpoints API pour les Clients

Tous les endpoints (sauf `/ping`) nécessitent un paramètre `?token=VOTRE_TOKEN` dans l'URL.

### 1. Test de connexion
- **URL :** `GET /ping`
- **Description :** Vérifie si le serveur est en ligne.
- **Réponse :** `pong`

### 2. Données "Classic"
- **URL :** `GET /api/classic/:ticker/:period?token=...`
- **Paramètres :**
  - `:ticker` : `ES` (S&P 500) ou `NQ` (Nasdaq).
  - `:period` : `full`, `zero`, ou `one`.
- **Exemple :** `http://VOTRE_IP:3000/api/classic/ES/zero?token=xg5syRj5qxUTEywb`
http://VOTRE_IP:3000/api/{subscription}/{ES/NQ}/{AGGRAGATION_PERIOD}?token=xg5syRj5qxUTEywb


### 3. Données "State" (Greeks)
- **URL :** `GET /api/state/:greek/:ticker?token=...`
- **Paramètres :**
  - `:greek` : `delta_zero`, `gamma_zero`, `delta_one`, ou `gamma_one`.
  - `:ticker` : `ES` ou `NQ`.
- **Exemple :** `http://VOTRE_IP:3000/api/state/gamma_zero/NQ?token=xg5syRj5qxUTEywb`

---

## 🔒 Sécurité : Verrouillage d'IP (IP Lock)
- Le premier client qui utilise un token valide "verrouille" ce token sur son adresse IP.
- Toute tentative d'accès avec le même token depuis une autre IP sera bloquée (Erreur 403).
- Les verrouillages sont enregistrés dans `token_locks.json`. Pour réinitialiser un token, supprimez sa ligne dans ce fichier.

---

## 🛠️ Installation sur un VPS (Ubuntu/Debian)

### 1. Préparation du système
Mettez à jour le système et installez Node.js :
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Déploiement du projet
Transférez vos fichiers sur le VPS, puis installez les dépendances :
```bash
cd /chemin/vers/votre/projet
npm install
```

### 3. Configuration
Modifiez le fichier `config.js` pour y mettre votre clé API GexBot et vos tokens clients :
```bash
nano config.js
```

### 4. Gestion du processus avec PM2
Pour que le serveur tourne 24h/24 et redémarre en cas de crash :
```bash
sudo npm install -g pm2
pm2 start index.js --name "gexbot-proxy"
pm2 save
pm2 startup
```

### 5. Ouverture du Firewall
Si vous utilisez le port 3000 :
```bash
sudo ufw allow 3000
```

---

## 📋 Commandes utiles
- **Voir les logs :** `pm2 logs gexbot-proxy`
- **Redémarrer :** `pm2 restart gexbot-proxy`
- **Arrêter :** `pm2 stop gexbot-proxy`
