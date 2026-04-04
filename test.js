const fetch = require('node-fetch'); // wait, native fetch is in node 18+
fetch('http://localhost:8787/conversation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ session_id: 'forge_session_1', transcript: 'testing' })
}).then(async r => {
  console.log('Status:', r.status);
  console.log('Text:', await r.text());
}).catch(console.error);
