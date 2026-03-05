'use strict';

const HttpClient = require('./http-client');
const { ApiError } = require('./errors');

/**
 * MobileProxy.Space API Client
 *
 * Official Node.js SDK for interacting with the MobileProxy.Space API.
 * Provides private mobile proxies on real GSM devices across 52 countries.
 *
 * @see https://mobileproxy.space/api.html
 */
class MobileProxyClient {
  /**
   * Create a new MobileProxy.Space API client.
   *
   * @param {string} apiToken - Your API token (find it in your dashboard)
   * @param {object} [options]
   * @param {string} [options.baseUrl] - API endpoint override
   * @param {number} [options.timeout] - Request timeout in ms (default: 60000)
   */
  constructor(apiToken, options = {}) {
    if (!apiToken) throw new Error('API token is required');
    this.http = new HttpClient(apiToken, options);
  }

  // ──────────────────────────────────────────────
  //  Proxy Information
  // ──────────────────────────────────────────────

  /**
   * Get the current IP address of a proxy.
   * @param {number} proxyId
   * @param {object} [options]
   * @param {string} [options.checkSpam] - Pass "1" to check IP against spam databases
   * @returns {Promise<object>}
   */
  async getProxyIp(proxyId, options = {}) {
    const params = { proxy_id: proxyId };
    if (options.checkSpam != null) params.check_spam = options.checkSpam;
    return this.http.request('proxy_ip', 'GET', params);
  }

  /**
   * Get a list of your active proxies.
   * @param {number} [proxyId] - Filter by specific proxy ID, or omit for all
   * @returns {Promise<object>}
   */
  async getMyProxy(proxyId) {
    const params = {};
    if (proxyId != null) params.proxy_id = proxyId;
    return this.http.request('get_my_proxy', 'GET', params);
  }

  /**
   * Get IP address statistics by GEO.
   * @returns {Promise<object>}
   */
  async getIpStats() {
    return this.http.request('get_ipstat');
  }

  // ──────────────────────────────────────────────
  //  Proxy Management
  // ──────────────────────────────────────────────

  /**
   * Change the login and password of a proxy.
   * @param {number} proxyId
   * @param {string} login
   * @param {string} password
   * @returns {Promise<object>}
   */
  async changeProxyCredentials(proxyId, login, password) {
    return this.http.request('change_proxy_login_password', 'GET', {
      proxy_id: proxyId,
      proxy_login: login,
      proxy_pass: password,
    });
  }

  /**
   * Restart a proxy (reboot the modem).
   * @param {number} proxyId
   * @returns {Promise<object>}
   */
  async rebootProxy(proxyId) {
    return this.http.request('reboot_proxy', 'GET', { proxy_id: proxyId });
  }

  /**
   * Change existing proxy settings.
   * @param {number} proxyId
   * @param {object} [options]
   * @param {number} [options.rebootTime] - Auto-reboot interval in minutes (0 = disabled)
   * @param {string} [options.ipAuth] - Authorized IP address (empty to disable)
   * @param {string} [options.comment] - Comment / label
   * @returns {Promise<object>}
   */
  async editProxy(proxyId, options = {}) {
    const params = { proxy_id: proxyId };
    if (options.rebootTime != null) params.proxy_reboot_time = options.rebootTime;
    if (options.ipAuth != null) params.proxy_ipauth = options.ipAuth;
    if (options.comment != null) params.proxy_comment = options.comment;
    return this.http.request('edit_proxy', 'GET', params);
  }

  // ──────────────────────────────────────────────
  //  Equipment & GEO
  // ──────────────────────────────────────────────

  /**
   * Change proxy equipment (modem/SIM).
   * @param {number} proxyId
   * @param {object} [options]
   * @param {string} [options.operator] - Target operator name
   * @param {number} [options.geoId] - GEO ID
   * @param {number} [options.countryId] - Country ID
   * @param {number} [options.cityId] - City ID
   * @param {number} [options.eid] - Equipment ID
   * @param {*} [options.addToBlackList] - Add current equipment to blacklist
   * @param {*} [options.checkAfterChange] - Check IP after change
   * @param {*} [options.checkSpam] - Check spam after change
   * @returns {Promise<object>}
   */
  async changeEquipment(proxyId, options = {}) {
    const params = { proxy_id: proxyId };
    const mapping = {
      operator: 'operator',
      geoId: 'geoid',
      countryId: 'id_country',
      cityId: 'id_city',
      eid: 'eid',
      addToBlackList: 'add_to_black_list',
      checkAfterChange: 'check_after_change',
      checkSpam: 'check_spam',
    };
    for (const [jsKey, apiKey] of Object.entries(mapping)) {
      if (options[jsKey] != null) params[apiKey] = options[jsKey];
    }
    return this.http.request('change_equipment', 'GET', params);
  }

  /**
   * Get available equipment grouped by GEO and operator.
   * @param {number} proxyId
   * @param {object} [options]
   * @param {number} [options.equipmentsBackList] - Exclude equipment IDs
   * @param {number} [options.operatorsBackList] - Exclude operator IDs
   * @param {*} [options.showCountNull] - Show items with 0 count
   * @returns {Promise<object>}
   */
  async getAvailableEquipment(proxyId, options = {}) {
    const params = { proxy_id: proxyId };
    if (options.equipmentsBackList != null) params.equipments_back_list = options.equipmentsBackList;
    if (options.operatorsBackList != null) params.operators_back_list = options.operatorsBackList;
    if (options.showCountNull != null) params.show_count_null = options.showCountNull;
    return this.http.request('get_geo_operator_list', 'GET', params);
  }

  /**
   * Get list of available GEOs for a proxy.
   * @param {number} proxyId
   * @param {number} geoId
   * @returns {Promise<object>}
   */
  async getGeoList(proxyId, geoId) {
    return this.http.request('get_geo_list', 'GET', { proxy_id: proxyId, geoid: geoId });
  }

  /**
   * Get list of operators for a GEO.
   * @param {number} geoId
   * @returns {Promise<object>}
   */
  async getOperators(geoId) {
    return this.http.request('get_operators_list', 'GET', { geoid: geoId });
  }

  /**
   * Get list of countries.
   * @param {string} [onlyAvailable] - Filter to only available countries
   * @returns {Promise<object>}
   */
  async getCountries(onlyAvailable) {
    const params = {};
    if (onlyAvailable != null) params.only_avaliable = onlyAvailable;
    return this.http.request('get_id_country', 'GET', params);
  }

  /**
   * Get list of cities.
   * @returns {Promise<object>}
   */
  async getCities() {
    return this.http.request('get_id_city');
  }

  // ──────────────────────────────────────────────
  //  Blacklist Management
  // ──────────────────────────────────────────────

  /**
   * Get the blacklist of equipment and operators for a proxy.
   * @param {number} proxyId
   * @returns {Promise<object>}
   */
  async getBlackList(proxyId) {
    return this.http.request('get_black_list', 'GET', { proxy_id: proxyId });
  }

  /**
   * Add an operator to the blacklist.
   * @param {number} proxyId
   * @param {number} operatorId
   * @returns {Promise<object>}
   */
  async addOperatorToBlackList(proxyId, operatorId) {
    return this.http.request('add_operator_to_black_list', 'GET', {
      proxy_id: proxyId,
      operator_id: operatorId,
    });
  }

  /**
   * Remove an operator from the blacklist.
   * @param {number} proxyId
   * @param {number} operatorId
   * @returns {Promise<object>}
   */
  async removeOperatorFromBlackList(proxyId, operatorId) {
    return this.http.request('remove_operator_black_list', 'GET', {
      proxy_id: proxyId,
      operator_id: operatorId,
    });
  }

  /**
   * Remove an entry from the equipment blacklist.
   * @param {number} proxyId
   * @param {number} blackListId
   * @param {number} eid
   * @returns {Promise<object>}
   */
  async removeFromBlackList(proxyId, blackListId, eid) {
    return this.http.request('remove_black_list', 'GET', {
      proxy_id: proxyId,
      black_list_id: blackListId,
      eid,
    });
  }

  // ──────────────────────────────────────────────
  //  Purchasing & Billing
  // ──────────────────────────────────────────────

  /**
   * Purchase a proxy.
   * @param {object} options
   * @param {number} options.countryId - Country ID
   * @param {number} options.period - Rental period in days
   * @param {number} [options.num] - Number of proxies (default: 1)
   * @param {string} [options.operator] - Preferred operator
   * @param {number} [options.geoId] - GEO ID
   * @param {number} [options.cityId] - City ID
   * @param {string} [options.couponCode] - Discount coupon code
   * @param {*} [options.autoRenewal] - Enable auto-renewal
   * @param {number} [options.proxyId] - Extend an existing proxy
   * @returns {Promise<object>}
   */
  async buyProxy(options) {
    const params = {};
    const mapping = {
      countryId: 'id_country',
      period: 'period',
      num: 'num',
      operator: 'operator',
      geoId: 'geoid',
      cityId: 'id_city',
      couponCode: 'coupons_code',
      autoRenewal: 'auto_renewal',
      proxyId: 'proxy_id',
    };
    for (const [jsKey, apiKey] of Object.entries(mapping)) {
      if (options[jsKey] != null) params[apiKey] = options[jsKey];
    }
    return this.http.request('buyproxy', 'GET', params);
  }

  /**
   * Refund a proxy.
   * @param {number} proxyId
   * @returns {Promise<object>}
   */
  async refundProxy(proxyId) {
    return this.http.request('refund_proxy', 'GET', { proxy_id: proxyId });
  }

  /**
   * Get your account balance.
   * @returns {Promise<object>}
   */
  async getBalance() {
    return this.http.request('get_balance');
  }

  /**
   * Get proxy prices for a country.
   * @param {number} countryId
   * @returns {Promise<object>}
   */
  async getPrices(countryId) {
    return this.http.request('get_price', 'GET', { id_country: countryId });
  }

  /**
   * Get a free 2-hour test proxy.
   * @param {number} geoId
   * @param {string} operator
   * @returns {Promise<object>}
   */
  async getTestProxy(geoId, operator) {
    return this.http.request('get_test_proxy', 'GET', { geoid: geoId, operator });
  }

  // ──────────────────────────────────────────────
  //  Utilities
  // ──────────────────────────────────────────────

  /**
   * Check if a specific equipment is available.
   * @param {number} eid
   * @returns {Promise<object>}
   */
  async checkEquipmentAvailability(eid) {
    return this.http.request('eid_avaliable', 'GET', { eid });
  }

  /**
   * View a URL from different IPs (anti-cloaking tool).
   * @param {string} url
   * @param {number} countryId
   * @returns {Promise<object>}
   */
  async viewUrlFromDifferentIps(url, countryId) {
    return this.http.request('see_the_url_from_different_IPs', 'POST', {
      url,
      id_country: countryId,
    });
  }

  /**
   * Get the result of an async task.
   * @param {number} taskId
   * @returns {Promise<object>}
   */
  async getTaskResult(taskId) {
    return this.http.request('tasks', 'GET', { tasks_id: taskId });
  }

  // ──────────────────────────────────────────────
  //  IP Rotation (via changeip.mobileproxy.space)
  // ──────────────────────────────────────────────

  /**
   * Change proxy IP address using the dedicated rotation endpoint.
   * This method uses a separate endpoint with NO rate limit.
   *
   * @param {string} proxyKey - Proxy key from your dashboard
   * @param {object} [options]
   * @param {string} [options.format='json'] - Response format: 'json' or '0'
   * @param {string} [options.userAgent] - Custom User-Agent header
   * @returns {Promise<object>}
   */
  async changeIp(proxyKey, options = {}) {
    const format = options.format || 'json';
    const userAgent = options.userAgent || 'MobileProxy-Node-SDK/1.0';

    const url = `https://changeip.mobileproxy.space/?${new URLSearchParams({
      proxy_key: proxyKey,
      format,
    })}`;

    const response = await fetch(url, {
      headers: { 'User-Agent': userAgent },
      signal: AbortSignal.timeout(30000),
    });

    const text = await response.text();

    if (format === 'json') {
      try {
        return JSON.parse(text);
      } catch {
        return { response: text };
      }
    }

    return { response: text };
  }

  // ──────────────────────────────────────────────
  //  Debug
  // ──────────────────────────────────────────────

  /** Get the last HTTP request details. */
  getLastRequest() {
    return this.http.lastRequest;
  }

  /** Get the last HTTP response details. */
  getLastResponse() {
    return this.http.lastResponse;
  }
}

module.exports = MobileProxyClient;
