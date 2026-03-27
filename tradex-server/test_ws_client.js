const { io } = require('socket.io-client');

// Connect to the local server
const socket = io('http://localhost:5000');

socket.on('connect', () => {
    console.log('[TEST] Connected to server ID:', socket.id);
    
    // Test the subscription flow
    console.log('[TEST] Emitting subscribe:symbol for RELIANCE...');
    socket.emit('subscribe:symbol', { symbol: 'RELIANCE' });
});

// Listen for market price updates
socket.on('market:ltp', (data) => {
    console.log(`\n[EVENT] market:ltp received:`);
    console.log(`  Symbol:  ${data.symbol}`);
    console.log(`  LTP:     ₹${data.ltp}`);
    console.log(`  Change:  ₹${data.change} (${data.changePercent}%)`);
    console.log(`  Volume:  ${data.volume}`);
});

// Listen for order book updates
socket.on('market:depth', (data) => {
    const totalLevels = (data.bids?.length || 0) + (data.asks?.length || 0);
    console.log(`[EVENT] market:depth received: ${totalLevels} levels in book.`);
});

socket.on('disconnect', () => {
    console.log('[TEST] Disconnected from server');
});

// Run for 6 seconds then exit to produce artifact
setTimeout(() => {
    console.log('[TEST] Finishing execution after 6 seconds...');
    socket.disconnect();
    process.exit(0);
}, 6000);
