import { Injectable, BadRequestException, Logger, OnModuleDestroy } from '@nestjs/common';
import axios from 'axios';
import { chromium, Browser } from 'playwright';

@Injectable()
export class FetchService implements OnModuleDestroy {
  private readonly logger = new Logger(FetchService.name);
  private browser: Browser | null = null;
  /**
   * تبدیل relative URLs به absolute URLs
   */
  private processHtml(html: string, baseUrl: string): string {
    const url = new URL(baseUrl);
    const baseOrigin = url.origin;
    const basePath = url.pathname.substring(0, url.pathname.lastIndexOf('/') + 1);

    let processedHtml = html;

    // حذف meta tags مربوط به X-Frame-Options و CSP
    processedHtml = processedHtml.replace(
      /<meta[^>]*(?:X-Frame-Options|Content-Security-Policy|frame-ancestors)[^>]*>/gi,
      ''
    );

    // حذف script های مربوط به iframe detection
    processedHtml = processedHtml.replace(
      /<script[^>]*>[\s\S]*?(?:window\.top|window\.parent|self\.top|self\.parent|top\.location|parent\.location|frames\.length|window\.frameElement)[\s\S]*?<\/script>/gi,
      ''
    );

    // تبدیل src attributes
    processedHtml = processedHtml.replace(
      /src=["']([^"']+)["']/gi,
      (match, src) => {
        if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')) {
          return match;
        }
        if (src.startsWith('/')) {
          return `src="${baseOrigin}${src}"`;
        }
        return `src="${baseOrigin}${basePath}${src}"`;
      }
    );

    // تبدیل href attributes
    processedHtml = processedHtml.replace(
      /href=["']([^"']+)["']/gi,
      (match, href) => {
        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//') || href.startsWith('#')) {
          return match;
        }
        if (href.startsWith('/')) {
          return `href="${baseOrigin}${href}"`;
        }
        return `href="${baseOrigin}${basePath}${href}"`;
      }
    );

    // تبدیل action attributes
    processedHtml = processedHtml.replace(
      /action=["']([^"']+)["']/gi,
      (match, action) => {
        if (action.startsWith('http://') || action.startsWith('https://') || action.startsWith('//')) {
          return match;
        }
        if (action.startsWith('/')) {
          return `action="${baseOrigin}${action}"`;
        }
        return `action="${baseOrigin}${basePath}${action}"`;
      }
    );

    // تبدیل background-image در style
    processedHtml = processedHtml.replace(
      /background-image:\s*url\(["']?([^"')]+)["']?\)/gi,
      (match, bgUrl) => {
        if (bgUrl.startsWith('http://') || bgUrl.startsWith('https://') || bgUrl.startsWith('//')) {
          return match;
        }
        if (bgUrl.startsWith('/')) {
          return `background-image: url("${baseOrigin}${bgUrl}")`;
        }
        return `background-image: url("${baseOrigin}${basePath}${bgUrl}")`;
      }
    );

    // تبدیل srcset
    processedHtml = processedHtml.replace(
      /srcset=["']([^"']+)["']/gi,
      (match, srcset) => {
        const sources = srcset.split(',').map((src: string) => {
          const trimmed = src.trim();
          const parts = trimmed.split(/\s+/);
          const url = parts[0];
          const descriptor = parts.slice(1).join(' ');
          
          if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
            return trimmed;
          }
          if (url.startsWith('/')) {
            return `${baseOrigin}${url} ${descriptor}`.trim();
          }
          return `${baseOrigin}${basePath}${url} ${descriptor}`.trim();
        });
        return `srcset="${sources.join(', ')}"`;
      }
    );

    // اضافه کردن script برای override کردن iframe detection
    // این script باید قبل از همه script های دیگر اجرا شود
    const antiFrameDetectionScript = `
      <script>
        (function() {
          'use strict';
          
          // Override window.top و window.parent - باید قبل از هر چیز دیگری انجام شود
          try {
            var originalTop = window.top;
            var originalParent = window.parent;
            
            Object.defineProperty(window, 'top', {
              get: function() { return window; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            Object.defineProperty(window, 'parent', {
              get: function() { return window; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            Object.defineProperty(window, 'frameElement', {
              get: function() { return null; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            // Override self
            Object.defineProperty(window, 'self', {
              get: function() { return window; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            // Override frames
            Object.defineProperty(window, 'frames', {
              get: function() { return window; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            // Override length property
            Object.defineProperty(window, 'length', {
              get: function() { return 0; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
            
            // Override location.top
            try {
              if (window.location && !window.location.top) {
                Object.defineProperty(window.location, 'top', {
                  get: function() { return window.location; },
                  set: function() {},
                  configurable: true
                });
              }
            } catch(e) {}
            
          } catch(e) {
            console.warn('Anti-frame detection setup failed:', e);
          }
          
          // همچنین باید بعد از load شدن DOM هم این کارها را انجام دهیم
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
              try {
                Object.defineProperty(window, 'top', {
                  get: function() { return window; },
                  configurable: true
                });
                Object.defineProperty(window, 'parent', {
                  get: function() { return window; },
                  configurable: true
                });
              } catch(e) {}
            });
          }
        })();
      </script>
    `;

    // اضافه کردن script در ابتدای head (قبل از همه چیز)
    if (processedHtml.includes('<head')) {
      // اگر head وجود دارد، script را در ابتدای آن قرار بده
      processedHtml = processedHtml.replace(
        /<head[^>]*>/i,
        (match) => match + antiFrameDetectionScript
      );
    } else if (processedHtml.includes('</head>')) {
      // اگر head در حال بسته شدن است، قبل از بسته شدن اضافه کن
      processedHtml = processedHtml.replace('</head>', antiFrameDetectionScript + '</head>');
    } else if (processedHtml.includes('<html')) {
      // اگر html tag وجود دارد، بعد از آن اضافه کن
      processedHtml = processedHtml.replace(
        /<html[^>]*>/i,
        (match) => match + '<head>' + antiFrameDetectionScript + '</head>'
      );
    } else if (processedHtml.includes('<body')) {
      // اگر body وجود دارد، قبل از آن اضافه کن
      processedHtml = processedHtml.replace(
        /<body[^>]*>/i,
        (match) => '<head>' + antiFrameDetectionScript + '</head>' + match
      );
    } else {
      // در غیر این صورت در ابتدای محتوا اضافه کن
      processedHtml = '<head>' + antiFrameDetectionScript + '</head>' + processedHtml;
    }

    // اضافه کردن base tag
    if (!processedHtml.includes('<base')) {
      if (processedHtml.includes('<head')) {
        processedHtml = processedHtml.replace(
          /<head[^>]*>/i,
          `$&<base href="${baseUrl}">`
        );
      } else {
        processedHtml = `<head><base href="${baseUrl}"></head>${processedHtml}`;
      }
    }

    return processedHtml;
  }

  /**
   * Initialize browser instance
   */
  private async getBrowser(): Promise<Browser> {
    if (!this.browser) {
      try {
        // ابتدا سعی می‌کنیم از chromium-headless-shell استفاده کنیم
        this.browser = await chromium.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
      } catch (error: any) {
        this.logger.warn('Failed to launch chromium-headless-shell, trying system chromium...');
        try {
          // اگر chromium-headless-shell موجود نباشد، از chromium نصب شده در سیستم استفاده می‌کنیم
          this.browser = await chromium.launch({
            headless: true,
            channel: 'chrome', // استفاده از Chrome نصب شده در سیستم
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
          });
        } catch (chromeError: any) {
          this.logger.error('Failed to launch browser:', chromeError.message);
          throw new Error('Browser is not available. Please install Playwright browsers: pnpm exec playwright install chromium');
        }
      }
    }
    return this.browser;
  }

  /**
   * Fetch URL using Playwright (for sites that block iframe)
   */
  async fetchWithPlaywright(
    url: string,
    options?: { width?: number; height?: number; waitFor?: number; timeout?: number }
  ): Promise<{
    content: string;
    screenshot: string; // base64 encoded
    statusCode: number;
    viewport: { width: number; height: number };
  }> {
    // اعتبارسنجی URL
    let normalizedUrl: string;
    try {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        normalizedUrl = `https://${url}`;
      } else {
        normalizedUrl = url;
      }
      new URL(normalizedUrl);
    } catch (error) {
      throw new BadRequestException('URL نامعتبر است');
    }

    const browser = await this.getBrowser();
    const page = await browser.newPage({
      viewport: {
        width: options?.width || 1920,
        height: options?.height || 1080,
      },
    });

    const timeout = options?.timeout || 60000; // Default 60 seconds
    
    try {
      // Navigate to page with configurable timeout
      const response = await page.goto(normalizedUrl, {
        waitUntil: 'domcontentloaded', // Changed from 'networkidle' to 'domcontentloaded' for faster loading
        timeout: timeout,
      });

      // Wait for network to be idle or timeout after 15 seconds (non-blocking)
      try {
        await Promise.race([
          page.waitForLoadState('networkidle').catch(() => null),
          new Promise(resolve => setTimeout(resolve, 15000)), // Max 15 seconds wait
        ]);
      } catch (e) {
        // Ignore networkidle timeout - continue with current state
        this.logger.warn('Network idle check failed, continuing with current page state...');
      }

      // Wait for additional time if specified
      if (options?.waitFor) {
        await new Promise(resolve => setTimeout(resolve, options.waitFor));
      }

      // Get HTML content
      const htmlContent = await page.content();

      // Take screenshot
      const screenshotBuffer = await page.screenshot({
        type: 'png',
        fullPage: false, // Only viewport
      });

      // Get viewport size
      const viewport = page.viewportSize() || { width: 1920, height: 1080 };

      // Process HTML
      const processedContent = this.processHtml(htmlContent, normalizedUrl);

      await page.close();

      // Convert screenshot buffer to base64
      const screenshotBase64 = Buffer.isBuffer(screenshotBuffer)
        ? screenshotBuffer.toString('base64')
        : (screenshotBuffer as Buffer).toString('base64');

      return {
        content: processedContent,
        screenshot: screenshotBase64,
        statusCode: response?.status() || 200,
        viewport,
      };
    } catch (error: any) {
      await page.close();
      this.logger.error(`Error fetching with Playwright: ${error.message}`);
      throw new BadRequestException(
        `خطا در دریافت محتوا با Playwright: ${error.message}`
      );
    }
  }

  async fetchUrl(url: string): Promise<{ content: string; statusCode: number; headers: any }> {
    // اعتبارسنجی URL
    let normalizedUrl: string;
    try {
      // اگر URL با http:// یا https:// شروع نشده باشد، اضافه می‌کنیم
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        normalizedUrl = `https://${url}`;
      } else {
        normalizedUrl = url;
      }

      // بررسی اینکه URL معتبر است
      new URL(normalizedUrl);
    } catch (error) {
      throw new BadRequestException('URL نامعتبر است');
    }

    try {
      // Fetch محتوا
      const response = await axios.get(normalizedUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          Referer: normalizedUrl,
        },
        timeout: 30000, // 30 ثانیه
        maxRedirects: 5,
        validateStatus: (status) => status < 500, // Accept redirects
        responseType: 'text',
      });

      // Process HTML: تبدیل relative URLs و حذف iframe detection
      const processedContent = this.processHtml(response.data, normalizedUrl);

      return {
        content: processedContent,
        statusCode: response.status,
        headers: response.headers,
      };
    } catch (error: any) {
      if (error.response) {
        throw new BadRequestException(
          `خطا در دریافت محتوا: ${error.response.status} ${error.response.statusText}`
        );
      } else if (error.request) {
        throw new BadRequestException('سایت پاسخ نمی‌دهد یا در دسترس نیست');
      } else {
        throw new BadRequestException(`خطا در اتصال به سایت: ${error.message}`);
      }
    }
  }

  /**
   * Extract data from URL based on selectors
   */
  async extractData(
    url: string,
    selectors: Array<{ name: string; selector: string; xpath?: string }>,
    options?: { waitFor?: number; timeout?: number }
  ): Promise<Record<string, any>> {
    // اعتبارسنجی URL
    let normalizedUrl: string;
    try {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        normalizedUrl = `https://${url}`;
      } else {
        normalizedUrl = url;
      }
      new URL(normalizedUrl);
    } catch (error) {
      throw new BadRequestException('URL نامعتبر است');
    }

    if (!selectors || selectors.length === 0) {
      throw new BadRequestException('حداقل یک selector باید مشخص شود');
    }

    const browser = await this.getBrowser();
    const page = await browser.newPage({
      viewport: {
        width: 1920,
        height: 1080,
      },
    });

    const timeout = options?.timeout || 60000;

    try {
      // Navigate to page
      await page.goto(normalizedUrl, {
        waitUntil: 'domcontentloaded',
        timeout: timeout,
      });

      // Wait for network to be idle
      try {
        await Promise.race([
          page.waitForLoadState('networkidle').catch(() => null),
          new Promise(resolve => setTimeout(resolve, 15000)),
        ]);
      } catch (e) {
        this.logger.warn('Network idle check failed, continuing...');
      }

      // Wait for additional time if specified
      if (options?.waitFor) {
        await new Promise(resolve => setTimeout(resolve, options.waitFor));
      }

      // Extract data for each selector
      const extractedData: Record<string, any> = {};

      for (const selectorConfig of selectors) {
        try {
          const { selector, xpath } = selectorConfig;
          
          // Try to find elements using selector or xpath
          let locator;
          if (xpath) {
            // Use XPath if available - Playwright supports xpath= prefix
            locator = page.locator(`xpath=${xpath}`);
          } else {
            // Use CSS selector
            locator = page.locator(selector);
          }

          const count = await locator.count();
          
          if (count === 0) {
            extractedData[selectorConfig.name] = null;
            continue;
          }

          // If multiple elements found, extract all
          if (count > 1) {
            const values = [];
            for (let i = 0; i < count; i++) {
              const element = locator.nth(i);
              const text = await element.textContent();
              const html = await element.innerHTML();
              const attributes: Record<string, string> = {};
              
              // Get common attributes
              const id = await element.getAttribute('id');
              const className = await element.getAttribute('class');
              const href = await element.getAttribute('href');
              const src = await element.getAttribute('src');
              const alt = await element.getAttribute('alt');
              
              if (id) attributes.id = id;
              if (className) attributes.class = className;
              if (href) attributes.href = href;
              if (src) attributes.src = src;
              if (alt) attributes.alt = alt;

              values.push({
                text: text?.trim() || null,
                html: html || null,
                attributes,
              });
            }
            extractedData[selectorConfig.name] = values;
          } else {
            // Single element
            const text = await locator.textContent();
            const html = await locator.innerHTML();
            const attributes: Record<string, string> = {};
            
            const id = await locator.getAttribute('id');
            const className = await locator.getAttribute('class');
            const href = await locator.getAttribute('href');
            const src = await locator.getAttribute('src');
            const alt = await locator.getAttribute('alt');
            
            if (id) attributes.id = id;
            if (className) attributes.class = className;
            if (href) attributes.href = href;
            if (src) attributes.src = src;
            if (alt) attributes.alt = alt;

            extractedData[selectorConfig.name] = {
              text: text?.trim() || null,
              html: html || null,
              attributes,
            };
          }
        } catch (error: any) {
          this.logger.warn(`Error extracting data for ${selectorConfig.name}: ${error.message}`);
          extractedData[selectorConfig.name] = null;
        }
      }

      await page.close();

      return extractedData;
    } catch (error: any) {
      await page.close();
      this.logger.error(`Error extracting data: ${error.message}`);
      throw new BadRequestException(
        `خطا در استخراج داده: ${error.message}`
      );
    }
  }

  /**
   * Cleanup browser on module destroy
   */
  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

