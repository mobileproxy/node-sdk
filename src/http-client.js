'use strict';

const { ApiError, AuthenticationError, RateLimitError } = require('./errors');

class HttpClient {
  /**
   * @param {string} apiToken
   * @param {object} [options]
   * @param {string} [options.baseUrl]
   * @param {number} [options.timeout]
   */
  constructor(apiToken, options = {}) {
    this.apiToken = apiToken;
    this.baseUrl = options.baseUrl || 'https://mobileproxy.space/api.html';
    this.timeout = options.timeout || 60000;
    this.lastRequest = {};
    this.lastResponse = {};
  }

  /**
   * @param {string} command
   * @param {string} [method='GET']
   * @param {object} [params={}]
   * @returns {Promise<object>}
   */
  async request(command, method = 'GET', params = {}) {
    params.command = command;
    const query = new URLSearchParams(params).toString();

    const url = method === 'POST'
      ? `${this.baseUrl}?command=${encodeURIComponent(command)}`
      : `${this.baseUrl}?${query}`;

    const fetchOptions = {
      method,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Accept': 'application/json',
        'User-Agent': 'MobileProxy-Node-SDK/1.0',
      },
      signal: AbortSignal.timeout(this.timeout),
    };

    if (method === 'POST') {
      fetchOptions.headers['Content-Type'] = 'application/x-www-form-urlencoded';
      fetchOptions.body = query;
    }

    this.lastRequest = { command, method, params, url };

    let response;
    try {
      response = await fetch(url, fetchOptions);
    } catch (err) {
      if (err.name === 'TimeoutError' || err.name === 'AbortError') {
        throw new ApiError(`Request timed out after ${this.timeout}ms`);
      }
      throw new ApiError(`Network error: ${err.message}`);
    }

    const text = await response.text();
    let json;

    try {
      json = JSON.parse(text);
    } catch {
      throw new ApiError(`Invalid JSON response: ${text.slice(0, 200)}`, response.status);
    }

    this.lastResponse = {
      httpCode: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      json,
    };

    if (json.error) {
      const msg = json.error;

      if (response.status === 401 || /auth|token/i.test(msg)) {
        throw new AuthenticationError(msg, response.status, json);
      }

      if (response.status === 429 || /too many requests/i.test(msg)) {
        throw new RateLimitError(msg, response.status, json);
      }

      throw new ApiError(msg, response.status, json);
    }

    return json;
  }
}

module.exports = HttpClient;
