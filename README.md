# hao-backprop-test
test project for backprop integration. Do not touch!
- `GET /status` responds `200` with media type `application/json` and no charset; the response body is the exact 15-byte JSON `{"status":"ok"}`.
- Run: `npm install`, `npm start`; under PM2: `pm2 start ecosystem.config.js`, `pm2 logs`.
