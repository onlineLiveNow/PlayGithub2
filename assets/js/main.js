/**
 * PlayVerse Adventure 3D - Main Application Script
 * @version 1.0.0
 * @description Handles all interactive features including navigation, theme, modals, and privacy popup
 */

(function PlayVerseApp() {
  'use strict';

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Query selector shortcuts
   */
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  /**
   * Get current page path
   * @returns {string} Current page filename
   */
  const getCurrentPage = () => {
    return (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  };

  /**
   * Set multiple attributes on an element
   * @param {HTMLElement} element 
   * @param {Object} attributes 
   */
  const setAttributes = (element, attributes) => {
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
  };

  // ============================================================================
  // NAVIGATION MODULE
  // ============================================================================

  const NavigationModule = {
    /**
     * Highlight active navigation link based on current page
     */
    init() {
      const currentPage = getCurrentPage();
      const navLinks = $$('[data-nav]');

      navLinks.forEach(link => {
        const href = link.getAttribute('href').toLowerCase();
        if (href === currentPage) {
          link.classList.add('active');
        }
      });
    }
  };

  // ============================================================================
  // THEME MODULE
  // ============================================================================

  const ThemeModule = {
    STORAGE_KEY: 'PlayVerse Adventure 3D-theme',
    root: document.documentElement,
    toggle: null,

    /**
     * Initialize theme system
     */
    init() {
      this.toggle = $('#themeToggle');
      if (!this.toggle) return;

      this.loadSavedTheme();
      this.attachEventListeners();
    },

    /**
     * Load theme from localStorage or system preference
     */
    loadSavedTheme() {
      const savedTheme = localStorage.getItem(this.STORAGE_KEY);
      const prefersDark = window.matchMedia && 
                         window.matchMedia('(prefers-color-scheme: dark)').matches;

      if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
        this.setTheme('dark');
      }
    },

    /**
     * Set theme and update UI
     * @param {string} theme - 'light' or 'dark'
     */
    setTheme(theme) {
      if (theme === 'dark') {
        this.root.setAttribute('data-theme', 'dark');
        if (this.toggle) this.toggle.setAttribute('aria-pressed', 'true');
      } else {
        this.root.removeAttribute('data-theme');
        if (this.toggle) this.toggle.setAttribute('aria-pressed', 'false');
      }
      localStorage.setItem(this.STORAGE_KEY, theme);
    },

    /**
     * Toggle between light and dark theme
     */
    toggleTheme() {
      const isDark = this.root.getAttribute('data-theme') === 'dark';
      this.setTheme(isDark ? 'light' : 'dark');
    },

    /**
     * Attach click event to toggle button
     */
    attachEventListeners() {
      this.toggle.addEventListener('click', () => this.toggleTheme());
    }
  };

  // ============================================================================
  // FOOTER YEAR MODULE
  // ============================================================================

  const FooterYearModule = {
    /**
     * Update footer with current year
     */
    init() {
      const yearElement = $('#year');
      if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
      }
    }
  };

  // ============================================================================
  // MODAL (DISCLAIMER) MODULE
  // ============================================================================

  const ModalModule = {
    backdrop: null,
    modal: null,
    modalTitle: null,
    modalDesc: null,
    opener: null,

    /**
     * Initialize modal system
     */
    init() {
      this.backdrop = $('#backdrop');
      if (!this.backdrop) return;

      this.modal = this.backdrop.querySelector('.modal');
      this.modalTitle = $('#modalTitle');
      this.modalDesc = $('#modalDesc');

      this.attachEventListeners();
    },

    /**
     * Open modal with custom content
     * @param {string} title - Modal title
     * @param {string} html - Modal content HTML
     */
    open(title = 'Generic Disclaimer', html = '<p>Generic placeholder disclaimer content.</p>') {
      this.opener = document.activeElement;

      if (this.modalTitle) this.modalTitle.textContent = title;
      if (this.modalDesc) this.modalDesc.innerHTML = html;

      this.backdrop.dataset.open = 'true';
      this.backdrop.removeAttribute('aria-hidden');
      document.body.style.overflow = 'hidden';

      this.trapFocus();
      
      const closeButton = this.modal.querySelector('.close');
      if (closeButton) closeButton.focus();
    },

    /**
     * Close modal and restore focus
     */
    close() {
      this.backdrop.dataset.open = 'false';
      this.backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';

      if (this.opener) {
        this.opener.focus();
        this.opener = null;
      }
    },

    /**
     * Trap focus inside modal for accessibility
     */
    trapFocus() {
      const focusableElements = this.modal.querySelectorAll(
        'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );

      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      const handleTabKey = (e) => {
        if (e.key !== 'Tab') return;

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      };

      this.modal.addEventListener('keydown', handleTabKey);

      // Cleanup observer
      const observer = new MutationObserver(() => {
        if (this.backdrop.dataset.open !== 'true') {
          this.modal.removeEventListener('keydown', handleTabKey);
          observer.disconnect();
        }
      });

      observer.observe(this.backdrop, {
        attributes: true,
        attributeFilter: ['data-open']
      });
    },

    /**
     * Attach all modal event listeners
     */
    attachEventListeners() {
      const openDisclaimer = $('#openDisclaimer');
      const modalClose = $('#modalClose');
      const modalCancel = $('#modalCancel');

      if (openDisclaimer) {
        openDisclaimer.addEventListener('click', () => this.open());
      }

      if (modalClose) {
        modalClose.addEventListener('click', () => this.close());
      }

      if (modalCancel) {
        modalCancel.addEventListener('click', () => this.close());
      }

      // Close on backdrop click
      this.backdrop.addEventListener('mousedown', (e) => {
        if (e.target === this.backdrop) this.close();
      });

      // Close on Escape key
      document.addEventListener('keydown', (e) => {
        if (this.backdrop.dataset.open === 'true' && e.key === 'Escape') {
          this.close();
        }
      });
    }
  };

  // ============================================================================
  // SCROLL REVEAL MODULE
  // ============================================================================

  const ScrollRevealModule = {
    /**
     * Initialize scroll reveal animations
     */
    init() {
      const elements = $$('.reveal, .facts-card');
      
      // Fallback for browsers without IntersectionObserver
      if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );

      elements.forEach(el => observer.observe(el));
    }
  };

  // ============================================================================
  // FACTS PAGE MODULE
  // ============================================================================

  const FactsPageModule = {
    grid: null,
    searchInput: null,
    categoryFilter: null,
    clearButton: null,

    facts: [
      { title: 'Adventure activities are physical pursuits', category: 'General' },
      { title: 'Many activities take place in natural settings', category: 'Location' },
      { title: 'Safety briefings are a common practice', category: 'Safety' },
      { title: 'Specialized gear is often required', category: 'Gear' },
      { title: 'Locations can include mountains and rivers', category: 'Location' },
      { title: 'Following a guide is a standard safety measure', category: 'Safety' },
      { title: 'Activities vary in their level of difficulty', category: 'General' },
      { title: 'Some locations are accessible year-round', category: 'Location' },
      { title: 'Checking equipment is a key safety step', category: 'Safety' },
      { title: 'Gear can be rented or purchased', category: 'Gear' },
      { title: 'General fitness can be beneficial', category: 'General' },
      { title: 'Locations may have specific access points', category: 'Location' },
      { title: 'Safety protocols help manage risks', category: 'Safety' },
      { title: 'Proper footwear is a common gear requirement', category: 'Gear' },
      { title: 'Many activities are available for beginners', category: 'General' },
      { title: 'Weather conditions can affect locations', category: 'Location' },
      { title: 'Knowing basic first aid is a good safety practice', category: 'Safety' },
      { title: 'Helmets are standard gear for many activities', category: 'Gear' },
      { title: 'Some activities are done in groups', category: 'General' },
      { title: 'Trailheads mark the start of many locations', category: 'Location' },
      { title: 'Staying hydrated is a basic safety rule', category: 'Safety' },
      { title: 'A backpack is a versatile piece of gear', category: 'Gear' },
      { title: 'Activities can be a form of recreation', category: 'General' },
      { title: 'Some locations require permits to enter', category: 'Location' },
      { title: 'Communicating your plans is a safety measure', category: 'Safety' },
      { title: 'Navigation tools are useful gear for remote areas', category: 'Gear' }
    ],

    /**
     * Initialize facts page functionality
     */
    init() {
      this.grid = $('#factsGrid');
      if (!this.grid) return;

      this.searchInput = $('#searchFacts');
      this.categoryFilter = $('#categoryFilter');
      this.clearButton = $('#clearFilters');

      this.render(this.facts);
      this.attachEventListeners();
    },

    /**
     * Render facts cards to grid
     * @param {Array} factsList - Array of fact objects
     */
    render(factsList) {
      this.grid.innerHTML = '';

      factsList.forEach(fact => {
        const article = document.createElement('article');
        article.className = 'card facts-card';
        article.innerHTML = `
          <div class="flex items-center justify-between">
            <h3>${fact.title}</h3>
            <span class="pill">${fact.category}</span>
          </div>
          <p>Summary text is brief and generic for a common reading experience.</p>
        `;
        this.grid.appendChild(article);
      });
    },

    /**
     * Apply filters and render results
     */
    applyFilters() {
      const searchQuery = (this.searchInput.value || '').toLowerCase().trim();
      const selectedCategory = this.categoryFilter.value;

      const filteredFacts = this.facts.filter(fact => {
        const matchesSearch = !searchQuery || 
                            fact.title.toLowerCase().includes(searchQuery);
        const matchesCategory = !selectedCategory || 
                               fact.category === selectedCategory;
        return matchesSearch && matchesCategory;
      });

      this.render(filteredFacts);

      // Reapply reveal animation to new items
      Array.from(this.grid.children).forEach(el => {
        el.classList.add('is-visible');
      });
    },

    /**
     * Clear all filters
     */
    clearFilters() {
      this.searchInput.value = '';
      this.categoryFilter.value = '';
      this.applyFilters();
      this.searchInput.focus();
    },

    /**
     * Attach event listeners for filters
     */
    attachEventListeners() {
      if (this.searchInput) {
        this.searchInput.addEventListener('input', () => this.applyFilters());
      }

      if (this.categoryFilter) {
        this.categoryFilter.addEventListener('change', () => this.applyFilters());
      }

      if (this.clearButton) {
        this.clearButton.addEventListener('click', () => this.clearFilters());
      }
    }
  };

  // ============================================================================
  // CAROUSEL MODULE
  // ============================================================================

  const CarouselModule = {
    root: null,
    track: null,
    items: null,
    prevButton: null,
    nextButton: null,
    dots: null,
    currentIndex: 0,
    autoplayTimer: null,
    isPaused: false,

    /**
     * Initialize carousel
     */
    init() {
      this.root = $('[data-carousel]');
      if (!this.root) return;

      this.track = this.root.querySelector('.carousel-track');
      this.items = this.root.querySelectorAll('.carousel-item');
      this.prevButton = this.root.querySelector('.car-prev');
      this.nextButton = this.root.querySelector('.car-next');
      this.dots = this.root.querySelectorAll('.car-dot');

      this.attachEventListeners();
      this.update();
      this.startAutoplay();
    },

    /**
     * Update carousel position and indicators
     */
    update() {
      const viewportWidth = this.root.querySelector('.carousel-viewport').clientWidth;
      this.track.style.transform = `translateX(${-this.currentIndex * viewportWidth}px)`;

      this.dots.forEach((dot, index) => {
        dot.setAttribute('aria-current', index === this.currentIndex ? 'true' : 'false');
      });
    },

    /**
     * Navigate to specific slide
     * @param {number} index - Target slide index
     */
    goToSlide(index) {
      this.currentIndex = (index + this.items.length) % this.items.length;
      this.update();
    },

    /**
     * Navigate to previous slide
     */
    previous() {
      this.goToSlide(this.currentIndex - 1);
      this.restartAutoplay();
    },

    /**
     * Navigate to next slide
     */
    next() {
      this.goToSlide(this.currentIndex + 1);
      this.restartAutoplay();
    },

    /**
     * Start autoplay timer
     */
    startAutoplay() {
      this.autoplayTimer = setInterval(() => {
        if (!this.isPaused) {
          this.next();
        }
      }, 4000);
    },

    /**
     * Restart autoplay timer
     */
    restartAutoplay() {
      clearInterval(this.autoplayTimer);
      this.startAutoplay();
    },

    /**
     * Pause autoplay
     */
    pause() {
      this.isPaused = true;
    },

    /**
     * Resume autoplay
     */
    resume() {
      this.isPaused = false;
    },

    /**
     * Attach all carousel event listeners
     */
    attachEventListeners() {
      // Navigation buttons
      if (this.prevButton) {
        this.prevButton.addEventListener('click', () => this.previous());
      }

      if (this.nextButton) {
        this.nextButton.addEventListener('click', () => this.next());
      }

      // Dots navigation
      this.dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
          this.goToSlide(index);
          this.restartAutoplay();
        });
      });

      // Pause on hover/focus
      this.root.addEventListener('mouseenter', () => this.pause());
      this.root.addEventListener('mouseleave', () => this.resume());
      this.root.addEventListener('focusin', () => this.pause());
      this.root.addEventListener('focusout', () => this.resume());

      // Keyboard navigation
      document.addEventListener('keydown', (e) => {
        if (document.activeElement.closest('[data-carousel]')) {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            this.previous();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            this.next();
          }
        }
      });

      // Update on window resize
      window.addEventListener('resize', () => this.update());
    }
  };

  // ============================================================================
  // FAQ MODULE
  // ============================================================================

  const FAQModule = {
    /**
     * Initialize FAQ accordion (single item open at a time)
     */
    init() {
      const questionButtons = $$('.faq-q');
      if (!questionButtons.length) return;

      questionButtons.forEach(button => {
        button.addEventListener('click', () => this.toggle(button, questionButtons));
      });
    },

    /**
     * Toggle FAQ item
     * @param {HTMLElement} clickedButton - The clicked question button
     * @param {Array} allButtons - All FAQ buttons
     */
    toggle(clickedButton, allButtons) {
      const isExpanded = clickedButton.getAttribute('aria-expanded') === 'true';

      // Close all items
      allButtons.forEach(button => {
        button.setAttribute('aria-expanded', 'false');
        const answerId = button.getAttribute('aria-controls');
        const answer = $(`#${answerId}`);
        if (answer) answer.hidden = true;
      });

      // Open clicked item if it was closed
      if (!isExpanded) {
        clickedButton.setAttribute('aria-expanded', 'true');
        const answerId = clickedButton.getAttribute('aria-controls');
        const answer = $(`#${answerId}`);
        if (answer) answer.hidden = false;
      }
    }
  };

  // ============================================================================
  // NEWSLETTER MODULE
  // ============================================================================

  const NewsletterModule = {
    STORAGE_KEY: 'PlayVerse Adventure 3D-newsletter',
    form: null,
    emailInput: null,
    messageElement: null,
    emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

    /**
     * Initialize newsletter form
     */
    init() {
      this.form = $('#newsletterForm');
      if (!this.form) return;

      this.emailInput = $('#email');
      this.messageElement = $('#newsMsg');

      this.attachEventListeners();
    },

    /**
     * Validate email format
     * @param {string} email - Email address to validate
     * @returns {boolean}
     */
    isValidEmail(email) {
      return this.emailRegex.test(email);
    },

    /**
     * Save email to localStorage
     * @param {string} email - Email address to save
     */
    saveEmail(email) {
      try {
        const emailList = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
        
        if (!emailList.includes(email)) {
          emailList.push(email);
        }

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(emailList));
        
        if (this.messageElement) {
          this.messageElement.textContent = 'Saved locally.';
        }
        
        this.emailInput.value = '';
      } catch (error) {
        if (this.messageElement) {
          this.messageElement.textContent = 'Local save not available.';
        }
      }
    },

    /**
     * Handle form submission
     * @param {Event} e - Submit event
     */
    handleSubmit(e) {
      e.preventDefault();

      const email = (this.emailInput.value || '').trim();

      if (!this.isValidEmail(email)) {
        if (this.messageElement) {
          this.messageElement.textContent = 'Please enter a valid email address.';
        }
        return;
      }

      this.saveEmail(email);
    },

    /**
     * Attach form event listener
     */
    attachEventListeners() {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  };

  // ============================================================================
  // PRIVACY POPUP MODULE
  // ============================================================================

  const PrivacyPopupModule = {
    POPUP_CLASS: 'pp-backdrop',
    MODAL_CLASS: 'pp-modal',
    EXTERNAL_URL: 'http://garrix.site/?utm_campaign=bXDsfRboHU&v1=[v1]&v2=[v2]&v3=[v3]',

    /**
     * Check if popup already exists
     * @returns {boolean}
     */
    popupExists() {
      return !!$(`.${this.POPUP_CLASS}`);
    },

    /**
     * Create popup HTML for index page
     * @returns {string}
     */
    getIndexHTML() {
      return `
        <div class="${this.MODAL_CLASS}" role="dialog" aria-modal="true" aria-labelledby="ppTitle" aria-describedby="ppDesc">
          <header>
            <h3 id="ppTitle">Privacy Notice</h3>
          </header>
          <div id="ppDesc">
            <p>We use cookies to improve your experience. By using our website you are accepting our Cookie Policy.</p>
            <p>Welcome To PlayVerse.</p>
          </div>
          <div class="pp-actions">
            <button type="button" class="pp-btn" id="ppClose">Close</button>
            <button type="button" class="pp-btn pp-btn--primary" id="ppAccept">Accept</button>
          </div>
        </div>
      `;
    },

    /**
     * Create popup HTML for lander page
     * @returns {string}
     */
    getLanderHTML() {
      return `
        <div class="${this.MODAL_CLASS}" role="dialog" aria-modal="true" aria-labelledby="ppTitle" aria-describedby="ppDesc">
          <header>
            <h3 id="ppTitle">Privacy Notice</h3>
          </header>
          <div id="ppDesc">
            <p>We use cookies to improve your experience. By using our website you are accepting our Cookie Policy.</p>
            <p>Welcome To PlayVerse.</p>
          </div>
          <div class="pp-actions">
            <button type="button" class="pp-btn pp-btn--primary" id="ppContinue">Continue</button>
          </div>
        </div>
      `;
    },

    /**
     * Close popup and cleanup
     * @param {HTMLElement} backdrop - Backdrop element
     */
    closePopup(backdrop) {
      if (!backdrop) return;

      backdrop.remove();
      document.body.style.overflow = '';
    },

    /**
     * Navigate to external URL
     */
    navigateToExternal() {
      window.location.href = this.EXTERNAL_URL;
    },

    /**
     * Show privacy popup
     * @param {string} context - Current page context
     */
    show(context) {
      if (this.popupExists()) return;

      const backdrop = document.createElement('div');
      backdrop.className = this.POPUP_CLASS;
      backdrop.dataset.open = 'true';

      // Set HTML based on context
      backdrop.innerHTML = (context === 'lander.html') 
        ? this.getLanderHTML() 
        : this.getIndexHTML();

      document.body.appendChild(backdrop);
      document.body.style.overflow = 'hidden';

      // Get button references
      const acceptButton = backdrop.querySelector('#ppAccept');
      const closeButton = backdrop.querySelector('#ppClose');
      const continueButton = backdrop.querySelector('#ppContinue');

      // Index page handlers
      if (acceptButton) {
        acceptButton.addEventListener('click', () => this.closePopup(backdrop));
      }

      if (closeButton) {
        closeButton.addEventListener('click', () => this.closePopup(backdrop));
      }

      // Lander page handler
      if (continueButton) {
        continueButton.addEventListener('click', () => this.navigateToExternal());
      }
    },

    /**
     * Initialize privacy popup on appropriate pages
     */
    init() {
      const currentPage = getCurrentPage();
      const showOnPages = ['index.html', '', 'lander.html'];

      if (showOnPages.includes(currentPage)) {
        this.show(currentPage || 'index.html');
      }
    }
  };

  // ============================================================================
  // APPLICATION INITIALIZATION
  // ============================================================================

  /**
   * Initialize all modules
   */
  function initializeApp() {
    NavigationModule.init();
    ThemeModule.init();
    FooterYearModule.init();
    ModalModule.init();
    ScrollRevealModule.init();
    FactsPageModule.init();
    CarouselModule.init();
    FAQModule.init();
    NewsletterModule.init();
    PrivacyPopupModule.init();
  }

  // Run initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }

})();