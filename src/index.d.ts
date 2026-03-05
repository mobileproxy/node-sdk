declare class ApiError extends Error {
  httpCode: number;
  responseBody: Record<string, any> | null;
  constructor(message: string, httpCode?: number, responseBody?: Record<string, any> | null);
}

declare class AuthenticationError extends ApiError {}
declare class RateLimitError extends ApiError {}

interface ClientOptions {
  baseUrl?: string;
  timeout?: number;
}

interface ChangeEquipmentOptions {
  operator?: string;
  geoId?: number;
  countryId?: number;
  cityId?: number;
  eid?: number;
  addToBlackList?: any;
  checkAfterChange?: any;
  checkSpam?: any;
}

interface AvailableEquipmentOptions {
  equipmentsBackList?: number;
  operatorsBackList?: number;
  showCountNull?: any;
}

interface BuyProxyOptions {
  countryId: number;
  period: number;
  num?: number;
  operator?: string;
  geoId?: number;
  cityId?: number;
  couponCode?: string;
  autoRenewal?: any;
  proxyId?: number;
}

interface EditProxyOptions {
  rebootTime?: number;
  ipAuth?: string;
  comment?: string;
}

interface ChangeIpOptions {
  format?: 'json' | '0';
  userAgent?: string;
}

declare class MobileProxyClient {
  constructor(apiToken: string, options?: ClientOptions);

  // Proxy Information
  getProxyIp(proxyId: number, options?: { checkSpam?: string }): Promise<Record<string, any>>;
  getMyProxy(proxyId?: number): Promise<Record<string, any>>;
  getIpStats(): Promise<Record<string, any>>;

  // Proxy Management
  changeProxyCredentials(proxyId: number, login: string, password: string): Promise<Record<string, any>>;
  rebootProxy(proxyId: number): Promise<Record<string, any>>;
  editProxy(proxyId: number, options?: EditProxyOptions): Promise<Record<string, any>>;

  // Equipment & GEO
  changeEquipment(proxyId: number, options?: ChangeEquipmentOptions): Promise<Record<string, any>>;
  getAvailableEquipment(proxyId: number, options?: AvailableEquipmentOptions): Promise<Record<string, any>>;
  getGeoList(proxyId: number, geoId: number): Promise<Record<string, any>>;
  getOperators(geoId: number): Promise<Record<string, any>>;
  getCountries(onlyAvailable?: string): Promise<Record<string, any>>;
  getCities(): Promise<Record<string, any>>;

  // Blacklist
  getBlackList(proxyId: number): Promise<Record<string, any>>;
  addOperatorToBlackList(proxyId: number, operatorId: number): Promise<Record<string, any>>;
  removeOperatorFromBlackList(proxyId: number, operatorId: number): Promise<Record<string, any>>;
  removeFromBlackList(proxyId: number, blackListId: number, eid: number): Promise<Record<string, any>>;

  // Purchasing & Billing
  buyProxy(options: BuyProxyOptions): Promise<Record<string, any>>;
  refundProxy(proxyId: number): Promise<Record<string, any>>;
  getBalance(): Promise<Record<string, any>>;
  getPrices(countryId: number): Promise<Record<string, any>>;
  getTestProxy(geoId: number, operator: string): Promise<Record<string, any>>;

  // Utilities
  checkEquipmentAvailability(eid: number): Promise<Record<string, any>>;
  viewUrlFromDifferentIps(url: string, countryId: number): Promise<Record<string, any>>;
  getTaskResult(taskId: number): Promise<Record<string, any>>;

  // IP Rotation
  changeIp(proxyKey: string, options?: ChangeIpOptions): Promise<Record<string, any>>;

  // Debug
  getLastRequest(): Record<string, any>;
  getLastResponse(): Record<string, any>;
}

export default MobileProxyClient;
export { MobileProxyClient, ApiError, AuthenticationError, RateLimitError };
