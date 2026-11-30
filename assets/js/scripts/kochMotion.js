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

// Optional enhancements leave the underlying content available without motion.
export function kochMotion() {
    if (!document.body.classList.contains('koch') || !Element.prototype.animate) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const bannerPointer = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    document.querySelectorAll('.koch-photo-banner.has-image').forEach(banner => {
        const reset = () => {
            banner.style.removeProperty('--koch-banner-x');
            banner.style.removeProperty('--koch-banner-y');
        };
        banner.addEventListener('pointermove', event => {
            if (!bannerPointer.matches || event.pointerType !== 'mouse') return;
            const {left, top, width, height} = banner.getBoundingClientRect();
            const x = (event.clientX - left) / width - .5;
            const y = (event.clientY - top) / height - .5;
            banner.style.setProperty('--koch-banner-x', `${x * 48}px`);
            banner.style.setProperty('--koch-banner-y', `${y * height * .044}px`);
        });
        banner.addEventListener('pointerleave', reset);
        bannerPointer.addEventListener('change', reset);
    });
    const running = new Map();
    const seen = new WeakSet();
    const easing = 'cubic-bezier(.22,1,.36,1)';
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
    // Focusing an element always takes precedence over an entrance animation.
    document.addEventListener('focusin', event => {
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
    const menu = document.querySelector('[data-koch-menu]');
    if (menu) {
        const tablet = matchMedia('(min-width:768px) and (max-width:991.98px)');
        const hasColumns = matchMedia('(min-width:768px)');
        const areaTiles = [...menu.querySelectorAll('[data-koch-area]')];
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
        const fadeRows = rows => rows.forEach((row, index) => fade(row, Math.min(index * 45, 180)));
        const riseMenuLinks = () => {
            const panel = menu.querySelector('[data-koch-panel]:not([hidden]), [data-koch-about-panel]:not([hidden])');
            if (!panel) return;
            const links = panel.querySelectorAll('a');
            links.forEach((row, index) => {
                if (row.matches(':focus-visible')) return;
                const delay = 200 + index * 95;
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
            });
            fade(panel.querySelector('.koch-mobile-menu-back'), 200 + links.length * 95);
        };
        const fadeAreas = () => {
            const areas = menu.querySelectorAll('.koch-menu-area');
            areas.forEach((area, index) => {
                area.querySelectorAll(':scope > span').forEach(part => fade(part, 35 + index * 55));
            });
            fade(menu.querySelector('[data-koch-menu-back]'), 35 + areas.length * 55);
        };
        menu.addEventListener('koch:mobile-menu-changed', event => {
            cancelWithin(menu);
            if (!isOpen()) return;
            const { view } = event.detail;
            if (view === 'primary') fadeRows(menu.querySelectorAll('.koch-menu-primary a'));
            if (view === 'areas') fadeAreas();
            if (view === 'about' || view === 'subjects') riseMenuLinks();
        });
        menu.addEventListener('koch:section-changed', () => {
            const areas = menu.querySelector('.koch-menu-areas');
            const about = menu.querySelector('[data-koch-about-panel]');
            cancelWithin(areas);
            if (about) cancelWithin(about);
            if (!isOpen()) return;
            if (!areas.hidden) fadeAreas();
            if (about && !about.hidden) riseMenuLinks();
        });
        menu.addEventListener('takeover:opened', () => {
            cancelWithin(menu);
            fadeRows(menu.querySelectorAll('.koch-menu-primary a'));
            fadeAreas();
            riseMenuLinks();
            menu.querySelectorAll('.koch-menu-actions a').forEach((link, index) => fade(link, 180 + index * 45));
        });
        menu.addEventListener('koch:area-changed', event => {
            stopWipe();
            menu.querySelectorAll('[data-koch-panel]').forEach(cancelWithin);
            if (!isOpen()) return;
            if (tablet.matches && event.detail.slug && !event.detail.previousSlug) fadeAreas();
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
    const enterQuote = (quotes, selector) => {
        cancelWithin(quotes);
        const source = quotes.querySelector(selector);
        if (!source || preference.matches || document.hidden || !source.getClientRects().length) return;
        const quote = source.parentElement;
        const lineHeight = parseFloat(getComputedStyle(quote).lineHeight);
        const count = Math.round(quote.getBoundingClientRect().height / lineHeight);
        if (!Number.isFinite(count) || count < 1) return;
        const width = quote.clientWidth;
        const stopOnResize = () => { if (quote.clientWidth !== width) cancelWithin(quotes); };
        window.addEventListener('resize', stopOnResize);
        revealTextLines(source, animate, 0, lineHeight, count).finally(() => window.removeEventListener('resize', stopOnResize));
        if (quotes.matches('.koch-quote-text')) {
            const creditDelay = lineRevealDuration + lineRevealDelay(count - 1) + 60;
            quotes.querySelectorAll('figcaption > span').forEach((credit, index) => {
                animate(credit, [
                    { opacity: 0, transform: 'translateY(12px)' },
                    { opacity: 1, transform: 'translateY(0)' },
                ], { duration: 470, delay: creditDelay + index * 90, fill: 'backwards' });
            });
        }
    };
    // Keep the surfaces and line work of composed strips outside their animated content.
    const cardSelector = '[data-tease], .card, .koch-history-card';
    const sectionSelector = [
        '.section:not(.section-koch_uitgelicht, .section-koch_banner, .section-koch_formulier, .section-koch_cta, .section-koch_tekst_foto, .section-koch_portret, .section-koch_locaties, .section-koch_geschiedenis) > .container > :not(.koch-quote-shape, .koch-quote-row, .koch-review, .koch-faq)',
        '.koch-quote-row .koch-circle-copy',
        '.koch-banner-copy > *, .koch-form-content, .koch-cta-copy > *, .koch-text-photo-copy > *',
        '.section-koch_portret > .container > .row > :not(.koch-portrait)',
        '.section-koch_locaties .section-intro',
        '.koch-history > .section-intro',
        '.section-accordion .koch-faq > .text-center, .section-accordion .koch-faq-item',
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
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            observer.unobserve(target);
            enterQuote(target, target.matches('.koch-review-quotes') ? reviewSource : quoteSource);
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
    document.querySelectorAll('.koch-quote-text').forEach(observe);
    document.querySelectorAll('.koch-review-quotes').forEach(quotes => {
        observe(quotes);
        quotes.closest('.koch-review').addEventListener('shown.bs.tab', () => {
            observer?.unobserve(quotes);
            enterQuote(quotes, reviewSource);
        });
    });
    document.addEventListener('blanco:results-updated', event => {
        (event.detail?.root || document).querySelectorAll(`${cardSelector}, .koch-faq-item`).forEach(element => observeStrip(element, true));
    });
}
