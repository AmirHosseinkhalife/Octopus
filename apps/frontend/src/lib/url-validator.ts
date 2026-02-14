/**
 * URL Validator - اعتبارسنجی حرفه‌ای URL
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  normalizedUrl?: string;
}

/**
 * اعتبارسنجی و نرمال‌سازی URL
 */
export function validateAndNormalizeUrl(url: string): ValidationResult {
  // حذف فاصله‌های اضافی
  const trimmedUrl = url.trim();

  // بررسی خالی نبودن
  if (!trimmedUrl) {
    return {
      isValid: false,
      error: 'لطفاً یک آدرس اینترنتی وارد کنید',
    };
  }

  // بررسی طول URL
  if (trimmedUrl.length > 2048) {
    return {
      isValid: false,
      error: 'آدرس اینترنتی خیلی طولانی است (حداکثر 2048 کاراکتر)',
    };
  }

  // بررسی کاراکترهای غیرمجاز
  const invalidChars = /[\s<>"{}|\\^`]/;
  if (invalidChars.test(trimmedUrl)) {
    return {
      isValid: false,
      error: 'آدرس اینترنتی شامل کاراکترهای غیرمجاز است',
    };
  }

  let normalizedUrl = trimmedUrl;

  // اضافه کردن پروتکل اگر وجود ندارد
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = 'https://' + normalizedUrl;
  }

  // حذف www. اگر کاربر نخواسته باشد (اختیاری)
  // normalizedUrl = normalizedUrl.replace(/^https?:\/\/www\./i, 'https://');

  try {
    const urlObj = new URL(normalizedUrl);

    // بررسی پروتکل
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return {
        isValid: false,
        error: 'فقط پروتکل‌های HTTP و HTTPS پشتیبانی می‌شوند',
      };
    }

    // بررسی hostname
    if (!urlObj.hostname || urlObj.hostname.length === 0) {
      return {
        isValid: false,
        error: 'نام دامنه معتبر نیست',
      };
    }

    // بررسی localhost و IP های محلی (برای امنیت)
    const hostname = urlObj.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname.startsWith('127.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.16.') ||
      hostname.startsWith('172.17.') ||
      hostname.startsWith('172.18.') ||
      hostname.startsWith('172.19.') ||
      hostname.startsWith('172.20.') ||
      hostname.startsWith('172.21.') ||
      hostname.startsWith('172.22.') ||
      hostname.startsWith('172.23.') ||
      hostname.startsWith('172.24.') ||
      hostname.startsWith('172.25.') ||
      hostname.startsWith('172.26.') ||
      hostname.startsWith('172.27.') ||
      hostname.startsWith('172.28.') ||
      hostname.startsWith('172.29.') ||
      hostname.startsWith('172.30.') ||
      hostname.startsWith('172.31.')
    ) {
      return {
        isValid: false,
        error: 'آدرس‌های محلی (localhost) برای امنیت مجاز نیستند',
      };
    }

    // بررسی دامنه‌های خطرناک (اختیاری)
    const dangerousDomains = ['file://', 'javascript:', 'data:', 'vbscript:'];
    if (dangerousDomains.some((domain) => normalizedUrl.toLowerCase().includes(domain))) {
      return {
        isValid: false,
        error: 'این نوع آدرس برای امنیت مجاز نیست',
      };
    }

    return {
      isValid: true,
      normalizedUrl: normalizedUrl,
    };
  } catch (error) {
    return {
      isValid: false,
      error: 'آدرس اینترنتی معتبر نیست. لطفاً فرمت صحیح را وارد کنید (مثال: example.com)',
    };
  }
}

/**
 * استخراج دامنه از URL
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * بررسی اینکه آیا URL یک تصویر است
 */
export function isImageUrl(url: string): boolean {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();
    return imageExtensions.some((ext) => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

