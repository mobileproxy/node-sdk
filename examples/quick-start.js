/**
 * MobileProxy.Space SDK — Quick Start
 *
 * Get your API token from: https://mobileproxy.space/en/user.html
 *
 * Run: node quick-start.js
 */

const MobileProxyClient = require('@mobileproxy/sdk');

const client = new MobileProxyClient('YOUR_API_TOKEN');

async function main() {
  try {
    // Check account balance
    const balance = await client.getBalance();
    console.log('Balance:', balance.balance);

    // List your active proxies
    const proxies = await client.getMyProxy();
    console.log('Active proxies:', proxies);

    // Get the current IP of a specific proxy
    const ip = await client.getProxyIp(12345);
    console.log('Current IP:', ip.ip);

    // Change IP (no rate limit on this endpoint)
    const result = await client.changeIp('your_proxy_key_here');
    console.log('New IP:', result);
  } catch (err) {
    if (err.name === 'RateLimitError') {
      console.log('Rate limited — wait and retry.');
    } else {
      console.error(`API error: ${err.message} (HTTP ${err.httpCode})`);
    }
  }
}

main();
