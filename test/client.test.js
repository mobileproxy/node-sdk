const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const MobileProxyClient = require('../src/index');
const { ApiError, AuthenticationError, RateLimitError } = require('../src/errors');
const HttpClient = require('../src/http-client');

describe('MobileProxyClient', () => {
  it('should instantiate with a token', () => {
    const client = new MobileProxyClient('test_token');
    assert.ok(client instanceof MobileProxyClient);
  });

  it('should accept custom options', () => {
    const client = new MobileProxyClient('test_token', {
      timeout: 120000,
      baseUrl: 'https://custom.endpoint/api.html',
    });
    assert.ok(client instanceof MobileProxyClient);
  });

  it('should throw if no token provided', () => {
    assert.throws(() => new MobileProxyClient(''), { message: 'API token is required' });
    assert.throws(() => new MobileProxyClient(), { message: 'API token is required' });
  });

  it('should have empty lastRequest initially', () => {
    const client = new MobileProxyClient('test_token');
    assert.deepStrictEqual(client.getLastRequest(), {});
  });

  it('should have empty lastResponse initially', () => {
    const client = new MobileProxyClient('test_token');
    assert.deepStrictEqual(client.getLastResponse(), {});
  });
});

describe('HttpClient', () => {
  it('should instantiate with defaults', () => {
    const http = new HttpClient('test_token');
    assert.ok(http instanceof HttpClient);
    assert.strictEqual(http.baseUrl, 'https://mobileproxy.space/api.html');
    assert.strictEqual(http.timeout, 60000);
  });

  it('should accept custom baseUrl and timeout', () => {
    const http = new HttpClient('test_token', {
      baseUrl: 'https://custom.api/api.html',
      timeout: 5000,
    });
    assert.strictEqual(http.baseUrl, 'https://custom.api/api.html');
    assert.strictEqual(http.timeout, 5000);
  });
});

describe('Errors', () => {
  it('ApiError carries httpCode and responseBody', () => {
    const body = { error: 'Something went wrong' };
    const err = new ApiError('Test error', 400, body);
    assert.strictEqual(err.message, 'Test error');
    assert.strictEqual(err.httpCode, 400);
    assert.deepStrictEqual(err.responseBody, body);
    assert.strictEqual(err.name, 'ApiError');
  });

  it('AuthenticationError extends ApiError', () => {
    const err = new AuthenticationError('Invalid token');
    assert.ok(err instanceof ApiError);
    assert.strictEqual(err.name, 'AuthenticationError');
    assert.strictEqual(err.httpCode, 401);
  });

  it('RateLimitError extends ApiError', () => {
    const err = new RateLimitError('Too many requests');
    assert.ok(err instanceof ApiError);
    assert.strictEqual(err.name, 'RateLimitError');
    assert.strictEqual(err.httpCode, 429);
  });
});

describe('Named exports', () => {
  it('should export all classes', () => {
    const sdk = require('../src/index');
    assert.ok(sdk.MobileProxyClient);
    assert.ok(sdk.ApiError);
    assert.ok(sdk.AuthenticationError);
    assert.ok(sdk.RateLimitError);
  });

  it('default export should be MobileProxyClient', () => {
    const sdk = require('../src/index');
    assert.strictEqual(sdk, sdk.MobileProxyClient);
  });
});
