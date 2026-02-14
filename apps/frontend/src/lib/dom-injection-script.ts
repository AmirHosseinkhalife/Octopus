/**
 * Script برای inject کردن به داخل iframe
 * این script قابلیت highlight و selection المان‌ها را اضافه می‌کند
 */

export const getDomInjectionScript = () => {
  return `
    (function() {
      let isSelectionMode = true;
      let selectedElement = null;
      let hoveredElement = null;
      let highlightStyle = null;

      // ایجاد style برای highlight
      function createHighlightStyle() {
        if (highlightStyle) return;
        highlightStyle = document.createElement('style');
        highlightStyle.id = 'octopus-highlight-style';
        highlightStyle.textContent = \`
          .octopus-hover-highlight {
            outline: 3px solid #3b82f6 !important;
            outline-offset: 2px !important;
            background-color: rgba(59, 130, 246, 0.1) !important;
            cursor: pointer !important;
            position: relative !important;
            z-index: 999999 !important;
          }
          .octopus-selected-highlight {
            outline: 3px solid #10b981 !important;
            outline-offset: 2px !important;
            background-color: rgba(16, 185, 129, 0.15) !important;
            position: relative !important;
            z-index: 999999 !important;
          }
          .octopus-tooltip {
            position: absolute;
            background: #1f2937;
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-family: monospace;
            z-index: 1000000;
            pointer-events: none;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
            max-width: 300px;
            word-break: break-all;
          }
        \`;
        document.head.appendChild(highlightStyle);
      }

      // ساخت CSS Selector از المان
      function generateSelector(element) {
        if (!element || element === document.body) return 'body';
        
        // اگر id داشته باشد
        if (element.id) {
          return '#' + element.id;
        }
        
        // اگر class داشته باشد
        if (element.className && typeof element.className === 'string') {
          const classes = element.className.trim().split(/\\s+/).filter(c => c);
          if (classes.length > 0) {
            const classSelector = '.' + classes.join('.');
            const matches = document.querySelectorAll(classSelector);
            if (matches.length === 1) {
              return classSelector;
            }
          }
        }
        
        // استفاده از tag name و nth-child
        let selector = element.tagName.toLowerCase();
        let parent = element.parentElement;
        let index = 1;
        
        if (parent) {
          const siblings = Array.from(parent.children);
          index = siblings.indexOf(element) + 1;
          selector = selector + ':nth-child(' + index + ')';
          
          // اضافه کردن parent selector
          const parentSelector = generateSelector(parent);
          if (parentSelector && parentSelector !== 'body') {
            selector = parentSelector + ' > ' + selector;
          }
        }
        
        return selector;
      }

      // ساخت XPath از المان
      function generateXPath(element) {
        if (!element || element === document.body) return '/html/body';
        
        if (element.id) {
          return '//*[@id="' + element.id + '"]';
        }
        
        const parts = [];
        let current = element;
        
        while (current && current.nodeType === Node.ELEMENT_NODE) {
          let index = 1;
          const siblings = Array.from(current.parentElement?.children || []);
          const sameTagSiblings = siblings.filter(s => s.tagName === current.tagName);
          
          if (sameTagSiblings.length > 1) {
            index = sameTagSiblings.indexOf(current) + 1;
          }
          
          const tagName = current.tagName.toLowerCase();
          parts.unshift(tagName + '[' + index + ']');
          
          current = current.parentElement;
          if (current === document.body) break;
        }
        
        return '/' + parts.join('/');
      }

      // دریافت اطلاعات المان
      function getElementInfo(element) {
        if (!element) return null;
        
        return {
          tagName: element.tagName.toLowerCase(),
          id: element.id || null,
          className: element.className || null,
          textContent: element.textContent?.trim().substring(0, 100) || null,
          selector: generateSelector(element),
          xpath: generateXPath(element),
          attributes: Array.from(element.attributes).reduce((acc, attr) => {
            acc[attr.name] = attr.value;
            return acc;
          }, {}),
        };
      }

      // نمایش tooltip
      function showTooltip(element, event) {
        const existingTooltip = document.querySelector('.octopus-tooltip');
        if (existingTooltip) {
          existingTooltip.remove();
        }

        const info = getElementInfo(element);
        if (!info) return;

        const tooltip = document.createElement('div');
        tooltip.className = 'octopus-tooltip';
        tooltip.innerHTML = \`
          <div><strong>Tag:</strong> \${info.tagName}</div>
          \${info.id ? '<div><strong>ID:</strong> ' + info.id + '</div>' : ''}
          \${info.className ? '<div><strong>Class:</strong> ' + info.className + '</div>' : ''}
          <div><strong>Selector:</strong> \${info.selector}</div>
        \`;

        document.body.appendChild(tooltip);

        const rect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;

        tooltip.style.left = (rect.left + scrollX + rect.width / 2 - tooltipRect.width / 2) + 'px';
        tooltip.style.top = (rect.top + scrollY - tooltipRect.height - 10) + 'px';

        // اگر tooltip از صفحه خارج شود، آن را بالا قرار بده
        if (tooltip.offsetTop < 0) {
          tooltip.style.top = (rect.bottom + scrollY + 10) + 'px';
        }
      }

      // حذف highlight
      function removeHighlight() {
        if (hoveredElement && hoveredElement !== selectedElement) {
          hoveredElement.classList.remove('octopus-hover-highlight');
        }
        hoveredElement = null;
        
        const tooltip = document.querySelector('.octopus-tooltip');
        if (tooltip) {
          tooltip.remove();
        }
      }

      // اضافه کردن highlight
      function addHighlight(element) {
        if (!isSelectionMode) return;
        if (element === selectedElement) return;
        
        removeHighlight();
        hoveredElement = element;
        element.classList.add('octopus-hover-highlight');
      }

      // انتخاب المان
      function selectElement(element) {
        if (!isSelectionMode) return;
        
        // حذف highlight قبلی
        if (selectedElement) {
          selectedElement.classList.remove('octopus-selected-highlight');
        }
        
        selectedElement = element;
        element.classList.add('octopus-selected-highlight');
        
        const info = getElementInfo(element);
        
        // ارسال اطلاعات به parent window
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({
              type: 'ELEMENT_SELECTED',
              data: info
            }, '*');
          }
        } catch (e) {
          console.warn('Error sending element info to parent:', e);
        }
        
        removeHighlight();
      }

      // Event handlers
      function handleMouseOver(event) {
        if (!isSelectionMode) return;
        try {
          event.stopPropagation();
          const element = event.target;
          if (element && element !== document.body && element !== document.documentElement && element !== document) {
            addHighlight(element);
            showTooltip(element, event);
          }
        } catch (e) {
          console.warn('Error in handleMouseOver:', e);
        }
      }

      function handleMouseOut(event) {
        if (!isSelectionMode) return;
        try {
          removeHighlight();
        } catch (e) {
          console.warn('Error in handleMouseOut:', e);
        }
      }

      function handleClick(event) {
        if (!isSelectionMode) return;
        try {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          const element = event.target;
          if (element && element !== document.body && element !== document.documentElement && element !== document) {
            selectElement(element);
          }
        } catch (e) {
          console.warn('Error in handleClick:', e);
        }
      }

      // Toggle selection mode
      function toggleSelectionMode(enabled) {
        if (enabled !== undefined) {
          isSelectionMode = enabled;
        } else {
          isSelectionMode = !isSelectionMode;
        }
        
        if (!isSelectionMode) {
          removeHighlight();
          if (selectedElement) {
            try {
              selectedElement.classList.remove('octopus-selected-highlight');
            } catch (e) {
              console.warn('Error removing highlight:', e);
            }
            selectedElement = null;
          }
        }
        
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({
              type: 'SELECTION_MODE_TOGGLED',
              data: { isSelectionMode }
            }, '*');
          }
        } catch (e) {
          console.warn('Error sending message to parent:', e);
        }
      }

      // جلوگیری از navigation در حالت selection mode
      function preventNavigation(event) {
        if (isSelectionMode) {
          // فقط برای لینک‌ها و form ها
          const target = event.target;
          if (target && (target.tagName === 'A' || target.tagName === 'FORM' || target.closest('a') || target.closest('form'))) {
            // فقط اگر در حالت selection mode هستیم، از navigation جلوگیری می‌کنیم
            // اما اگر کاربر واقعاً می‌خواهد کلیک کند، باید selection mode را خاموش کند
            return;
          }
        }
      }

      // Initialize
      function init() {
        try {
          createHighlightStyle();
          
          // استفاده از capture phase برای جلوگیری از تداخل با event handlers دیگر
          document.addEventListener('mouseover', handleMouseOver, true);
          document.addEventListener('mouseout', handleMouseOut, true);
          document.addEventListener('click', handleClick, true);
          
          // جلوگیری از navigation در حالت selection mode (فقط برای لینک‌ها)
          document.addEventListener('click', function(event) {
            if (isSelectionMode) {
              const target = event.target;
              const link = target.closest('a');
              if (link && link.href) {
                // اگر لینک است، از navigation جلوگیری می‌کنیم
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                // المان را انتخاب می‌کنیم
                selectElement(link);
              }
            }
          }, true);
          
          // Listen for messages from parent
          window.addEventListener('message', function(event) {
            try {
              if (event.data && event.data.type === 'TOGGLE_SELECTION_MODE') {
                toggleSelectionMode(event.data.enabled);
              }
            } catch (e) {
              console.warn('Error handling message:', e);
            }
          });
        } catch (e) {
          console.error('Error initializing DOM injection script:', e);
        }
      }

      // Wait for DOM to be ready
      try {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', init);
        } else {
          // اگر DOM آماده است، کمی صبر کنیم تا همه چیز لود شود
          setTimeout(init, 100);
        }
      } catch (e) {
        console.error('Error setting up DOM injection:', e);
      }
    })();
  `;
};

