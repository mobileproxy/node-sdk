'use strict';

class ApiError extends Error {
  constructor(message, httpCode = 0, responseBody = null) {
    super(message);
    this.name = 'ApiError';
    this.httpCode = httpCode;
    this.responseBody = responseBody;
  }
}

class AuthenticationError extends ApiError {
  constructor(message, httpCode = 401, responseBody = null) {
    super(message, httpCode, responseBody);
    this.name = 'AuthenticationError';
  }
}

class RateLimitError extends ApiError {
  constructor(message, httpCode = 429, responseBody = null) {
    super(message, httpCode, responseBody);
    this.name = 'RateLimitError';
  }
}

module.exports = { ApiError, AuthenticationError, RateLimitError };
