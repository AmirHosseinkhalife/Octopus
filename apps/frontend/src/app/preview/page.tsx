'use client';

import { useState, FormEvent, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validateAndNormalizeUrl, extractDomain } from '@/lib/url-validator';
import apiClient from '@/lib/api';
import { getDomInjectionScript } from '@/lib/dom-injection-script';

interface SelectedElement {
  tagName: string;
  id: string | null;
  className: string | null;
  textContent: string | null;
  selector: string;
  xpath: string;
  attributes: Record<string, string>;
}

interface NamedElement {
  name: string;
  selector: string;
  xpath: string;
  tagName: string;
  id: string | null;
  className: string | null;
}

interface PreviewData {
  html: string;
  viewport: { width: number; height: number };
}

export default function PreviewPage() {
  const [url, setUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(true);
  const [selectedElement, setSelectedElement] = useState<SelectedElement | null>(null);
  const [namedElements, setNamedElements] = useState<NamedElement[]>([]);
  const [elementNameInput, setElementNameInput] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [showExtractedData, setShowExtractedData] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const previewIframeRef = useRef<HTMLIFrameElement>(null);
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    setTouched(true);
    
    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  const handleAddNamedElement = (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!selectedElement || !elementNameInput.trim()) {
      return;
    }

    const name = elementNameInput.trim();
    
    // Check if name already exists
    if (namedElements.some(el => el.name === name)) {
      setError(`نام "${name}" قبلاً استفاده شده است. لطفاً نام دیگری انتخاب کنید.`);
      return;
    }

    const newElement: NamedElement = {
      name,
      selector: selectedElement.selector,
      xpath: selectedElement.xpath,
      tagName: selectedElement.tagName,
      id: selectedElement.id,
      className: selectedElement.className,
    };

    setNamedElements([...namedElements, newElement]);
    setElementNameInput('');
    setShowNameInput(false);
    setSelectedElement(null);
    setError(null);
  };

  const handleRemoveNamedElement = (name: string) => {
    setNamedElements(namedElements.filter(el => el.name !== name));
  };

  const handleCancelNameInput = () => {
    setShowNameInput(false);
    setElementNameInput('');
    setSelectedElement(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    setIsLoading(true);
    setPreviewData(null);
    setSelectedElement(null);
    setNamedElements([]);
    setShowNameInput(false);
    setElementNameInput('');

    // اعتبارسنجی URL
    const validation = validateAndNormalizeUrl(url);

    if (!validation.isValid) {
      setError(validation.error || 'خطا در اعتبارسنجی');
      setIsLoading(false);
      return;
    }

    if (!validation.normalizedUrl) {
      setError('خطا در نرمال‌سازی URL');
      setIsLoading(false);
      return;
    }

    try {
      // دریافت محتوا از backend با Playwright
      const response = await apiClient.post('/fetch/playwright', {
        url: validation.normalizedUrl,
        width: 1920,
        height: 1080,
        waitFor: 3000, // 3 seconds wait for dynamic content
        timeout: 90000, // 90 seconds timeout for slow pages
      });

      if (response.data.success && response.data.data) {
        setPreviewData({
          html: response.data.data.content,
          viewport: response.data.data.viewport,
        });
        setBaseUrl(validation.normalizedUrl);
        setPreviewUrl(validation.normalizedUrl);
        setError(null);
      } else {
        setError('نتوانستیم محتوای صفحه را دریافت کنیم');
      }
    } catch (apiError: any) {
      const errorMessage =
        apiError.response?.data?.message ||
        apiError.message ||
        'خطا در دریافت محتوا از سرور';
      setError(errorMessage);
      setPreviewData(null);
      setPreviewUrl('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setUrl('');
    setPreviewUrl('');
    setPreviewData(null);
    setBaseUrl(null);
    setError(null);
    setTouched(false);
    setSelectedElement(null);
    setExtractedData(null);
    setShowExtractedData(false);
  };

  const handleExtract = async () => {
    if (!previewUrl || namedElements.length === 0) {
      setError('لطفاً ابتدا المان‌هایی را انتخاب کنید');
      return;
    }

    setIsExtracting(true);
    setError(null);

    try {
      const selectors = namedElements.map((el) => ({
        name: el.name,
        selector: el.selector,
        xpath: el.xpath,
      }));

      const response = await apiClient.post('/fetch/extract', {
        url: previewUrl,
        selectors,
        waitFor: 3000,
        timeout: 90000,
      });

      if (response.data.success && response.data.data) {
        setExtractedData(response.data.data);
        setShowExtractedData(true);
        setError(null);
      } else {
        setError('نتوانستیم داده‌ها را استخراج کنیم');
      }
    } catch (apiError: any) {
      const errorMessage =
        apiError.response?.data?.message ||
        apiError.message ||
        'خطا در استخراج داده از سرور';
      setError(errorMessage);
      setExtractedData(null);
      setShowExtractedData(false);
    } finally {
      setIsExtracting(false);
    }
  };

  // Toggle selection mode
  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    if (!isSelectionMode) {
      setSelectedElement(null);
    }
  };

  // Load HTML into iframe and inject DOM selection script
  useEffect(() => {
    if (!previewData?.html || !previewIframeRef.current) {
      console.log('Preview data or iframe ref not available', { 
        hasHtml: !!previewData?.html, 
        hasIframe: !!previewIframeRef.current 
      });
      return;
    }

    const iframe = previewIframeRef.current;
    let isLoaded = false;
    
    const loadContent = () => {
      if (isLoaded) return;
      
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) {
          console.warn('Cannot access iframe document, retrying...');
          setTimeout(loadContent, 100);
          return;
        }

        console.log('Loading content into iframe...');
        doc.open();
        
        // Inject DOM selection script
        let htmlWithScript = previewData.html;
        const injectionScript = `<script>${getDomInjectionScript()}</script>`;
        
        // Try to inject before </head>
        if (htmlWithScript.includes('</head>')) {
          htmlWithScript = htmlWithScript.replace('</head>', `${injectionScript}</head>`);
        } else if (htmlWithScript.includes('<head>')) {
          htmlWithScript = htmlWithScript.replace('<head>', `<head>${injectionScript}`);
        } else if (htmlWithScript.includes('<html>')) {
          htmlWithScript = htmlWithScript.replace('<html>', `<html><head>${injectionScript}</head>`);
        } else if (htmlWithScript.includes('<body>')) {
          htmlWithScript = htmlWithScript.replace('<body>', `<head>${injectionScript}</head><body>`);
        } else {
          // If no HTML structure, wrap it
          htmlWithScript = `<html><head>${injectionScript}</head><body>${htmlWithScript}</body></html>`;
        }
        
        doc.write(htmlWithScript);
        doc.close();
        isLoaded = true;
        
        console.log('Content loaded into iframe');
        
        // Send initial selection mode state after content loads
        setTimeout(() => {
          if (iframe.contentWindow) {
            iframe.contentWindow.postMessage(
              {
                type: 'TOGGLE_SELECTION_MODE',
                enabled: isSelectionMode,
              },
              '*'
            );
            console.log('Selection mode message sent:', isSelectionMode);
          }
        }, 200);
      } catch (error) {
        console.error('Error loading content into iframe:', error);
        isLoaded = false;
      }
    };

    // Set up message listener
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from our iframe
      if (event.source !== iframe.contentWindow) return;
      
      if (event.data && event.data.type === 'ELEMENT_SELECTED') {
        console.log('Element selected:', event.data.data);
        setSelectedElement(event.data.data);
        setShowNameInput(true);
        setElementNameInput('');
        // Focus on input after a short delay
        setTimeout(() => {
          nameInputRef.current?.focus();
        }, 100);
      } else if (event.data && event.data.type === 'SELECTION_MODE_TOGGLED') {
        console.log('Selection mode toggled:', event.data.data);
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Load content when iframe is ready
    const tryLoad = () => {
      if (iframe.contentDocument) {
        loadContent();
      } else {
        // If iframe is not ready, wait a bit and try again (max 10 times)
        let retries = 0;
        const maxRetries = 10;
        const retryInterval = setInterval(() => {
          retries++;
          if (iframe.contentDocument) {
            clearInterval(retryInterval);
            loadContent();
          } else if (retries >= maxRetries) {
            clearInterval(retryInterval);
            console.error('Failed to access iframe document after multiple retries');
          }
        }, 100);
      }
    };

    // Wait a bit for iframe to initialize
    setTimeout(tryLoad, 100);

    // Also set up onload handler as backup
    iframe.onload = () => {
      console.log('Iframe onload event fired');
      loadContent();
    };

    return () => {
      window.removeEventListener('message', handleMessage);
      isLoaded = false;
    };
  }, [previewData?.html, isSelectionMode]);

  // Toggle selection mode in iframe
  useEffect(() => {
    if (previewIframeRef.current?.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage(
        {
          type: 'TOGGLE_SELECTION_MODE',
          enabled: isSelectionMode,
        },
        '*'
      );
    }
  }, [isSelectionMode]);




  const hasError = touched && error !== null;
  const isValid = touched && !error && url.trim().length > 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className=" py-8">
        {/* Header Section */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="group mb-6 inline-flex items-center gap-2 text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200"
          >
            <svg
              className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span className="font-medium">بازگشت</span>
          </button>

          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg mb-4">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 bg-clip-text text-transparent">
              پیش‌نمایش آدرس اینترنتی
            </h1>
            <p className="text-lg text-secondary-600 dark:text-secondary-400 max-w-2xl mx-auto">
              آدرس اینترنتی را وارد کنید تا محتوای آن را به صورت زنده مشاهده کنید
            </p>
          </div>
        </div>

        {/* URL Input Card */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="card dark:card-dark shadow-xl border-0 overflow-hidden">
            <div className="p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label
                    htmlFor="url"
                    className="block text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-3"
                  >
                    آدرس اینترنتی
                    <span className="text-red-500 mr-1">*</span>
                  </label>
                  
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg
                        className={`w-5 h-5 transition-colors duration-200 ${
                          hasError
                            ? 'text-red-500'
                            : isValid
                            ? 'text-green-500'
                            : 'text-secondary-400'
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        {hasError ? (
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        ) : isValid ? (
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        ) : (
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                          />
                        )}
                      </svg>
                    </div>
                    
                    <input
                      id="url"
                      type="text"
                      value={url}
                      onChange={handleInputChange}
                      onBlur={() => setTouched(true)}
                      placeholder="مثال: example.com یا https://www.example.com"
                      dir="ltr"
                      className={`
                        w-full pr-12 pl-4 py-4 rounded-xl border-2 transition-all duration-200
                        font-mono text-sm
                        ${
                          hasError
                            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 focus:border-red-500 focus:ring-red-200 dark:focus:ring-red-800'
                            : isValid
                            ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 focus:border-green-500 focus:ring-green-200 dark:focus:ring-green-800'
                            : 'border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 focus:border-primary-500 focus:ring-primary-200 dark:focus:ring-primary-800'
                        }
                        focus:outline-none focus:ring-4
                        placeholder:text-secondary-400 dark:placeholder:text-secondary-500
                      `}
                      disabled={isLoading}
                    />
                  </div>

                  {/* Error Message */}
                  {hasError && (
                    <div className="flex items-start gap-2 mt-2 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg animate-slide-down">
                      <svg
                        className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <p className="text-sm text-red-700 dark:text-red-300 flex-1">{error}</p>
                    </div>
                  )}

                  {/* Success Message */}
                  {isValid && !hasError && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-green-600 dark:text-green-400">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>آدرس اینترنتی معتبر است</span>
                    </div>
                  )}

                  {/* Helper Text */}
                  {!touched && (
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-2">
                      می‌توانید با یا بدون http:// یا https:// وارد کنید
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading || !url.trim()}
                    className={`
                      flex-1 btn-primary py-4 px-6 rounded-xl font-semibold
                      transition-all duration-200 transform
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                      hover:scale-[1.02] active:scale-[0.98]
                      shadow-lg hover:shadow-xl
                      ${isLoading ? 'cursor-wait' : ''}
                    `}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                        در حال بارگذاری...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        نمایش پیش‌نمایش
                      </span>
                    )}
                  </button>

                  {previewUrl && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-outline py-4 px-6 rounded-xl font-semibold transition-all duration-200 hover:bg-secondary-50 dark:hover:bg-secondary-800"
                    >
                      پاک کردن
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        {previewData && previewUrl && (
          <div className="w-full mx-auto animate-fade-in">
            <div className="flex gap-4 h-[calc(100vh-200px)]">
              {/* Main Preview Area */}
              <div className="flex-1 card dark:card-dark shadow-2xl border-0 overflow-hidden flex flex-col">
                {/* Preview Header */}
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4 flex-shrink-0">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-white/30"></div>
                      <div className="w-3 h-3 rounded-full bg-white/30"></div>
                      <div className="w-3 h-3 rounded-full bg-white/30"></div>
                      <span className="text-white font-medium text-sm mr-3">
                        {extractDomain(previewUrl)}
                      </span>
                    </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleSelectionMode}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 text-sm font-medium backdrop-blur-sm ${
                        isSelectionMode
                          ? 'bg-green-500/80 hover:bg-green-500 text-white'
                          : 'bg-white/20 hover:bg-white/30 text-white'
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                        />
                      </svg>
                      {isSelectionMode ? 'حالت انتخاب فعال' : 'حالت انتخاب غیرفعال'}
                    </button>
                    {namedElements.length > 0 && (
                      <button
                        onClick={handleExtract}
                        disabled={isExtracting}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/80 hover:bg-blue-500 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white rounded-lg transition-colors duration-200 text-sm font-medium backdrop-blur-sm"
                      >
                        {isExtracting ? (
                          <>
                            <svg
                              className="animate-spin h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            در حال واکشی...
                          </>
                        ) : (
                          <>
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                              />
                            </svg>
                            واکشی
                          </>
                        )}
                      </button>
                    )}
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors duration-200 text-sm font-medium backdrop-blur-sm"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                      باز کردن در تب جدید
                    </a>
                  </div>
                  </div>
                </div>

              {/* Preview Content */}
              <div className="relative bg-secondary-100 dark:bg-secondary-900 p-1 flex-1 overflow-auto">
                <div className="bg-white dark:bg-secondary-800 rounded-lg overflow-hidden shadow-inner h-full relative">
                  {previewData?.html ? (
                    /* نمایش iframe با المان‌های واقعی */
                    <iframe
                      ref={previewIframeRef}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-pointer-lock"
                      title="Preview"
                      style={{ 
                        minHeight: '600px', 
                        width: '100%',
                        display: 'block',
                        border: 'none',
                        background: 'white'
                      }}
                    />
                  ) : (
                    // Loading state
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 mb-4">
                          <svg
                            className="animate-spin h-8 w-8 text-primary-600 dark:text-primary-400"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                        </div>
                        <p className="text-secondary-600 dark:text-secondary-400">
                          در حال بارگذاری محتوا...
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Selected Element Info */}
              {selectedElement && (
                <div className="px-6 py-4 bg-green-50 dark:bg-green-900/20 border-t border-green-200 dark:border-green-800 flex-shrink-0">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-green-600 dark:text-green-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <h3 className="font-semibold text-green-900 dark:text-green-100">
                        المان انتخاب شده
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="font-medium text-secondary-700 dark:text-secondary-300">Tag:</span>
                        <span className="mr-2 font-mono text-secondary-900 dark:text-secondary-100">
                          {selectedElement.tagName}
                        </span>
                      </div>
                      {selectedElement.id && (
                        <div>
                          <span className="font-medium text-secondary-700 dark:text-secondary-300">ID:</span>
                          <span className="mr-2 font-mono text-secondary-900 dark:text-secondary-100">
                            {selectedElement.id}
                          </span>
                        </div>
                      )}
                      {selectedElement.className && (
                        <div>
                          <span className="font-medium text-secondary-700 dark:text-secondary-300">Class:</span>
                          <span className="mr-2 font-mono text-secondary-900 dark:text-secondary-100">
                            {selectedElement.className}
                          </span>
                        </div>
                      )}
                      <div className="md:col-span-2">
                        <span className="font-medium text-secondary-700 dark:text-secondary-300">Selector:</span>
                        <code className="mr-2 px-2 py-1 bg-secondary-100 dark:bg-secondary-800 rounded text-secondary-900 dark:text-secondary-100 text-xs break-all">
                          {selectedElement.selector}
                        </code>
                      </div>
                      <div className="md:col-span-2">
                        <span className="font-medium text-secondary-700 dark:text-secondary-300">XPath:</span>
                        <code className="mr-2 px-2 py-1 bg-secondary-100 dark:bg-secondary-800 rounded text-secondary-900 dark:text-secondary-100 text-xs break-all">
                          {selectedElement.xpath}
                        </code>
                      </div>
                    </div>

                    {/* Name Input */}
                    {showNameInput && (
                      <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                        <form onSubmit={handleAddNamedElement} className="flex gap-2">
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
                              نام المان (انگلیسی):
                            </label>
                            <input
                              ref={nameInputRef}
                              type="text"
                              value={elementNameInput}
                              onChange={(e) => setElementNameInput(e.target.value)}
                              placeholder="مثال: productTitle, price, description"
                              className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              pattern="[a-zA-Z][a-zA-Z0-9_]*"
                              title="نام باید با حرف انگلیسی شروع شود و فقط شامل حروف، اعداد و underscore باشد"
                            />
                          </div>
                          <div className="flex items-end gap-2">
                            <button
                              type="submit"
                              disabled={!elementNameInput.trim()}
                              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-secondary-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors duration-200 text-sm font-medium"
                            >
                              افزودن
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelNameInput}
                              className="px-4 py-2 bg-secondary-200 hover:bg-secondary-300 dark:bg-secondary-700 dark:hover:bg-secondary-600 text-secondary-900 dark:text-secondary-100 rounded-lg transition-colors duration-200 text-sm font-medium"
                            >
                              انصراف
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Preview Footer */}
              <div className="px-6 py-4 bg-secondary-50 dark:bg-secondary-900 border-t border-secondary-200 dark:border-secondary-700 flex-shrink-0">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                    <span className="font-mono text-xs break-all">{previewUrl}</span>
                  </div>
                  <div className="text-xs text-secondary-500 dark:text-secondary-400">
                    پیش‌نمایش زنده
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Sidebar - Named Elements List */}
            {namedElements.length > 0 && (
              <div className="w-72 flex-shrink-0 card dark:card-dark shadow-2xl border-0 overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 py-2.5 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                      />
                    </svg>
                    <h3 className="text-white font-semibold text-xs">
                      المان‌ها ({namedElements.length})
                    </h3>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 bg-secondary-50 dark:bg-secondary-900">
                  {namedElements.map((element, index) => (
                    <div
                      key={index}
                      className="group relative p-2 bg-white dark:bg-secondary-800 rounded-md border border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="font-semibold text-xs text-blue-900 dark:text-blue-100 truncate">
                              {element.name}
                            </span>
                            <span className="text-[10px] text-secondary-500 dark:text-secondary-400 px-1 py-0.5 bg-secondary-100 dark:bg-secondary-700 rounded flex-shrink-0">
                              {element.tagName}
                            </span>
                          </div>
                          <code className="text-[10px] text-secondary-600 dark:text-secondary-400 break-all block font-mono bg-secondary-50 dark:bg-secondary-900 px-1 py-0.5 rounded leading-tight">
                            {element.selector}
                          </code>
                        </div>
                        <button
                          onClick={() => handleRemoveNamedElement(element.name)}
                          className="flex-shrink-0 p-0.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                          title="حذف"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Extracted Data Section */}
        {showExtractedData && extractedData && (
          <div className="max-w-7xl mx-auto mt-8 animate-fade-in">
            <div className="card dark:card-dark shadow-2xl border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <h2 className="text-white font-semibold text-lg">داده‌های استخراج شده</h2>
                </div>
                <button
                  onClick={() => setShowExtractedData(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="p-6 bg-secondary-50 dark:bg-secondary-900">
                <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 overflow-hidden">
                  <pre className="p-4 overflow-auto max-h-[600px] text-sm font-mono text-secondary-900 dark:text-secondary-100">
                    {JSON.stringify(extractedData, null, 2)}
                  </pre>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(extractedData, null, 2));
                    }}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
                  >
                    کپی JSON
                  </button>
                  <button
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(extractedData, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'extracted-data.json';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 bg-secondary-200 hover:bg-secondary-300 dark:bg-secondary-700 dark:hover:bg-secondary-600 text-secondary-900 dark:text-secondary-100 rounded-lg transition-colors duration-200 text-sm font-medium"
                  >
                    دانلود JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!previewData && !previewUrl && !isLoading && (
          <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="card dark:card-dark text-center py-16 border-2 border-dashed border-secondary-300 dark:border-secondary-700">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 mb-6">
                <svg
                  className="w-10 h-10 text-primary-600 dark:text-primary-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100 mb-2">
                آماده برای پیش‌نمایش
              </h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                آدرس اینترنتی را در بالا وارد کنید تا پیش‌نمایش آن را مشاهده کنید
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
