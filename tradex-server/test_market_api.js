const http = require('http');

console.log('[TEST] Fetching synthetic OHLC dataset for RELIANCE...');

http.get('http://localhost:5000/api/v1/market/ohlc/RELIANCE?interval=5m', (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('[TEST] Response Status Code:', res.statusCode);
    try {
        const parsed = JSON.parse(data);
        if (parsed.error) {
            console.error('[TEST] API returned error:', parsed.error);
            return;
        }

        console.log(`[TEST] Successfully generated ${parsed.length} synthetic OHLC candles.`);
        console.log('\n[TEST] First 2 Oldest Candles:');
        console.log(JSON.stringify(parsed.slice(0, 2), null, 2));

        console.log('\n...');

        console.log('\n[TEST] Last 2 Newest Candles (closest to active price):');
        console.log(JSON.stringify(parsed.slice(-2), null, 2));
    } catch (e) {
      console.error('[TEST] Error parsing JSON:', e.message);
      console.log('Raw output:', data);
    }
  });

}).on('error', (err) => {
  console.error('[TEST] Request Error:', err.message);
});
