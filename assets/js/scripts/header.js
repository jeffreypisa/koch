export function header() {
    const header = document.querySelector('.header');
    const topbar = document.querySelector('.topbar');
    const body = document.body;
    const root = document.documentElement;
    const dropdownToggles = document.querySelectorAll('[data-dropdown-trigger]');
    const dropdownPanels = document.querySelectorAll('[data-dropdown-panel]');
    const subNav = document.querySelector('.sub-nav');
    const takeoverToggle = document.querySelector('[data-takeover-toggle]');
    const takeoverMenu = document.querySelector('[data-takeover-menu]');
    const takeoverOpeners = [...document.querySelectorAll('[data-takeover-open]')];
    let takeoverOpener = takeoverToggle;
    const takeoverBackground = new Map();
    const panelTransition = 320;
    const stickyRevealOffset = 600;
    const menuBreakpoint = header?.dataset.menuBreakpoint || 'lg';
    const scrollMode = header?.dataset.scrollMode || 'reveal';
    const menuVariant = header?.dataset.menuVariant || 'dropdown';
    const menuInteraction = header?.dataset.menuInteraction === 'click' ? 'click' : 'hover';
    const megaDropdownOpenClass = 'mega-dropdown-open';
    const megaDropdownSwitchingClass = 'mega-dropdown-switching';
    const megaDropdownResizingClass = 'mega-dropdown-resizing';
    const dropdownOpenDelay = 180;
    let megaDropdownFinishTimer = null;
    let megaDropdownResizeTimer = null;
    let megaDropdownOpenTimer = null;
    let megaDropdownCloseTimer = null;
    let mobileMenuButtonTimer = null;

    let lastScrollTop = 0;
    let ticking = false;
    let scrollThreshold = 24;
    let scrolledThreshold = 140;
    const mobileMenuButtonRevealOffset = 200;
    let stickyActive = false;
    let stickyJustActivated = false;
    let menuBreakpointWidth = getBreakpointWidth();

    function getBreakpointWidth() {
        if (menuBreakpoint === 'all') {
            return 0;
        }

        const breakpointVar = `--bs-breakpoint-${menuBreakpoint}`;
        const cssValue = getComputedStyle(document.documentElement)
            .getPropertyValue(breakpointVar)
            .trim();
        const numericValue = parseInt(cssValue, 10);

        return Number.isNaN(numericValue) ? 992 : numericValue;
    }

    const isDesktop = () => window.innerWidth >= menuBreakpointWidth;
    const isTakeoverVariant = () => menuVariant === 'takeover';
    const isMegaDropdownVariant = () =>
        menuVariant === 'mega_dropdown' || menuVariant === 'dropdown';
    const usesHoverInteraction = () =>
        menuInteraction === 'hover' && window.matchMedia('(hover: hover)').matches;
    // Normal Bootstrap dropdowns share the configured desktop hover behaviour.
    header?.querySelectorAll('.main-nav .dropdown').forEach((item) => {
        const toggle = item.querySelector(':scope > [data-bs-toggle="dropdown"]');
        if (!toggle) return;
        const dropdown = window.bootstrap.Dropdown.getOrCreateInstance(toggle);
        let closeTimer;
        item.addEventListener('mouseenter', () => {
            if (!isDesktop() || !usesHoverInteraction()) return;
            window.clearTimeout(closeTimer);
            // Bootstrap show() focuses the trigger, even when opened by hover.
            // Restore the existing focus so pointer movement never steals keyboard focus.
            const previousFocus = document.activeElement;
            dropdown.show();
            if (document.activeElement === toggle && previousFocus !== toggle) {
                if (previousFocus instanceof HTMLElement && previousFocus !== document.body) {
                    previousFocus.focus({ preventScroll: true });
                } else {
                    toggle.blur();
                }
            }
        });
        item.addEventListener('mouseleave', () => {
            if (!usesHoverInteraction()) return;
            closeTimer = window.setTimeout(() => dropdown.hide(), 150);
        });
        item.addEventListener('focusout', (event) => {
            // Safari may move focus to the body on mouse-down of a submenu link.
            // Keep the hovered panel open until its click has followed the link.
            if (!item.contains(event.relatedTarget) && !(usesHoverInteraction() && item.matches(':hover'))) dropdown.hide();
        });
        if (menuInteraction === 'hover' && toggle.matches('a[href]')) {
            // Bootstrap delegates clicks in the document capture phase. Intercept
            // earlier so the entire anchor (including its chevron) keeps native
            // navigation, keyboard activation and modifier-click behaviour.
            window.addEventListener('click', (event) => {
                if (!toggle.contains(event.target)) return;
                event.stopPropagation();
                dropdown.hide();
            }, true);
        }
        window.addEventListener('resize', () => {
            if (!isDesktop()) { window.clearTimeout(closeTimer); dropdown.hide(); }
        });
    });
    const clearMegaDropdownIndicator = () => {
        if (!header) return;
        header.classList.remove('mega-dropdown-has-active');
        header.style.removeProperty('--mega-dropdown-indicator-left');
        header.style.removeProperty('--mega-dropdown-indicator-width');
    };
    const syncMegaDropdownIndicator = () => {
        if (!header || !isMegaDropdownVariant()) return;

        const activeToggle = header.querySelector(
            '[data-dropdown-trigger].is-active'
        );
        if (!activeToggle) {
            clearMegaDropdownIndicator();
            return;
        }

        const headerRect = header.getBoundingClientRect();
        const toggleRect = activeToggle.getBoundingClientRect();
        const left = Math.max(0, toggleRect.left - headerRect.left);
        const width = Math.max(0, toggleRect.width);

        header.style.setProperty('--mega-dropdown-indicator-left', `${left}px`);
        header.style.setProperty('--mega-dropdown-indicator-width', `${width}px`);
        header.classList.add('mega-dropdown-has-active');
    };
    const toggleLabelOpen = takeoverToggle?.dataset.labelOpen || window.ajaxurl?.i18n?.menu || 'Menu';
    const toggleLabelClose = takeoverToggle?.dataset.labelClose || window.ajaxurl?.i18n?.close || 'Sluiten';
    const configuredTakeoverButtonVariant =
        takeoverToggle?.dataset.takeoverButtonVariant || 'auto';
    const takeoverButtonClassLightHeader =
        takeoverToggle?.dataset.takeoverButtonClassLight || 'btn-outline-dark';
    const takeoverButtonClassDarkHeader =
        takeoverToggle?.dataset.takeoverButtonClassDark || 'btn-outline-light';
    const takeoverButtonActiveClassLightHeader =
        takeoverToggle?.dataset.takeoverButtonActiveClassLight ||
        takeoverButtonClassLightHeader;
    const takeoverButtonActiveClassDarkHeader =
        takeoverToggle?.dataset.takeoverButtonActiveClassDark ||
        takeoverButtonClassDarkHeader;
    const splitClassString = (value) =>
        (value || '')
            .split(/\s+/)
            .map((token) => token.trim())
            .filter(Boolean);
    const takeoverButtonClasses = new Set([
        ...splitClassString(takeoverButtonClassLightHeader),
        ...splitClassString(takeoverButtonClassDarkHeader),
        ...splitClassString(takeoverButtonActiveClassLightHeader),
        ...splitClassString(takeoverButtonActiveClassDarkHeader),
    ]);
    const focusableSelector = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled]):not([type="hidden"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    const getTakeoverFocusableElements = () => {
        if (!header || !takeoverMenu) return [];

        const combined = [
            ...Array.from(header.querySelectorAll(focusableSelector)),
            ...Array.from(takeoverMenu.querySelectorAll(focusableSelector)),
        ];

        return Array.from(new Set(combined)).filter((element) => {
            if (!(element instanceof HTMLElement)) return false;
            if (element.closest('[hidden]')) return false;
            if (element.closest('[aria-hidden="true"]')) return false;

            const styles = window.getComputedStyle(element);
            if (styles.display === 'none' || styles.visibility === 'hidden') {
                return false;
            }

            return element.getClientRects().length > 0;
        });
    };

    const syncTakeoverToggleVariant = () => {
        if (!takeoverToggle || !isTakeoverVariant()) return;
        const applyButtonClass = (classString) => {
            const nextClasses = splitClassString(classString);
            // An unchanged class needs no DOM write during scrolling.
            takeoverButtonClasses.forEach(name => {
                takeoverToggle.classList.toggle(name, nextClasses.includes(name));
            });
        };
        const isActiveState = document.body.classList.contains('takeovermenu-open');
        const classForTone = (tone) => {
            if (tone === 'dark') {
                return isActiveState
                    ? takeoverButtonActiveClassDarkHeader
                    : takeoverButtonClassDarkHeader;
            }

            return isActiveState
                ? takeoverButtonActiveClassLightHeader
                : takeoverButtonClassLightHeader;
        };

        if (configuredTakeoverButtonVariant === 'light' || configuredTakeoverButtonVariant === 'dark') {
            applyButtonClass(classForTone(configuredTakeoverButtonVariant));
            return;
        }

        const isTakeoverOpen = document.body.classList.contains('takeovermenu-open');
        const isTransparentHeader = document.body.classList.contains('header-transparent');
        const isHeaderScrolled = header?.classList.contains('scrolled');
        const resolvedTone = isTakeoverOpen || !isTransparentHeader || isHeaderScrolled
            ? 'light'
            : 'dark';

        applyButtonClass(classForTone(resolvedTone));
    };

    const updateHeaderOffset = () => {
        const headerHeight = header?.offsetHeight || 0;
        const topbarHeight = topbar?.offsetHeight || 0;
        const totalHeight = headerHeight;
        // Transparent heroes balance their whitespace from the visible logo bottom.
        const brand = header?.querySelector('.header-brand');
        const brandBottom = brand && header
            ? Math.max(0, brand.getBoundingClientRect().bottom - header.getBoundingClientRect().top)
            : totalHeight;
        root.style.setProperty('--header-content-bottom', `${brandBottom}px`);
        body.style.setProperty('--header-content-bottom', `${brandBottom}px`);
        root.style.setProperty('--topbar-height', `${topbarHeight}px`);

        scrolledThreshold = Math.max(140, (headerHeight || 60) + 30);
        scrollThreshold = Math.max(16, Math.round((headerHeight || 60) * 0.4));
        root.style.setProperty('--header-height', `${headerHeight}px`);
        root.style.setProperty('--header-total-height', `${totalHeight}px`);
        root.style.setProperty('--header-sticky-space', `${totalHeight}px`);
        body.style.setProperty('--header-total-height', `${totalHeight}px`);
        body.style.setProperty('--header-sticky-space', `${totalHeight}px`);
        root.style.setProperty('--header-visible-offset', `${headerHeight}px`);
    };

    const syncHeaderVisibleOffset = () => {
        if (!header) return;

        const headerRect = header.getBoundingClientRect();
        const visibleOffset = `${Math.max(0, headerRect.bottom)}px`;
        if (root.style.getPropertyValue('--header-visible-offset') !== visibleOffset) {
            root.style.setProperty('--header-visible-offset', visibleOffset);
        }
    };
    const clearMegaDropdownTop = () => {
        root.style.removeProperty('--mega-dropdown-top');
    };
    const syncMegaDropdownTop = () => {
        if (!header) return;

        const headerRect = header.getBoundingClientRect();
        const dropdownTop = Math.max(0, headerRect.bottom);
        root.style.setProperty('--mega-dropdown-top', `${dropdownTop}px`);
        const openPanel = header.querySelector('[data-dropdown-panel].show, .dropdown-menu.show');
        if (openPanel) header.style.setProperty('--mega-dropdown-panel-height', `${openPanel.offsetHeight}px`);
    };

    const setStickyState = (active, { animate = false, prepare = false } = {}) => {
        stickyActive = active;

        if (!active) {
            stickyJustActivated = false;
            header.classList.remove('is-sticky', 'hidden', 'visible', 'no-anim');
            body.classList.remove('header-sticky-active');
            root.style.setProperty('--header-sticky-offset', '0px');
            syncHeaderVisibleOffset();
            return;
        }

        if (prepare) {
            body.classList.add('header-sticky-active');
            header.classList.add('no-anim');
            header.classList.add('is-sticky');
            header.classList.add('hidden');
            header.classList.remove('visible');
            root.style.setProperty('--header-sticky-offset', '0px');
            header.offsetHeight;
            header.classList.remove('no-anim');
            stickyJustActivated = false;
            syncHeaderVisibleOffset();
            return;
        }

        body.classList.add('header-sticky-active');
        header.classList.add('is-sticky');

        if (animate) {
            stickyJustActivated = true;
            header.classList.add('hidden');
            header.classList.remove('visible');
            root.style.setProperty('--header-sticky-offset', '0px');

            requestAnimationFrame(() => {
                header.classList.add('visible');
                header.classList.remove('hidden');
                root.style.setProperty(
                    '--header-sticky-offset',
                    'var(--header-height)'
                );
                syncHeaderVisibleOffset();
            });

            window.setTimeout(() => {
                stickyJustActivated = false;
            }, panelTransition);
        } else {
            stickyJustActivated = false;
            header.classList.add('visible');
            header.classList.remove('hidden');
            root.style.setProperty(
                '--header-sticky-offset',
                'var(--header-height)'
            );
            syncHeaderVisibleOffset();
        }
    };

    const closeOpenDropdowns = () => {
        window.clearTimeout(megaDropdownOpenTimer);
        window.clearTimeout(megaDropdownCloseTimer);

        window.clearTimeout(megaDropdownFinishTimer);
        const animate = isDesktop() && !body.classList.contains(megaDropdownResizingClass) &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const hasVisiblePanel = [...dropdownPanels].some(panel =>
            panel.classList.contains('show') || panel.classList.contains('is-leaving'));
        body.classList.remove(megaDropdownSwitchingClass);
        dropdownPanels.forEach((panel) => {
            const leaving = animate && (panel.classList.contains('show') || panel.classList.contains('is-leaving'));
            panel.classList.toggle('is-leaving', leaving);
            panel.classList.remove('show');
            panel.inert = true;
        });

        dropdownToggles.forEach((toggle) => {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.classList.remove('show');
            toggle.classList.remove('is-active');
            toggle.parentElement?.classList.remove('show');
            toggle.parentElement?.classList.remove('is-active');
        });

        subNav?.setAttribute('aria-hidden', 'true');
        subNav?.classList.remove('is-open');
        clearMegaDropdownIndicator();
        const finishClosing = () => {
            dropdownPanels.forEach(panel => panel.classList.remove('is-leaving'));
            body.classList.remove(megaDropdownOpenClass);
            clearMegaDropdownTop();
        };
        if (animate && hasVisiblePanel) {
            megaDropdownFinishTimer = window.setTimeout(finishClosing, panelTransition);
        } else {
            finishClosing();
        }
    };

    const closeTakeover = ({ returnFocus = false } = {}) => {
        if (!takeoverMenu || !takeoverToggle) return;

        document.body.classList.remove('takeovermenu-open');
        takeoverToggle.setAttribute('aria-expanded', 'false');
        takeoverOpeners.forEach(opener => opener.setAttribute('aria-expanded','false'));
        takeoverMenu.inert = true;
        takeoverBackground.forEach((wasInert, element) => { element.inert = wasInert; });
        takeoverBackground.clear();
        takeoverMenu.dispatchEvent(new CustomEvent('takeover:closed'));
        takeoverMenu.setAttribute('aria-hidden', 'true');
        takeoverToggle.textContent = toggleLabelOpen;
        syncTakeoverToggleVariant();

        if (returnFocus) {
            (takeoverOpener?.isConnected ? takeoverOpener : takeoverToggle).focus({ preventScroll: true });
        }
    };

    const openTakeover = ({ opener = takeoverToggle, keyboard = false } = {}) => {
        if (!takeoverMenu || !takeoverToggle) return;

        closeOpenDropdowns();
        takeoverOpener = opener;
        document.querySelectorAll('body > main, body > footer').forEach(element => {
            if (!takeoverBackground.has(element)) takeoverBackground.set(element, element.inert);
            element.inert = true;
        });
        takeoverMenu.inert = false;
        document.body.classList.add('takeovermenu-open');
        takeoverToggle.setAttribute('aria-expanded', 'true');
        takeoverOpeners.forEach(trigger => trigger.setAttribute('aria-expanded','true'));
        takeoverMenu.setAttribute('aria-hidden', 'false');
        takeoverToggle.textContent = toggleLabelClose;
        syncTakeoverToggleVariant();
        takeoverMenu.dispatchEvent(new CustomEvent('takeover:opened', { detail: { opener, keyboard } }));
    };

    const transitionExistingPanel = (panel) => {
        if (!panel || !panel.classList.contains('show')) return;

        panel.classList.add('is-leaving');
        panel.classList.remove('show');

        window.setTimeout(() => {
            panel.classList.remove('is-leaving');
        }, panelTransition);
    };

    const openDropdown = (toggle) => {
        const targetId = toggle.getAttribute('data-dropdown-trigger');
        const targetPanel = document.querySelector(
            `[data-dropdown-panel="${targetId}"]`
        );
        const expandedPanel = document.querySelector('[data-dropdown-panel].show, .dropdown-menu.show');
        const isSwitchingPanel =
            expandedPanel && targetPanel && expandedPanel !== targetPanel;

        if (!targetPanel || toggle.getAttribute('aria-expanded') === 'true') return;

        window.clearTimeout(megaDropdownFinishTimer);
        targetPanel.classList.remove('is-leaving');
        targetPanel.inert = false;

        if (isSwitchingPanel) {
            body.classList.add(megaDropdownSwitchingClass);
            // Keep the old panel open during the next panel's height measurement.
            expandedPanel.classList.remove('is-leaving');
        }

        dropdownToggles.forEach((button) => {
            const active = button === toggle;
            button.setAttribute('aria-expanded', active ? 'true' : 'false');
            button.classList.toggle('is-active', active);
            button.parentElement?.classList.toggle('is-active', active);
        });

        if (!isSwitchingPanel) {
            transitionExistingPanel(
                expandedPanel && expandedPanel !== targetPanel ? expandedPanel : null
            );
        }

        dropdownPanels.forEach((panel) => {
            if (panel !== targetPanel && panel !== expandedPanel) {
                panel.classList.remove('show');
                panel.classList.remove('is-leaving');
                panel.inert = true;
            }
        });

        syncHeaderVisibleOffset();
        syncMegaDropdownTop();
        header.style.setProperty('--mega-dropdown-panel-height', `${targetPanel.offsetHeight}px`);
        targetPanel.classList.add('show');
        if (isSwitchingPanel) {
            expandedPanel.classList.remove('show');
            expandedPanel.inert = true;
            // Commit the replacement with its opening transitions disabled.
            targetPanel.getBoundingClientRect();
        }
        subNav?.setAttribute('aria-hidden', 'false');
        subNav?.classList.add('is-open');
        if (isMegaDropdownVariant()) {
            body.classList.add(megaDropdownOpenClass);
        }
        syncMegaDropdownIndicator();
        requestAnimationFrame(syncMegaDropdownTop);
        if (isSwitchingPanel) {
            requestAnimationFrame(() => {
                body.classList.remove(megaDropdownSwitchingClass);
            });
        }
    };

    const scheduleOpenDropdown = (toggle, delay = dropdownOpenDelay) => {
        if (!isDesktop() || !usesHoverInteraction()) return;

        window.clearTimeout(megaDropdownOpenTimer);
        window.clearTimeout(megaDropdownCloseTimer);
        megaDropdownOpenTimer = window.setTimeout(() => {
            openDropdown(toggle);
        }, delay);
    };

    const scheduleCloseDropdown = (delay = 120) => {
        if (!usesHoverInteraction()) return;

        window.clearTimeout(megaDropdownOpenTimer);
        window.clearTimeout(megaDropdownCloseTimer);
        megaDropdownCloseTimer = window.setTimeout(() => {
            closeOpenDropdowns();
        }, delay);
    };

    dropdownToggles.forEach((toggle) => {

        toggle.addEventListener('click', (event) => {
            const currentExpanded = toggle.getAttribute('aria-expanded') === 'true';
            const isHoverParentLink =
                menuInteraction === 'hover' && toggle.matches('a[href]');

            // Desktop: hover opent het paneel en de link blijft direct navigeerbaar.
            // Touch: de eerste tik opent, een tweede tik volgt de hoofdlink.
            if (isHoverParentLink && (usesHoverInteraction() || currentExpanded)) {
                return;
            }

            event.preventDefault();

            if (currentExpanded) {
                closeOpenDropdowns();
                return;
            }

            openDropdown(toggle);
        });

        toggle.addEventListener('keydown', (event) => {
            if (!['Enter', ' ', 'ArrowDown'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;

            event.preventDefault();
            window.clearTimeout(megaDropdownOpenTimer);
            window.clearTimeout(megaDropdownCloseTimer);
            openDropdown(toggle);
            const panel = document.getElementById(toggle.getAttribute('aria-controls'));
            panel.querySelector('.dropdown-item').focus();
        });

        toggle.addEventListener('mouseenter', () => scheduleOpenDropdown(toggle));
        toggle.addEventListener('focus', () => scheduleOpenDropdown(toggle, 0));

    });

    // These custom panels share Bootstrap's CSS class, but not its toggle API.
    // Handle menu keys before Bootstrap's delegated document handler sees them.
    const handleMegaPanelKeydown = (panel, event) => {
        if (!isMegaDropdownVariant() || !isDesktop() || event.altKey || event.ctrlKey || event.metaKey || !['ArrowUp', 'ArrowDown', 'Escape'].includes(event.key)) return;
        if (event.key !== 'Escape' && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Escape') {
            document.getElementById(panel.getAttribute('aria-labelledby')).focus();
            closeOpenDropdowns();
            return;
        }
        const items = [...panel.querySelectorAll('.dropdown-item')].filter(item => !item.matches('.disabled, [aria-disabled="true"]') && item.getClientRects().length);
        if (!items.length) return;
        const index = items.indexOf(document.activeElement);
        const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : items.length - 1) : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next].focus();
    };

    dropdownPanels.forEach((panel) => {
        panel.addEventListener('keydown', event => handleMegaPanelKeydown(panel, event));
        panel.addEventListener('mouseenter', () => {
            if (!usesHoverInteraction()) return;

            window.clearTimeout(megaDropdownCloseTimer);
        });

    });

    // Give pointer travel across ordinary links time to reach another dropdown.
    header?.querySelectorAll('.main-nav .primary-navigation > .navbar-nav > .nav-item > :is(a, button):not([data-dropdown-trigger])').forEach((link) => {
        link.addEventListener('mouseenter', () => {
            if (isDesktop()) scheduleCloseDropdown(180);
        });
    });

    // The header and its overflow panels form one continuous hover region.
    // Gaps between labels must not collapse the panel.
    header?.addEventListener('mouseenter', () => {
        window.clearTimeout(megaDropdownCloseTimer);
    });
    header?.addEventListener('mouseleave', () => scheduleCloseDropdown());

    document.addEventListener('focusin', (event) => {
        if (!usesHoverInteraction()) return;
        if (!header?.contains(event.target)) closeOpenDropdowns();
    });

    document.addEventListener('click', (event) => {
        const isToggle = event.target.closest('[data-dropdown-trigger]');
        const isPanel = event.target.closest('[data-dropdown-panel]');
        const isTakeoverToggle = event.target.closest('[data-takeover-toggle], [data-takeover-open]');
        const isTakeoverMenu = event.target.closest('[data-takeover-menu]');

        if (!isToggle && !isPanel) {
            closeOpenDropdowns();
        }

        if (
            isTakeoverVariant() &&
            document.body.classList.contains('takeovermenu-open') &&
            !isTakeoverToggle &&
            !isTakeoverMenu
        ) {
            closeTakeover();
        }
    });

    function updateHeader() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const beyondScrolled = scrollTop > scrolledThreshold;
        const direction = scrollTop > lastScrollTop ? 'down' : 'up';
        const pastStickyReveal = scrollTop > stickyRevealOffset;
        const mobileViewport = !isDesktop();
        const mobileMenuOpen = mobileViewport && (body.classList.contains('mobilemenu-open') || body.classList.contains('mobilemenu-closing'));

        const mobileMenuButtonSticky =
            mobileViewport && (scrollMode === 'fixed' || (scrollMode === 'reveal' && scrollTop >= mobileMenuButtonRevealOffset));
        const mobileMenuButtonWasSticky = body.classList.contains(
            'mobile-menu-button-sticky'
        );

        body.classList.toggle('mobile-menu-button-sticky', mobileMenuButtonSticky);

        if (scrollMode === 'reveal' && mobileMenuButtonSticky && !mobileMenuButtonWasSticky) {
            body.classList.add('mobile-menu-button-entering');
            window.clearTimeout(mobileMenuButtonTimer);
            mobileMenuButtonTimer = window.setTimeout(() => {
                body.classList.remove('mobile-menu-button-entering');
            }, 300);
        } else if (!mobileMenuButtonSticky) {
            window.clearTimeout(mobileMenuButtonTimer);
            body.classList.remove('mobile-menu-button-entering');
        }

        if (isDesktop() && document.querySelector('[data-dropdown-panel].show, .dropdown-menu.show')) {
            closeOpenDropdowns();
        }

        if (beyondScrolled) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        syncTakeoverToggleVariant();

        if (mobileMenuOpen || body.classList.contains('takeovermenu-open')) {
            header.classList.remove('hidden');
            header.classList.add('visible');
            root.style.setProperty('--header-sticky-offset', 'var(--header-height)');
            lastScrollTop = scrollTop;
            syncHeaderVisibleOffset();
            ticking = false;
            return;
        }

        if (scrollMode === 'static' || scrollMode === 'fixed') {
            setStickyState(scrollMode === 'fixed');
            lastScrollTop = scrollTop;
            syncHeaderVisibleOffset();
            ticking = false;
            return;
        }

        if (scrollTop <= 0) {
            setStickyState(false);
            lastScrollTop = 0;
            syncHeaderVisibleOffset();
            ticking = false;
            return;
        }

        if (mobileViewport && header.dataset?.mobileReveal !== 'header') {
            setStickyState(false);
            lastScrollTop = scrollTop;
            syncHeaderVisibleOffset();
            ticking = false;
            return;
        }

        if (!pastStickyReveal) {
            if (direction === 'down') {
                setStickyState(false);
            }
            lastScrollTop = scrollTop;
            syncHeaderVisibleOffset();
            ticking = false;
            return;
        }

        if (direction === 'down') {
            if (!stickyActive && pastStickyReveal) {
                setStickyState(true, { prepare: true });
            } else if (
                stickyActive &&
                !stickyJustActivated &&
                scrollTop > lastScrollTop + scrollThreshold
            ) {
                header.classList.remove('visible');
                header.classList.add('hidden');
                root.style.setProperty('--header-sticky-offset', '0px');
            }
        } else {
            if (stickyActive) {
                if (!stickyJustActivated && header.classList.contains('hidden')) {
                    setStickyState(true, { animate: true });
                } else {
                    header.classList.remove('hidden');
                    header.classList.add('visible');
                    root.style.setProperty(
                        '--header-sticky-offset',
                        'var(--header-height)'
                    );
                }
            }
        }

        lastScrollTop = scrollTop;
        syncHeaderVisibleOffset();
        if (body.classList.contains(megaDropdownOpenClass)) {
            syncMegaDropdownTop();
        }
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    });

    window.addEventListener('resize', () => {
        body.classList.add(megaDropdownResizingClass);
        window.clearTimeout(megaDropdownResizeTimer);
        megaDropdownResizeTimer = window.setTimeout(() => {
            body.classList.remove(megaDropdownResizingClass);
        }, 160);

        menuBreakpointWidth = getBreakpointWidth();
        updateHeaderOffset();
        syncHeaderVisibleOffset();

        closeOpenDropdowns();
        syncTakeoverToggleVariant();
    });

    const takeoverHover = matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
    let takeoverHoverTimer;
    const cancelTakeoverHover = () => clearTimeout(takeoverHoverTimer);
    takeoverOpeners.forEach(opener => {
        opener.setAttribute('role','button');
        const scheduleTakeover = event => {
            cancelTakeoverHover();
            if (!takeoverHover.matches || event.pointerType !== 'mouse' || !isTakeoverVariant() || opener.getAttribute('aria-expanded') === 'true') return;
            takeoverHoverTimer = setTimeout(() => openTakeover({ opener }), 250);
        };
        opener.addEventListener('pointerenter', scheduleTakeover);
        opener.addEventListener('pointermove', scheduleTakeover);
        opener.addEventListener('pointerleave', cancelTakeoverHover);
        opener.addEventListener('click', event => {
            cancelTakeoverHover();
            if (!isTakeoverVariant()) return;
            event.preventDefault();
            openTakeover({ opener, keyboard: event.detail === 0 });
        });
        opener.addEventListener('keydown', event => {
            if (event.key !== ' ') return;
            event.preventDefault();
            opener.click();
        });
    });
    takeoverHover.addEventListener('change', cancelTakeoverHover);

    takeoverToggle?.addEventListener('click', event => {
        cancelTakeoverHover();
        if (!isTakeoverVariant()) return;

        if (document.body.classList.contains('takeovermenu-open')) {
            closeTakeover({ returnFocus: true });
            return;
        }

        openTakeover({ keyboard: event.detail === 0 });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') cancelTakeoverHover();
        if (
            event.key === 'Tab' &&
            isTakeoverVariant() &&
            document.body.classList.contains('takeovermenu-open')
        ) {
            const focusableElements = getTakeoverFocusableElements();
            if (!focusableElements.length) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            const activeElement = document.activeElement;

            if (!focusableElements.includes(activeElement)) {
                event.preventDefault();
                (event.shiftKey ? lastElement : firstElement).focus();
                return;
            }

            if (!event.shiftKey && activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
                return;
            }

            if (event.shiftKey && activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
                return;
            }
        }

        if (event.key !== 'Escape') return;

        const activePanel = event.target.closest('[data-dropdown-panel]');
        if (activePanel) {
            document.getElementById(activePanel.getAttribute('aria-labelledby')).focus();
        }
        closeOpenDropdowns();
        if (document.body.classList.contains('takeovermenu-open')) {
            closeTakeover({ returnFocus: true });
        }
    });

    if (header) {
        new ResizeObserver(() => { updateHeaderOffset(); syncHeaderVisibleOffset(); }).observe(header);
    }
    header?.addEventListener('focusin', () => {
        if (scrollMode === 'reveal' && stickyActive) setStickyState(true);
    });
    header?.classList.add('visible');
    updateHeaderOffset();
    syncHeaderVisibleOffset();
    syncTakeoverToggleVariant();
    updateHeader();
}
