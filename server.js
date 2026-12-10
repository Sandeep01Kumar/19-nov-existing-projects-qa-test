const express = require('express');
const app = express();
const hostname = '127.0.0.1';
const port = 3000;
app.get('/', (req, res) => res.type('text/plain').send('Hello, World!\n'));
app.get('/good-evening', (req, res) => res.type('text/plain').send('Good evening\n'));
// status writes header and body with Node's http methods, not Express helpers
app.get('/status', (req, res) => res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"status":"ok"}'));
app.listen(port, hostname, () => console.log(`Server running at http://${hostname}:${port}/`));
