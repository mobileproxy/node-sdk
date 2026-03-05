/**
 * MobileProxy.Space SDK — Web Scraping with Puppeteer
 *
 * Using mobile proxies for web scraping with automatic IP rotation.
 *
 * Install: npm install @mobileproxy/sdk puppeteer
 * Run: node web-scraping.js
 */

const MobileProxyClient = require('@mobileproxy/sdk');

const client = new MobileProxyClient('YOUR_API_TOKEN');

// Your proxy details (from dashboard)
const PROXY_HOST = 'proxy.mobileproxy.space';
const PROXY_PORT = 12345; // your assigned port
const PROXY_USER = 'your_login';
const PROXY_PASS = 'your_password';
const PROXY_KEY = 'your_proxy_key'; // for IP rotation

const urls = [
  'https://httpbin.org/ip',
  'https://httpbin.org/headers',
  'https://httpbin.org/user-agent',
];

async function scrapeWithRotation() {
  // Using native fetch through proxy via proxy-agent (or use Puppeteer)
  for (let i = 0; i < urls.length; i++) {
    // Rotate IP before each request (no rate limit)
    if (i > 0) {
      await client.changeIp(PROXY_KEY);
      await new Promise((r) => setTimeout(r, 2000)); // wait for modem reconnect
    }

    // Simple fetch example (for proxy support, use undici or proxy-agent)
    console.log(`Fetching: ${urls[i]}`);

    // In real usage, configure your HTTP client with the proxy:
    // proxy: `http://${PROXY_USER}:${PROXY_PASS}@${PROXY_HOST}:${PROXY_PORT}`
  }

  console.log(`Done — scraped ${urls.length} URLs with IP rotation.`);
}

scrapeWithRotation().catch(console.error);
