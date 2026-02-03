import { describe, it, expect } from 'vitest';
import { cleanUrl, CleanUrlResult } from '../../src/utils/cleanUrl.js';

const defaultFilters = ['fbclid', 'gclid', 'msclkid', 'xmt'];

describe('cleanUrl', () => {
  describe('Basic URL Cleaning', () => {
    it('should return cleaned URL without any tracking parameters', () => {
      const result = cleanUrl('https://example.com/page?valid=1', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/page?valid=1');
      expect(result.removedParams).toEqual([]);
    });

    it('should preserve non-tracking query parameters', () => {
      const result = cleanUrl(
        'https://example.com/search?q=test&page=2&sort=asc',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe(
        'https://example.com/search?q=test&page=2&sort=asc'
      );
    });

    it('should handle URLs without query parameters', () => {
      const result = cleanUrl('https://example.com/page', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/page');
    });

    it('should handle URLs with only tracking parameters', () => {
      const result = cleanUrl('https://example.com/?utm_source=google', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle multiple tracking parameters', () => {
      const result = cleanUrl(
        'https://example.com/?utm_source=google&fbclid=abc&valid=1&gclid=xyz',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/?valid=1');
      expect(result.removedParams).toContain('utm_source');
      expect(result.removedParams).toContain('fbclid');
      expect(result.removedParams).toContain('gclid');
    });

    it('should preserve URL fragments (#hash)', () => {
      const result = cleanUrl(
        'https://example.com/page?utm_source=google#section1',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/page#section1');
    });

    it('should preserve URL path', () => {
      const result = cleanUrl(
        'https://example.com/path/to/page?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/path/to/page');
    });
  });

  describe('UTM Parameter Removal', () => {
    it('should remove utm_source', () => {
      const result = cleanUrl('https://example.com/?utm_source=google', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
      expect(result.cleanedUrl).not.toContain('utm_source');
    });

    it('should remove utm_medium', () => {
      const result = cleanUrl('https://example.com/?utm_medium=cpc', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('utm_medium');
    });

    it('should remove utm_campaign', () => {
      const result = cleanUrl('https://example.com/?utm_campaign=summer_sale', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('utm_campaign');
    });

    it('should remove utm_term', () => {
      const result = cleanUrl('https://example.com/?utm_term=running+shoes', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('utm_term');
    });

    it('should remove utm_content', () => {
      const result = cleanUrl('https://example.com/?utm_content=banner_ad', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('utm_content');
    });

    it('should handle case-insensitive utm_* (UTM_SOURCE)', () => {
      const result = cleanUrl('https://example.com/?UTM_SOURCE=test', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('UTM_SOURCE');
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle mixed case utm parameters', () => {
      const result = cleanUrl('https://example.com/?Utm_Medium=test', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('Utm_Medium');
    });

    it('should remove custom utm_ parameters (utm_custom)', () => {
      const result = cleanUrl('https://example.com/?utm_custom=value', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('utm_custom');
    });

    it('should remove all standard utm parameters at once', () => {
      const result = cleanUrl(
        'https://example.com/?utm_source=g&utm_medium=c&utm_campaign=s&utm_term=t&utm_content=b',
        { filterNames: defaultFilters }
      );
      expect(result.removedParams).toHaveLength(5);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });
  });

  describe('Named Filter Removal', () => {
    it('should remove fbclid parameter', () => {
      const result = cleanUrl(
        'https://example.com/?fbclid=IwAR3abc123',
        { filterNames: defaultFilters }
      );
      expect(result.removedParams).toContain('fbclid');
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should remove gclid parameter', () => {
      const result = cleanUrl('https://example.com/?gclid=abc123xyz', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('gclid');
    });

    it('should remove msclkid parameter', () => {
      const result = cleanUrl('https://example.com/?msclkid=ms123', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('msclkid');
    });

    it('should remove xmt (Threads) parameter', () => {
      const result = cleanUrl('https://example.com/?xmt=threads123', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('xmt');
    });

    it('should handle case-insensitive filter names (FBCLID)', () => {
      const result = cleanUrl('https://example.com/?FBCLID=abc', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).toContain('FBCLID');
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle parameters in middle of query string', () => {
      const result = cleanUrl(
        'https://example.com/?a=1&fbclid=abc&b=2',
        { filterNames: defaultFilters }
      );
      expect(result.cleanedUrl).toBe('https://example.com/?a=1&b=2');
    });

    it('should handle parameters at end of query string', () => {
      const result = cleanUrl('https://example.com/?a=1&b=2&gclid=xyz', {
        filterNames: defaultFilters,
      });
      expect(result.cleanedUrl).toBe('https://example.com/?a=1&b=2');
    });

    it('should only remove exact filter name matches', () => {
      const result = cleanUrl('https://example.com/?fbclid_extra=abc', {
        filterNames: defaultFilters,
      });
      expect(result.removedParams).not.toContain('fbclid_extra');
      expect(result.cleanedUrl).toContain('fbclid_extra');
    });

    it('should not remove partial matches', () => {
      const result = cleanUrl('https://example.com/?myfbclid=abc', {
        filterNames: defaultFilters,
      });
      expect(result.cleanedUrl).toContain('myfbclid');
    });
  });

  describe('Unicode and Encoded Parameters', () => {
    it('should handle URL-encoded parameter values (%20)', () => {
      const result = cleanUrl(
        'https://example.com/?q=hello%20world&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      // URL API normalizes %20 to + in query strings
      expect(result.cleanedUrl).toContain('q=hello');
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle URL-encoded equals sign (%3D)', () => {
      const result = cleanUrl(
        'https://example.com/?filter=a%3Db&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('filter=a%3Db');
    });

    it('should handle Unicode characters in path', () => {
      const result = cleanUrl(
        'https://example.com/\u65E5\u672C\u8A9E?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('%E6%97%A5%E6%9C%AC%E8%AA%9E');
    });

    it('should handle Unicode in query parameter values', () => {
      const result = cleanUrl(
        'https://example.com/?name=\u4E2D\u6587&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle double-encoded values (%2520)', () => {
      const result = cleanUrl(
        'https://example.com/?q=%2520&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('q=%2520');
    });

    it('should handle encoded parameter names', () => {
      const result = cleanUrl(
        'https://example.com/?%75tm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should preserve valid international domain names (IDN)', () => {
      const result = cleanUrl(
        'https://\u4F8B\u3048.jp/?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle punycode domains (xn--)', () => {
      const result = cleanUrl(
        'https://xn--n3h.com/?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('xn--n3h.com');
    });

    it('should handle emoji in query values', () => {
      const result = cleanUrl(
        'https://example.com/?emoji=\uD83D\uDE00&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle percent-encoded tracking parameter names', () => {
      const result = cleanUrl(
        'https://example.com/?%66%62%63%6C%69%64=abc',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });
  });

  describe('Edge Cases and Boundary Conditions', () => {
    it('should handle empty string input', () => {
      const result = cleanUrl('', { filterNames: defaultFilters });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Empty input');
    });

    it('should handle whitespace-only input', () => {
      const result = cleanUrl('   ', { filterNames: defaultFilters });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Empty input');
    });

    it('should handle URL with trailing text', () => {
      const result = cleanUrl(
        'https://example.com/?utm_source=test check this out!',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle URL with leading whitespace', () => {
      const result = cleanUrl('   https://example.com/?utm_source=test', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle very long URLs (>2000 chars)', () => {
      const longParam = 'x'.repeat(2000);
      const result = cleanUrl(
        `https://example.com/?valid=${longParam}&utm_source=test`,
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle URL with empty parameter value (?key=)', () => {
      const result = cleanUrl(
        'https://example.com/?empty=&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('empty=');
    });

    it('should handle URL with no-value parameter (?key)', () => {
      const result = cleanUrl(
        'https://example.com/?novalue&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain('novalue');
    });

    it('should handle duplicate parameters', () => {
      const result = cleanUrl(
        'https://example.com/?a=1&a=2&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle duplicate tracking parameters', () => {
      const result = cleanUrl(
        'https://example.com/?utm_source=a&utm_source=b',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle URL with port number', () => {
      const result = cleanUrl(
        'https://example.com:8080/page?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toContain(':8080');
    });

    it('should handle URL with username:password', () => {
      const result = cleanUrl(
        'https://user:pass@example.com/?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle empty filter list', () => {
      const result = cleanUrl(
        'https://example.com/?fbclid=abc&utm_source=test',
        { filterNames: [] }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
      expect(result.cleanedUrl).toContain('fbclid=abc');
    });

    it('should handle URL with only hash', () => {
      const result = cleanUrl('https://example.com/#section', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/#section');
    });

    it('should handle localhost URLs', () => {
      const result = cleanUrl(
        'http://localhost:3000/?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('http://localhost:3000/');
    });

    it('should handle IP address URLs', () => {
      const result = cleanUrl(
        'http://192.168.1.1/page?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });
  });

  describe('Invalid Input Handling', () => {
    it('should reject non-URL text', () => {
      const result = cleanUrl('not a url at all', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid URL format');
    });

    it('should reject URLs without protocol', () => {
      const result = cleanUrl('example.com/page', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid URL format');
    });

    it('should reject ftp:// URLs', () => {
      const result = cleanUrl('ftp://example.com/file', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should reject javascript: URLs', () => {
      const result = cleanUrl('javascript:alert(1)', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should reject data: URLs', () => {
      const result = cleanUrl('data:text/html,<script>alert(1)</script>', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should reject file:// URLs', () => {
      const result = cleanUrl('file:///etc/passwd', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should reject mailto: URLs', () => {
      const result = cleanUrl('mailto:test@example.com', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should reject tel: URLs', () => {
      const result = cleanUrl('tel:+1234567890', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid protocol');
    });

    it('should handle malformed URL structure', () => {
      const result = cleanUrl('http://', { filterNames: defaultFilters });
      expect(result.success).toBe(false);
    });

    it('should handle URL with invalid characters', () => {
      const result = cleanUrl('https://example.com/path with spaces', {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
    });
  });

  describe('Security: Injection Attempts', () => {
    it('should handle SQL injection in parameter values', () => {
      const result = cleanUrl(
        "https://example.com/search?q='; DROP TABLE users;--&utm_source=evil",
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      // The URL is parsed and the tracking param is removed
      expect(result.cleanedUrl).toContain('q=');
      expect(result.cleanedUrl).not.toContain('utm_source');
    });

    it('should handle XSS payloads in parameters', () => {
      const result = cleanUrl(
        'https://example.com/page?name=<script>alert(1)</script>&fbclid=abc',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('fbclid');
    });

    it('should handle CRLF injection attempts', () => {
      const result = cleanUrl(
        'https://example.com/page?q=test%0d%0aSet-Cookie:evil&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle path traversal attempts (../)', () => {
      const result = cleanUrl(
        'https://example.com/../../../etc/passwd?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle null byte injection attempts', () => {
      const result = cleanUrl(
        'https://example.com/page%00.html?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle unicode normalization attacks', () => {
      const result = cleanUrl(
        'https://example.com/page?\uFF55tm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle fullwidth character bypass attempts', () => {
      // Fullwidth "fbclid" should be normalized and removed
      const result = cleanUrl(
        'https://example.com/?\uFF46\uFF42\uFF43\uFF4C\uFF49\uFF44=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle zero-width character bypass attempts', () => {
      // Zero-width space in utm_source should still be detected
      const result = cleanUrl(
        'https://example.com/?ut\u200Bm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.cleanedUrl).toBe('https://example.com/');
    });

    it('should handle Cyrillic homoglyph bypass attempts', () => {
      // Cyrillic "u" looks like Latin "u" - should be normalized
      const result = cleanUrl(
        'https://example.com/?\u0443tm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      // Note: NFKC normalization may not convert Cyrillic to Latin
      // This test documents current behavior
    });

    it('should handle parameter pollution attempts', () => {
      const result = cleanUrl(
        'https://example.com/?admin=false&admin=true&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle backslash in URL', () => {
      const result = cleanUrl(
        'https://example.com\\@evil.com?utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });

    it('should handle protocol-relative URL attempt in query', () => {
      const result = cleanUrl(
        'https://example.com/?redirect=//evil.com&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle oversized parameter name', () => {
      const longKey = 'utm_' + 'a'.repeat(10000);
      const result = cleanUrl(`https://example.com/?${longKey}=value`, {
        filterNames: defaultFilters,
      });
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain(longKey);
    });

    it('should handle special regex characters in filter names', () => {
      const result = cleanUrl('https://example.com/?test.*=value', {
        filterNames: ['test.*'],
      });
      expect(result.success).toBe(true);
    });

    it('should handle newlines in parameter values', () => {
      const result = cleanUrl(
        'https://example.com/?q=line1\nline2&utm_source=test',
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
    });
  });

  describe('Performance', () => {
    it('should handle 1000 URLs efficiently', () => {
      const start = Date.now();
      for (let i = 0; i < 1000; i++) {
        cleanUrl(
          `https://example.com/page${i}?valid=${i}&utm_source=test&fbclid=abc`,
          { filterNames: defaultFilters }
        );
      }
      const elapsed = Date.now() - start;
      expect(elapsed).toBeLessThan(1000);
    });

    it('should handle URL with many parameters', () => {
      const params = Array.from(
        { length: 100 },
        (_, i) => `param${i}=value${i}`
      ).join('&');
      const result = cleanUrl(
        `https://example.com/?${params}&utm_source=test`,
        { filterNames: defaultFilters }
      );
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('utm_source');
    });

    it('should handle many filter names efficiently', () => {
      const manyFilters = Array.from(
        { length: 1000 },
        (_, i) => `filter${i}`
      );
      const start = Date.now();
      const result = cleanUrl(
        'https://example.com/?filter500=value&utm_source=test',
        { filterNames: manyFilters }
      );
      const elapsed = Date.now() - start;
      expect(elapsed).toBeLessThan(100);
      expect(result.success).toBe(true);
      expect(result.removedParams).toContain('filter500');
    });
  });

  describe('Return Value Structure', () => {
    it('should return correct structure on success', () => {
      const result = cleanUrl('https://example.com/?utm_source=test', {
        filterNames: defaultFilters,
      });
      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('originalUrl');
      expect(result).toHaveProperty('cleanedUrl');
      expect(result).toHaveProperty('removedParams');
      expect(Array.isArray(result.removedParams)).toBe(true);
    });

    it('should return correct structure on failure', () => {
      const result = cleanUrl('not-a-url', { filterNames: defaultFilters });
      expect(result).toHaveProperty('success', false);
      expect(result).toHaveProperty('originalUrl', 'not-a-url');
      expect(result).toHaveProperty('error');
      expect(result).toHaveProperty('removedParams');
      expect(result.removedParams).toEqual([]);
    });

    it('should preserve original URL in result', () => {
      const original = '  https://example.com/?utm_source=test  some text';
      const result = cleanUrl(original, { filterNames: defaultFilters });
      expect(result.originalUrl).toBe(original);
    });
  });
});
