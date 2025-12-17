/*
 * @Date: 2025-12-10 17:20:06
 * @LastEditTime: 2025-12-10 17:33:18
 * @FilePath: /ruoyi/PageTemplate/src/shared/utils/validate.ts
 * @Description: 通用验证工具函数
 */

/**
 * @file validate.ts
 * @description 通用验证工具函数
 * @module shared/utils/validate
 */

const URL_REGEX =
  /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/;
const EMAIL_REGEX =
  /^(([^<>()\]\\.,;:\s@"]+(\.[^<>()\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
const PHONE_REGEX = /^1[3-9]\d{9}$/;
const LOWER_CASE_REGEX = /^[a-z]+$/;
const UPPER_CASE_REGEX = /^[A-Z]+$/;
const ALPHABETS_REGEX = /^[A-Za-z]+$/;
const EXTERNAL_REGEX = /^(https?:|mailto:|tel:)/;

/**
 * 路径匹配器（支持通配符）
 *
 * @description 支持 `*` 匹配单层路径，`**` 匹配多层路径
 * @param pattern - 匹配模式，如 `/api/**` 或 `/user/*`
 * @param path - 待匹配的路径
 * @returns 是否匹配
 *
 * @example
 * ```ts
 * isPathMatch('/api/**', '/api/user/list') // true
 * isPathMatch('/user/*', '/user/123') // true
 * isPathMatch('/user/*', '/user/123/detail') // false
 * ```
 */
export function isPathMatch(pattern: string, path: string): boolean {
  const regexPattern = pattern
    .replace(/\//g, "\\/")
    .replace(/\*\*/g, "__DOUBLE_STAR__")
    .replace(/\*/g, "[^\\/]*")
    .replace(/__DOUBLE_STAR__/g, ".*");
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(path);
}

/**
 * 判断 URL 是否是 HTTP/HTTPS 协议
 *
 * @param url - 待检测的 URL
 * @returns 是否为 HTTP/HTTPS 链接
 *
 * @example
 * ```ts
 * isHttp('http://example.com') // true
 * isHttp('https://example.com') // true
 * isHttp('/api/user') // false
 * ```
 */
export function isHttp(url: string): boolean {
  return url.indexOf("http://") !== -1 || url.indexOf("https://") !== -1;
}

/**
 * 判断路径是否为外部链接
 *
 * @param path - 待检测的路径
 * @returns 是否为外部链接（http/https/mailto/tel）
 *
 * @example
 * ```ts
 * isExternal('https://google.com') // true
 * isExternal('mailto:test@example.com') // true
 * isExternal('/dashboard') // false
 * ```
 */
export function isExternal(path: string): boolean {
  return EXTERNAL_REGEX.test(path);
}

/**
 * 验证 URL 格式是否有效
 *
 * @param url - 待验证的 URL
 * @returns 是否为有效 URL
 *
 * @example
 * ```ts
 * validURL('https://www.example.com') // true
 * validURL('ftp://files.example.com') // true
 * validURL('not-a-url') // false
 * ```
 */
export function validURL(url: string): boolean {
  return URL_REGEX.test(url);
}

/**
 * 验证邮箱格式
 *
 * @param email - 待验证的邮箱地址
 * @returns 是否为有效邮箱
 *
 * @example
 * ```ts
 * validEmail('test@example.com') // true
 * validEmail('invalid-email') // false
 * ```
 */
export function validEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/**
 * 验证手机号格式（中国大陆）
 *
 * @param phone - 待验证的手机号
 * @returns 是否为有效手机号
 *
 * @example
 * ```ts
 * validPhone('13812345678') // true
 * validPhone('12345678901') // false
 * ```
 */
export function validPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

/**
 * 验证是否为纯小写字母
 *
 * @param str - 待验证的字符串
 * @returns 是否为纯小写字母
 */
export function validLowerCase(str: string): boolean {
  return LOWER_CASE_REGEX.test(str);
}

/**
 * 验证是否为纯大写字母
 *
 * @param str - 待验证的字符串
 * @returns 是否为纯大写字母
 */
export function validUpperCase(str: string): boolean {
  return UPPER_CASE_REGEX.test(str);
}

/**
 * 验证是否为纯字母（大小写均可）
 *
 * @param str - 待验证的字符串
 * @returns 是否为纯字母
 */
export function validAlphabets(str: string): boolean {
  return ALPHABETS_REGEX.test(str);
}

/**
 * 判断是否为字符串类型
 *
 * @param value - 待检测的值
 * @returns 是否为字符串
 */
export function isString(value: unknown): value is string {
  return typeof value === "string" || value instanceof String;
}

/**
 * 判断是否为数组类型
 *
 * @param value - 待检测的值
 * @returns 是否为数组
 */
export function isArray<T = unknown>(value: unknown): value is T[] {
  if (typeof Array.isArray === "undefined") {
    return Object.prototype.toString.call(value) === "[object Array]";
  }
  return Array.isArray(value);
}

/**
 * 判断是否为空值（null、undefined、空字符串、空数组、空对象）
 *
 * @param value - 待检测的值
 * @returns 是否为空
 *
 * @example
 * ```ts
 * isEmpty(null) // true
 * isEmpty('') // true
 * isEmpty([]) // true
 * isEmpty({}) // true
 * isEmpty('hello') // false
 * ```
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string" && value.trim() === "") return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (
    typeof value === "object" &&
    value !== null &&
    Object.keys(value).length === 0
  )
    return true;
  return false;
}

/**
 * 判断是否为非空值
 *
 * @param value - 待检测的值
 * @returns 是否为非空
 */
export function isNotEmpty(value: unknown): boolean {
  return !isEmpty(value);
}
