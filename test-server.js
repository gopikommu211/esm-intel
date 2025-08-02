const http = require('http');

// Test function to check if server is accessible
function testServer(port) {
  const options = {
    hostname: 'localhost',
    port: port,
    path: '/',
    method: 'GET',
    timeout: 5000
  };

  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      console.log(`✅ Server is accessible on port ${port}`);
      console.log(`Status: ${res.statusCode}`);
      console.log(`Headers:`, res.headers);
      console.log(`🌐 Open in browser: http://localhost:${port}`);
      resolve(true);
    });

    req.on('error', (error) => {
      console.log(`❌ Cannot connect to port ${port}:`, error.message);
      resolve(false);
    });

    req.on('timeout', () => {
      console.log(`⏰ Connection to port ${port} timed out`);
      req.destroy();
      resolve(false);
    });

    req.setTimeout(5000);
    req.end();
  });
}

// Test multiple ports
async function testPorts() {
  console.log('🔍 Testing ESM Intel server accessibility...\n');
  
  const ports = [3001, 3002, 3000, 8080];
  let foundWorking = false;
  
  for (const port of ports) {
    console.log(`Testing port ${port}...`);
    const isWorking = await testServer(port);
    if (isWorking) {
      foundWorking = true;
      console.log(`\n🎉 ESM Intel is running on port ${port}!`);
      console.log(`📊 Test the API: http://localhost:${port}/api/esm/test-all`);
      console.log(`📈 Dashboard: http://localhost:${port}/dashboard`);
      break;
    }
    console.log('');
  }
  
  if (!foundWorking) {
    console.log('❌ No working server found. Please start the server:');
    console.log('   npm run dev');
    console.log('   or');
    console.log('   PORT=3002 npx next dev');
  }
}

testPorts();