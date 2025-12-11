import { describe, it, expect } from "vitest";
import {
  isPathMatch,
  isHttp,
  isExternal,
  validURL,
  validEmail,
  validPhone,
  validLowerCase,
  validUpperCase,
  validAlphabets,
  isString,
  isArray,
  isEmpty,
  isNotEmpty,
} from "@/shared/utils/validate";

describe("validate.ts", () => {
  describe("isPathMatch", () => {
    it("应匹配精确路径", () => {
      expect(isPathMatch("/api/user", "/api/user")).toBe(true);
      expect(isPathMatch("/api/user", "/api/users")).toBe(false);
    });

    it("应支持单层通配符 *", () => {
      expect(isPathMatch("/user/*", "/user/123")).toBe(true);
      expect(isPathMatch("/user/*", "/user/abc")).toBe(true);
      expect(isPathMatch("/user/*", "/user/123/detail")).toBe(false);
    });

    it("应支持多层通配符 **", () => {
      expect(isPathMatch("/api/**", "/api/user/list")).toBe(true);
      expect(isPathMatch("/api/**", "/api/a/b/c/d")).toBe(true);
      // /api/** 的正则是 ^\/api\/.*$，需要 /api/ 后有内容
      expect(isPathMatch("/api/**", "/api/")).toBe(true);
    });
  });

  describe("isHttp", () => {
    it("应识别 HTTP/HTTPS 链接", () => {
      expect(isHttp("http://example.com")).toBe(true);
      expect(isHttp("https://example.com")).toBe(true);
      expect(isHttp("/api/user")).toBe(false);
      expect(isHttp("ftp://files.com")).toBe(false);
    });
  });

  describe("isExternal", () => {
    it("应识别外部链接", () => {
      expect(isExternal("https://google.com")).toBe(true);
      expect(isExternal("http://example.com")).toBe(true);
      expect(isExternal("mailto:test@example.com")).toBe(true);
      expect(isExternal("tel:12345678")).toBe(true);
      expect(isExternal("/dashboard")).toBe(false);
    });
  });

  describe("validURL", () => {
    it("应验证有效 URL", () => {
      expect(validURL("https://www.example.com")).toBe(true);
      expect(validURL("http://example.com/path")).toBe(true);
      expect(validURL("ftp://files.example.com")).toBe(true);
      expect(validURL("not-a-url")).toBe(false);
      expect(validURL("example.com")).toBe(false);
    });
  });

  describe("validEmail", () => {
    it("应验证邮箱格式", () => {
      expect(validEmail("test@example.com")).toBe(true);
      expect(validEmail("user.name@domain.org")).toBe(true);
      expect(validEmail("invalid-email")).toBe(false);
      expect(validEmail("@example.com")).toBe(false);
      expect(validEmail("test@")).toBe(false);
    });
  });

  describe("validPhone", () => {
    it("应验证中国大陆手机号", () => {
      expect(validPhone("13812345678")).toBe(true);
      expect(validPhone("15912345678")).toBe(true);
      expect(validPhone("12345678901")).toBe(false);
      expect(validPhone("1381234567")).toBe(false);
      expect(validPhone("138123456789")).toBe(false);
    });
  });

  describe("validLowerCase / validUpperCase / validAlphabets", () => {
    it("应验证纯小写字母", () => {
      expect(validLowerCase("abc")).toBe(true);
      expect(validLowerCase("ABC")).toBe(false);
      expect(validLowerCase("abc123")).toBe(false);
    });

    it("应验证纯大写字母", () => {
      expect(validUpperCase("ABC")).toBe(true);
      expect(validUpperCase("abc")).toBe(false);
      expect(validUpperCase("ABC123")).toBe(false);
    });

    it("应验证纯字母", () => {
      expect(validAlphabets("AbCdEf")).toBe(true);
      expect(validAlphabets("abc123")).toBe(false);
    });
  });

  describe("isString / isArray", () => {
    it("应判断字符串类型", () => {
      expect(isString("hello")).toBe(true);
      expect(isString(new String("hello"))).toBe(true);
      expect(isString(123)).toBe(false);
      expect(isString(null)).toBe(false);
    });

    it("应判断数组类型", () => {
      expect(isArray([1, 2, 3])).toBe(true);
      expect(isArray([])).toBe(true);
      expect(isArray("not array")).toBe(false);
      expect(isArray({ length: 1 })).toBe(false);
    });
  });

  describe("isEmpty / isNotEmpty", () => {
    it("应判断空值", () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty("")).toBe(true);
      expect(isEmpty("   ")).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
      expect(isEmpty("hello")).toBe(false);
      expect(isEmpty([1])).toBe(false);
      expect(isEmpty({ a: 1 })).toBe(false);
      expect(isEmpty(0)).toBe(false);
    });

    it("isNotEmpty 应与 isEmpty 相反", () => {
      expect(isNotEmpty("hello")).toBe(true);
      expect(isNotEmpty(null)).toBe(false);
    });
  });
});
