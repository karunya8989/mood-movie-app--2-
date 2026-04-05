require('dotenv').config({ path: './backend/.env' });
const tmdbService = require('./backend/services/tmdbService');
const rec = require('./backend/services/recommendationService');

(async () => {
    try {
        console.log("Testing rec service...");
        const res = await rec.getSmartRecommendations("serious");
        console.log("Success:", !!res);
    } catch(err) {
        console.error("FAIL:", err.message, err.stack);
    }
})();
