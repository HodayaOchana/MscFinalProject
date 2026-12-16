# BookBridge

A social reading platform connected to the public libraries of Jerusalem and Tel Aviv-Yafo, with two AI models.
MSc graduation project - Hadar Ochana (model 1) and Hodaya Ochana (model 2). Live site: https://bookbridge-eta.vercel.app

- **Model 1 - hybrid recommender:** `hybrid/hybrid-recommender.js` (EASE + ALS in `CF/`, content-based in `CBF/`), evaluated by `hybrid/evaluate.js`, retrained nightly by `CF/retrain.js`.
- **Model 2 - the chatbot "Ask BookBridge":** `server/chat.js` and its 16 tools in `server/chat-tools.js`, evaluated by `server/eval-*.js`.
- **The site:** `web/` (Next.js). The API server: `server/server.js`.

Evaluation results are in `data/`. Where each number in the reports comes from, including numbers from earlier
development stages that are kept in the git history: [`docs/results-history.md`](docs/results-history.md).

Installation and running: appendix A of the reports. Unit tests: `npm test`.
