const lineRevealDuration = 660;
const lineRevealDelay = index => Math.min(index * 95, 380);

function revealTextLines(source, animate, delay, lineHeight, count) {
    const element = source.parentElement;
    source.classList.add('is-revealing');
    // Keep the real text in flow and reveal a copy at precisely the same position.
    const masks = [];
    const reveal = [];
    for (let index = 0; index < count; index++) {
        const mask = document.createElement('span');
        const line = document.createElement('span');
        const paint = document.createElement('span');
        const offset = index * lineHeight;
        mask.className = 'koch-hero-reveal-line';
        mask.setAttribute('aria-hidden', 'true');
        mask.style.insetBlockStart = `${offset}px`;
        mask.style.blockSize = `${lineHeight}px`;
        paint.style.insetBlockStart = `${-offset}px`;
        paint.textContent = source.textContent;
        line.append(paint);
        mask.append(line);
        element.append(mask);
        masks.push(mask);
        reveal.push(animate(line, [
            { transform: `translateY(${lineHeight}px)` },
            { transform: 'translateY(0)' },
        ], { duration: lineRevealDuration, delay: delay + lineRevealDelay(index), fill: 'backwards' })?.finished);
    }
    return Promise.allSettled(reveal).then(() => {
        masks.forEach(mask => mask.remove());
        if (!element.querySelector('.koch-hero-reveal-line')) source.classList.remove('is-revealing');
    });
}

function revealPanel(panel, animate, edge, delay, duration) {
    return animate(panel, [{ clipPath: edge }, { clipPath: 'inset(0)' }], {
        duration, delay, fill: 'backwards',
    });
}

async function revealHomeHero(hero, animate) {
    const text = [...hero.querySelectorAll('.koch-hero-text')]
        .filter(source => source.getClientRects().length && source.textContent.trim());
    text.forEach(source => source.classList.add('is-revealing'));

    let fontsReady = true;
    if (document.fonts?.status === 'loading') {
        // Give the webfonts a short head start. Slow fonts should never hold the hero up.
        let timeout;
        fontsReady = await Promise.race([
            document.fonts.ready.then(() => true),
            new Promise(resolve => { timeout = setTimeout(() => resolve(false), 260); }),
        ]);
        clearTimeout(timeout);
    }

    const animations = [];
    let delay = 60;
    for (const source of text) {
        const element = source.parentElement;
        const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
        const count = Math.round(element.getBoundingClientRect().height / lineHeight);
        if (!fontsReady || !Number.isFinite(count) || count < 1) {
            source.classList.remove('is-revealing');
            continue;
        }

        animations.push(revealTextLines(source, animate, delay, lineHeight, count));
        delay += count * 95;
        delay += 25;
    }

    const photo = hero.querySelector('.koch-hero-image-reveal');
    if (photo?.querySelector('img')) {
        animations.push(revealPanel(photo, animate, 'inset(0 0 0 100%)', 150, 1050)?.finished);
        animations.push(animate(photo.firstElementChild, [
            { transform: 'scale(1.09)' },
            { transform: 'scale(1)' },
        ], { delay: 300, duration: 2200, easing: 'cubic-bezier(.32,.1,.28,1)', fill: 'backwards' })?.finished);
    }
    const actions = hero.querySelector('.koch-hero-actions');
    const actionDelay = Math.min(delay, 480);
    animations.push(revealPanel(actions.querySelector('.koch-hero-action-background'), animate, 'inset(100% 0 0)', actionDelay, 820)?.finished);
    actions.querySelectorAll('a').forEach(link => {
        animations.push(animate(link, [{ opacity: 0 }, { opacity: 1 }], {
            duration: 470, delay: actionDelay + 170, fill: 'backwards',
        })?.finished);
    });
    return Promise.allSettled(animations);
}

function wipeMenuTile(tile) {
    const { left, width } = tile.getBoundingClientRect();
    const offsets = [...tile.children].map(part => [part, part.getBoundingClientRect().left - left]);
    tile.setAttribute('data-koch-wiping', '');
    offsets.forEach(([part, offset]) => {
        part.setAttribute('data-koch-wipe-ink', '');
        part.style.setProperty('--koch-wipe-offset', `${offset}px`);
    });
    const animation = tile.animate([
        { '--koch-wipe-edge': '0px' }, { '--koch-wipe-edge': `${width}px` },
    ], { duration: 600, easing: 'cubic-bezier(.35,.05,.22,1)', fill: 'both' });
    let painted = true;
    const reset = () => {
        if (!painted) return;
        painted = false;
        tile.removeAttribute('data-koch-wiping');
        offsets.forEach(([part]) => {
            part.removeAttribute('data-koch-wipe-ink');
            part.style.removeProperty('--koch-wipe-offset');
        });
        animation.cancel();
    };
    animation.addEventListener('finish', reset, { once: true });
    return reset;
}

function drawDecorativeLines(preference) {
    if (preference.matches || !('IntersectionObserver' in window)) return;

    const pixelsPerSecond = 950;
    let startScroll = window.scrollY;
    let furthestScroll = startScroll;
    const startEdge = () => startScroll - window.scrollY;
    const setDuration = (target, property, distance) => {
        if (distance > 0) target.style.setProperty(property, `${distance / pixelsPerSecond}s`);
    };
    const pseudoTop = (target, bounds, style) => bounds.top + target.clientTop + (parseFloat(style.top) || 0);
    const prepareRail = (target, bounds, style) => {
        const height = parseFloat(style.height);
        const passed = Math.max(0, startEdge() - pseudoTop(target, bounds, style));
        if (bounds.height && passed >= height) return false;
        setDuration(target, '--koch-rail-duration', height);
        target.style.setProperty('--koch-rail-delay', `${-passed / pixelsPerSecond}s`);
        return true;
    };
    const prepareLine = (target, bounds) => {
        const edge = startEdge();
        const curve = target.querySelector(':scope > .koch-quote-curve path');
        if (curve) {
            const matrix = curve.getScreenCTM();
            if (!bounds.height || !matrix) return true;
            const length = curve.getTotalLength();
            const yAt = distance => {
                const point = curve.getPointAtLength(distance);
                return matrix.b * point.x + matrix.d * point.y + matrix.f;
            };
            if (edge >= yAt(length)) return false;
            // The rotated path runs from the top of the strip to the bottom.
            let passed = 0;
            if (edge > yAt(0)) {
                let end = length;
                while (end - passed > .25) {
                    const middle = (passed + end) / 2;
                    if (yAt(middle) < edge) passed = middle;
                    else end = middle;
                }
            }
            const scale = Math.hypot(matrix.a, matrix.b);
            setDuration(target, '--koch-curve-duration', length * scale);
            target.style.setProperty('--koch-curve-delay', `${-passed * scale / pixelsPerSecond}s`);
            return true;
        }

        let pending = false;
        for (const side of ['before', 'after']) {
            const style = getComputedStyle(target, `::${side}`);
            if (style.content !== '""' || !style.getPropertyValue('--koch-line-animation')) continue;
            const height = parseFloat(style.height);
            const passed = edge - pseudoTop(target, bounds, style);
            const percent = bounds.height && height > 0 ? Math.min(100, Math.max(0, passed / height * 100)) : 0;
            target.style.setProperty(`--koch-line-${side}-above`, `${percent}%`);
            setDuration(target, `--koch-line-${side}-duration`, parseFloat(style.width));
            pending ||= percent < 100;
        }
        return pending;
    };
    const visibleRails = new Set();
    const unpassedLines = new Set();
    let railPlaying = false;
    let scrollFrame = 0;
    const hasPassed = (bounds, edge) => bounds.height > 0 && bounds.bottom <= edge;
    const finishDrawing = target => {
        unpassedLines.delete(target);
        visibleRails.delete(target);
        observer.unobserve(target);
        delete target.dataset.kochRailDraw;
        delete target.dataset.kochLineDraw;
    };
    const finishPassedLines = () => {
        scrollFrame = 0;
        const edge = furthestScroll - window.scrollY;
        const passed = [...unpassedLines].filter(target => hasPassed(target.getBoundingClientRect(), edge));
        passed.forEach(finishDrawing);
    };
    const rememberScroll = () => {
        if (window.scrollY <= furthestScroll) return;
        furthestScroll = window.scrollY;
        if (!scrollFrame) scrollFrame = requestAnimationFrame(finishPassedLines);
    };
    const unobserveWhenStarted = target => {
        if (target.dataset.kochLineDraw !== 'waiting' && target.dataset.kochRailDraw !== 'waiting') {
            observer.unobserve(target);
        }
    };
    const playNextRail = () => {
        if (railPlaying || preference.matches) return;
        for (const target of visibleRails) {
            visibleRails.delete(target);
            if (!prepareRail(target, target.getBoundingClientRect(), getComputedStyle(target, '::after'))) {
                delete target.dataset.kochRailDraw;
                unobserveWhenStarted(target);
                continue;
            }
            target.dataset.kochRailDraw = 'playing';
            unobserveWhenStarted(target);
            railPlaying = true;
            const animation = target.getAnimations({ subtree: true }).find(effect =>
                effect.animationName === 'koch-draw-rail' && effect.effect.target === target);
            Promise.resolve(animation?.finished).catch(() => {}).then(() => {
                delete target.dataset.kochRailDraw;
                railPlaying = false;
                playNextRail();
            });
            break;
        }
    };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!unpassedLines.has(target)) return;
            // A fast jump can skip a stroke without ever producing an intersection.
            if (isIntersecting && furthestScroll > window.scrollY
                && hasPassed(target.getBoundingClientRect(), furthestScroll - window.scrollY)) {
                finishDrawing(target);
                return;
            }
            if (target.dataset.kochRailDraw === 'waiting') {
                if (isIntersecting) visibleRails.add(target);
                else visibleRails.delete(target);
            }
            if (isIntersecting && target.dataset.kochLineDraw === 'waiting') {
                if (prepareLine(target, target.getBoundingClientRect())) target.dataset.kochLineDraw = 'playing';
                else delete target.dataset.kochLineDraw;
                unobserveWhenStarted(target);
            }
        });
        playNextRail();
    });
    const targets = document.querySelectorAll('.koch :is(.section, .koch-home-hero, .koch-page-hero, .koch-area-nav, .koch-area-feature, .koch-search-hero, .koch-error, .koch-portrait, .koch-quote-shape)');
    targets.forEach(target => {
        const bounds = target.getBoundingClientRect();
        if (bounds.height && bounds.bottom <= 0) return;
        const rail = getComputedStyle(target, '::after');
        const hasRail = rail.content === '""' && rail.getPropertyValue('--koch-line-rail')
            && rail.borderLeftColor !== 'rgba(0, 0, 0, 0)' && prepareRail(target, bounds, rail);
        if (prepareLine(target, bounds)) target.dataset.kochLineDraw = 'waiting';
        if (hasRail) target.dataset.kochRailDraw = 'waiting';
        if (!target.hasAttribute('data-koch-line-draw') && !hasRail) return;
        unpassedLines.add(target);
        observer.observe(target);
    });

    window.addEventListener('scroll', rememberScroll, { passive: true });
    const resumeDrawing = event => {
        if (!event.persisted) return;
        requestAnimationFrame(() => {
            startScroll = window.scrollY;
            furthestScroll = Math.max(furthestScroll, startScroll);
            for (const target of unpassedLines) {
                const bounds = target.getBoundingClientRect();
                if (hasPassed(bounds, furthestScroll - startScroll)) {
                    finishDrawing(target);
                    continue;
                }
                if (target.dataset.kochRailDraw === 'waiting' && !prepareRail(target, bounds, getComputedStyle(target, '::after'))) {
                    visibleRails.delete(target);
                    delete target.dataset.kochRailDraw;
                }
                if (target.dataset.kochLineDraw === 'waiting' && !prepareLine(target, bounds)) {
                    delete target.dataset.kochLineDraw;
                }
                unobserveWhenStarted(target);
            }
        });
    };
    window.addEventListener('pageshow', resumeDrawing);
    preference.addEventListener('change', () => {
        window.removeEventListener('pageshow', resumeDrawing);
        window.removeEventListener('scroll', rememberScroll);
        cancelAnimationFrame(scrollFrame);
        observer.disconnect();
        unpassedLines.forEach(finishDrawing);
    }, { once: true });
}

function revealFooter(preference) {
    const footer = document.querySelector('body > .koch-footer');
    const cover = footer?.previousElementSibling;
    if (!cover) return;

    let frame = 0;
    let lastProgress;
    const update = () => {
        frame = 0;
        const viewportHeight = window.innerHeight;
        const half = Math.min(footer.offsetHeight, viewportHeight) / 2;
        const revealed = Math.max(0, viewportHeight - cover.getBoundingClientRect().bottom);
        const progress = !preference.matches && half ? Math.min(1, revealed / half) : 1;
        if (progress === lastProgress) return;
        lastProgress = progress;
        footer.style.setProperty('--koch-footer-darken', progress < 1 ? `brightness(${(.7 + .3 * progress).toFixed(3)})` : '');
        footer.style.setProperty('--koch-footer-blur', progress < 1 ? `blur(${(4 * (1 - progress)).toFixed(2)}px)` : '');
    };
    const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    preference.addEventListener('change', schedule);
    if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(schedule);
        observer.observe(footer);
        observer.observe(document.body);
    }
}

// Optional enhancements leave the underlying content available without motion.
export function kochMotion() {
    if (!document.body.classList.contains('koch') || !Element.prototype.animate) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    revealFooter(preference);
    const drawAfterRestore = () => requestAnimationFrame(() => drawDecorativeLines(preference));
    const navigation = performance.getEntriesByType('navigation')[0];
    if (document.readyState !== 'complete' && (location.hash || ['reload', 'back_forward'].includes(navigation?.type))) {
        window.addEventListener('pageshow', drawAfterRestore, { once: true });
    } else {
        drawDecorativeLines(preference);
    }
    const running = new Map();
    const seen = new WeakSet();
    const easing = 'cubic-bezier(.22,1,.36,1)';
    const menu = document.querySelector('[data-koch-menu]');
    const hasColumns = matchMedia('(min-width:768px)');
    const animate = (element, frames, options = {}) => {
        if (!element || preference.matches || document.hidden || !element.getClientRects().length) return;
        running.get(element)?.cancel();
        const animation = element.animate(frames, { duration: 480, easing, ...options });
        running.set(element, animation);
        const clear = () => { if (running.get(element) === animation) running.delete(element); };
        animation.addEventListener('finish', clear, { once: true });
        animation.addEventListener('cancel', clear, { once: true });
        return animation;
    };
    const enter = (elements, distance = 12) => [...elements].forEach((element, index) => {
        animate(element, [
            { opacity: .65, transform: `translateY(${distance}px)` },
            { opacity: 1, transform: 'translateY(0)' },
        ], { delay: Math.min(index * 45, 180), fill: 'backwards' });
    });
    const rise = (element, delay, distance = 30, fixedRow = false) => {
        const position = fixedRow ? '--koch-menu-row-rise' : 'transform';
        return animate(element, [
            { opacity: .08, [position]: fixedRow ? `${distance}px` : `translateY(${distance}px)` },
            { opacity: 1, [position]: fixedRow ? '0px' : 'translateY(0)' },
        ], { duration: 760, delay, fill: 'backwards' });
    };
    const cancelWithin = root => {
        running.forEach((animation, element) => {
            if (root.contains(element)) { animation.cancel(); running.delete(element); }
        });
    };
    preference.addEventListener('change', () => {
        if (preference.matches) running.forEach(animation => animation.cancel());
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) running.forEach(animation => animation.cancel());
    });
    // Keep keyboard focus visible without interrupting the mobile fade on touch.
    document.addEventListener('focusin', event => {
        if (menu?.contains(event.target) && !hasColumns.matches && !event.target.closest(':focus-visible')) return;
        running.forEach((animation, element) => {
            if (element.contains(event.target) || event.target.contains(element)) animation.cancel();
        });
    });
    const hero = document.querySelector('.koch-home-hero');
    if (hero && !preference.matches && !document.hidden) {
        const width = hero.clientWidth;
        const finishOnWidthChange = () => {
            if (hero.clientWidth !== width) cancelWithin(hero);
        };
        window.addEventListener('resize', finishOnWidthChange);
        revealHomeHero(hero, animate).finally(() => window.removeEventListener('resize', finishOnWidthChange));
    }
    if (menu) {
        const tablet = matchMedia('(min-width:768px) and (max-width:991.98px)');
        const areaTiles = [...menu.querySelectorAll('[data-koch-area]')];
        const areasBack = menu.querySelector('[data-koch-menu-back]');
        const canAnimateLengths = Boolean(CSS.registerProperty);
        let resetWipe;
        const stopWipe = () => {
            resetWipe?.();
            resetWipe = undefined;
        };
        const wipeArea = slug => {
            if (!hasColumns.matches || preference.matches || document.hidden || !canAnimateLengths) return;
            const tile = areaTiles.find(choice => choice.dataset.kochArea === slug);
            if (tile) resetWipe = wipeMenuTile(tile);
        };
        preference.addEventListener('change', stopWipe);
        window.addEventListener('resize', stopWipe);
        document.addEventListener('visibilitychange', stopWipe);
        const isOpen = () => menu.getAttribute('aria-hidden') === 'false';
        const fade = (element, delay) => {
            if (!element || element.closest(':focus-visible') || element.querySelector(':focus-visible')) return;
            animate(element, [{ opacity: .28 }, { opacity: 1 }], { duration: 260, delay, fill: 'backwards' });
        };
        const primaryLinks = '.koch-menu-primary a';
        const mobileRows = {
            primary: primaryLinks,
            areas: '[data-koch-area]',
            about: '[data-koch-about-panel] a, [data-koch-about-back]',
            subjects: '[data-koch-panel]:not([hidden]) :is(a, [data-koch-subject-back])',
        };
        const riseMenuRow = (row, delay) => {
            if (row.matches(':focus-visible')) return;
            if (!canAnimateLengths) {
                animate(row, [{ opacity: .08 }, { opacity: 1 }], { duration: 760, delay, fill: 'backwards' });
                return;
            }
            const animation = rise(row, delay, 36, true);
            if (!animation) return;
            const divider = row.style.getPropertyValue('--koch-menu-row-divider') || getComputedStyle(row).borderBottomColor;
            row.style.setProperty('--koch-menu-row-divider', divider);
            row.setAttribute('data-koch-row-rising', '');
            const reset = () => {
                if (running.has(row)) return;
                row.removeAttribute('data-koch-row-rising');
                row.style.removeProperty('--koch-menu-row-divider');
            };
            animation.addEventListener('finish', reset, { once: true });
            animation.addEventListener('cancel', reset, { once: true });
        };
        const rowDelay = index => 200 + index * 95;
        let mobileRevealQueued = false;
        const revealMobileMenu = () => {
            if (mobileRevealQueued) return;
            mobileRevealQueued = true;
            // Opening can also switch the active view. Read the settled view and focus once.
            queueMicrotask(() => {
                mobileRevealQueued = false;
                if (!isOpen() || hasColumns.matches) return;
                cancelWithin(menu);
                const view = menu.dataset.mobileView;
                const rows = [...menu.querySelectorAll(mobileRows[view] || primaryLinks)];
                // The back button for the area list is placed last with CSS order.
                if (view === 'areas') rows.push(areasBack);
                const visibleRows = rows.filter(row => row?.getClientRects().length);
                visibleRows.forEach((row, index) => riseMenuRow(row, rowDelay(index)));
                menu.querySelectorAll('.koch-menu-actions a').forEach((link, index) => {
                    if (!link.matches(':focus-visible')) rise(link, rowDelay(visibleRows.length + index), 36);
                });
            });
        };
        const riseMenuLinks = () => {
            const panel = menu.querySelector('[data-koch-panel]:not([hidden]), [data-koch-about-panel]:not([hidden])');
            if (!panel) return;
            panel.querySelectorAll('a').forEach((row, index) => riseMenuRow(row, rowDelay(index)));
        };
        const revealAreas = () => {
            areaTiles.forEach((tile, index) => {
                if (tile.matches(':focus-visible')) return;
                for (const part of tile.children) {
                    animate(part, [
                        { opacity: .34, transform: 'translateY(10px)' },
                        { opacity: 1, transform: 'translateY(0)' },
                    ], { duration: 520, delay: 20 + index * 45, fill: 'backwards' });
                }
            });
            fade(areasBack, 35 + areaTiles.length * 55);
        };
        menu.addEventListener('koch:mobile-menu-changed', revealMobileMenu);
        menu.addEventListener('koch:section-changed', () => {
            if (!hasColumns.matches) return;
            const areas = menu.querySelector('.koch-menu-areas');
            const about = menu.querySelector('[data-koch-about-panel]');
            cancelWithin(areas);
            if (about) cancelWithin(about);
            if (!isOpen()) return;
            if (!areas.hidden) revealAreas();
            if (about && !about.hidden) riseMenuLinks();
        });
        menu.addEventListener('takeover:opened', () => {
            if (!hasColumns.matches) {
                revealMobileMenu();
                return;
            }
            cancelWithin(menu);
            menu.querySelectorAll(primaryLinks).forEach((row, index) => fade(row, Math.min(index * 45, 180)));
            revealAreas();
            riseMenuLinks();
        });
        menu.addEventListener('koch:area-changed', event => {
            if (!hasColumns.matches) return;
            stopWipe();
            menu.querySelectorAll('[data-koch-panel]').forEach(cancelWithin);
            if (!isOpen()) return;
            if (tablet.matches && event.detail.slug && !event.detail.previousSlug) revealAreas();
            const panel = menu.querySelector('[data-koch-panel]:not([hidden])');
            if (panel) {
                wipeArea(event.detail.slug);
                riseMenuLinks();
            }
            else animate(menu.querySelector('[data-koch-menu-preview]'), [{ opacity: .6 }, { opacity: 1 }]);
        });
        menu.addEventListener('takeover:closed', () => {
            stopWipe();
            cancelWithin(menu);
        });
    }
    document.querySelectorAll('[data-area-tabs]').forEach(group => {
        group.addEventListener('koch:mobile-area-changed', () => {
            const mobile = group.querySelector('[data-area-mobile]');
            cancelWithin(mobile);
            const panel = mobile.querySelector('[data-area-mobile-panel]:not([hidden])');
            enter(panel ? panel.querySelectorAll('li, [data-area-mobile-back]') : mobile.querySelectorAll('[data-area-mobile-open]'), 18);
        });
        let previousColor;
        group.addEventListener('show.bs.tab', () => {
            const previous = group.querySelector('.tab-pane.active .koch-area-feature-copy');
            previousColor = previous ? getComputedStyle(previous).backgroundColor : null;
            cancelWithin(group);
            // A tab switch owns its choreography; pending strip fades must not animate its parents.
            group.querySelectorAll('[data-koch-section-fade]').forEach(element => sectionObserver?.unobserve(element));
        });
        group.addEventListener('shown.bs.tab', () => {
            const panel = group.querySelector('.tab-pane.active');
            if (!panel) return;
            const copy = panel.querySelector('.koch-area-feature-copy');
            const color = getComputedStyle(copy).backgroundColor;
            if (previousColor) animate(copy, [{ backgroundColor: previousColor }, { backgroundColor: color }], { duration: 620 });
            animate(panel.querySelector('.koch-area-feature-image img'), [
                { opacity: .35, transform: 'scale(1.045)' },
                { opacity: 1, transform: 'scale(1)' },
            ], { duration: 1100 });
            // Build the introduction piece by piece, followed by the individual subject links.
            panel.querySelectorAll('.koch-area-feature-copy > div > *').forEach((element, index) => {
                rise(element, index * 90);
            });
            panel.querySelectorAll('.koch-area-feature-copy li').forEach((element, index) => {
                rise(element, 200 + index * 95, 36);
            });
        });
    });
    const enterLineSequence = (group, selector) => {
        cancelWithin(group);
        const source = group.querySelector(selector);
        if (!source || preference.matches || document.hidden || !source.getClientRects().length) return;
        const heading = source.parentElement;
        const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
        const count = Math.round(heading.getBoundingClientRect().height / lineHeight);
        if (!Number.isFinite(count) || count < 1) return;
        const width = heading.clientWidth;
        const stopOnResize = () => { if (heading.clientWidth !== width) cancelWithin(group); };
        window.addEventListener('resize', stopOnResize);
        revealTextLines(source, animate, 0, lineHeight, count).finally(() => window.removeEventListener('resize', stopOnResize));
        const followDelay = lineRevealDuration + lineRevealDelay(count - 1) + 60;
        if (group.matches('.koch-quote-text')) {
            group.querySelectorAll('figcaption > span').forEach((credit, index) => {
                animate(credit, [
                    { opacity: 0, transform: 'translateY(12px)' },
                    { opacity: 1, transform: 'translateY(0)' },
                ], { duration: 470, delay: followDelay + index * 90, fill: 'backwards' });
            });
        }
        const link = group.querySelector(':scope > .koch-text-link');
        if (link && !link.matches(':focus')) {
            animate(link, [{ opacity: 0 }, { opacity: 1 }], {
                duration: 470, delay: followDelay, fill: 'backwards',
            });
        }
    };
    // Keep the surfaces and line work of composed strips outside their animated content.
    const cardSelector = '[data-tease], .card, .koch-history-card';
    const sectionSelector = [
        '.section:not(.section-koch_uitgelicht, .section-koch_banner, .section-koch_formulier, .section-koch_cta, .section-koch_tekst_foto, .section-koch_portret, .section-koch_locaties, .section-koch_geschiedenis) > .container > :not(.koch-quote-shape, .koch-quote-row, .koch-review, .koch-faq)',
        '.koch-quote-row .koch-circle-copy',
        '.koch-banner-copy > *, .koch-form-content, .koch-text-photo-copy > *',
        '.koch-cta-copy:not(:has(> [data-koch-cta-reveal])) > *',
        '.section-koch_portret > .container > .row > :not(.koch-portrait)',
        '.section-koch_locaties .section-intro',
        '.koch-history > .section-intro',
        '.section-accordion .koch-faq:not(:has(> .koch-faq-filters))',
        '.section-accordion .koch-faq:has(> .koch-faq-filters) .koch-faq-item',
        '.tab-pane.active .koch-area-feature-copy > *',
    ].join(', ');
    const animateStrip = content => {
        // Keep control hit areas and stretched-link containing blocks in place.
        const fixedControls = 'form, [data-load-more], [data-filter-pagination], .stretched-link, .koch-faq-item';
        const fixed = content.matches(fixedControls) || content.querySelector(fixedControls);
        return animate(content, [
            { opacity: .06, ...(fixed ? {} : { transform: 'translateY(44px)' }) },
            { opacity: 1, ...(fixed ? {} : { transform: 'none' }) },
        ], { duration: 1050, easing: 'cubic-bezier(.42,0,.24,1)' });
    };
    const sectionObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            sectionObserver.unobserve(target);
            const animation = running.get(target);
            if (animation?.playState === 'paused') animation.play();
        });
    }) : null;
    const observeStrip = (content, newCard = false) => {
        if (seen.has(content)) return;
        seen.add(content);
        content.setAttribute('data-koch-section-fade', '');
        if (!sectionObserver) return;
        if (content.getBoundingClientRect().top < window.innerHeight) {
            if (newCard) animateStrip(content);
            return;
        }
        // Set the first frame offscreen so content never flashes at full opacity before the reveal.
        const animation = animateStrip(content);
        if (!animation) return;
        animation.pause();
        animation.currentTime = 0;
        sectionObserver.observe(content);
    };
    if (sectionObserver && !preference.matches) {
        const portraitRevealThreshold = .3;
        document.querySelectorAll('.koch-portrait-frame').forEach(frame => {
            const mask = frame.querySelector('.koch-portrait-mask');
            const photo = mask?.querySelector('img');
            if (!photo) return;

            const slide = (element, from, to) => {
                const animation = element.animate(
                    [{ transform: from }, { transform: to }],
                    { duration: 1050, easing: 'cubic-bezier(.42,0,.24,1)' },
                );
                animation.pause();
                animation.currentTime = 0;
                return animation;
            };
            const wipe = slide(mask, 'translateX(100%)', 'translateX(0)');
            // Counter the mask's translation so the photo zooms out around its own center.
            const counterSlide = slide(photo, 'translateX(-100%) scale(1.1)', 'translateX(0) scale(1)');

            let visible = false;
            let ready = false;
            const play = () => {
                if (!visible || !ready || document.hidden || wipe.playState !== 'paused') return;
                observer.disconnect();
                wipe.play();
                counterSlide.play();
            };
            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.intersectionRatio >= portraitRevealThreshold;
                // Observe the stationary frame so the hidden image can start loading when needed.
                if (entry.isIntersecting && (!photo.complete || !photo.currentSrc)) photo.loading = 'eager';
                play();
            }, { threshold: [0, portraitRevealThreshold] });
            observer.observe(frame);
            const showPhoto = () => {
                photo.decode().then(() => {
                    ready = true;
                    play();
                }, showImmediately);
            };
            const showImmediately = () => {
                wipe.cancel();
                counterSlide.cancel();
            };
            const onVisibilityChange = () => {
                if (!document.hidden) play();
                else if (wipe.playState === 'running') showImmediately();
            };
            const onMotionChange = () => {
                if (preference.matches) showImmediately();
            };
            const cleanup = () => {
                observer.disconnect();
                photo.removeEventListener('load', showPhoto);
                photo.removeEventListener('error', showImmediately);
                document.removeEventListener('visibilitychange', onVisibilityChange);
                preference.removeEventListener('change', onMotionChange);
            };
            wipe.addEventListener('finish', cleanup, { once: true });
            wipe.addEventListener('cancel', cleanup, { once: true });
            document.addEventListener('visibilitychange', onVisibilityChange);
            preference.addEventListener('change', onMotionChange);
            // WebKit can report a lazy image complete before selecting its source.
            if (photo.complete && photo.currentSrc) {
                if (photo.naturalWidth) showPhoto();
                else showImmediately();
            } else {
                photo.addEventListener('load', showPhoto, { once: true });
                photo.addEventListener('error', showImmediately, { once: true });
            }
        });
    }
    const quoteSource = '[data-review-reveal-text] > span';
    const reviewSource = `.active ${quoteSource}`;
    const ctaSource = '[data-koch-cta-reveal] > span';
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            observer.unobserve(target);
            const source = target.matches('.koch-review-quotes') ? reviewSource : quoteSource;
            enterLineSequence(target, target.matches('.koch-cta-copy') ? ctaSource : source);
        });
    }, { threshold: 0, rootMargin: '0px 0px -64px 0px' }) : null;
    const observe = element => {
        if (seen.has(element)) return;
        seen.add(element);
        observer?.observe(element);
    };
    document.querySelectorAll(sectionSelector).forEach(element => {
        if (!element.matches(cardSelector) && !element.querySelector(cardSelector)) observeStrip(element);
    });
    document.querySelectorAll(cardSelector).forEach(element => observeStrip(element));
    document.querySelectorAll(ctaSource).forEach(source => observe(source.closest('.koch-cta-copy')));
    document.querySelectorAll('.koch-quote-text').forEach(observe);
    document.querySelectorAll('.koch-review-quotes').forEach(quotes => {
        observe(quotes);
        quotes.closest('.koch-review').addEventListener('shown.bs.tab', () => {
            observer?.unobserve(quotes);
            enterLineSequence(quotes, reviewSource);
        });
    });
    document.addEventListener('blanco:results-updated', event => {
        (event.detail?.root || document).querySelectorAll(`${cardSelector}, .koch-faq-item`).forEach(element => observeStrip(element, true));
    });
}
