import { photoFadeDuration } from './kochPhotoTransition.js';

export function kochMenu() {
    const menu = document.querySelector('[data-koch-menu]');
    if (!menu) return;
    const choices = [...menu.querySelectorAll('[data-koch-area]')];
    const panels = [...menu.querySelectorAll('[data-koch-panel]')];
    const preview = menu.querySelector('[data-koch-menu-preview]');
    const about = menu.querySelector('[data-koch-menu-about]');
    const knowledge = menu.querySelector('[data-koch-menu-knowledge]');
    const aboutPanel = menu.querySelector('[data-koch-about-panel]');
    const aboutLinks = [...aboutPanel?.querySelectorAll('[data-koch-about-image]') ?? []];
    const areas = menu.querySelector('.koch-menu-areas');
    const root = menu.querySelector('[data-koch-menu-reset]');
    const primary = menu.querySelector('.koch-menu-primary');
    const details = menu.querySelector('.koch-menu-details');
    const openers = [...document.querySelectorAll('[data-takeover-open]')];
    const mobile = matchMedia('(max-width:767.98px)');
    const tablet = matchMedia('(min-width:768px) and (max-width:991.98px)');
    const desktop = matchMedia('(min-width:992px)');
    const desktopHover = matchMedia('(min-width:992px) and (hover:hover) and (pointer:fine)');
    const back = menu.querySelector('[data-koch-menu-back]');
    const defaultImage = preview?.querySelector('[data-koch-preview-default]');
    const currentImage = preview?.querySelector('[data-koch-preview-current]');
    const imageTemplates = new Map([...preview?.querySelectorAll('[data-koch-preview-image]') ?? []]
        .map(template => [template.dataset.kochPreviewImage, template]));
    const imageLoads = new Map();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let photoAnimations = [];
    let outgoing;
    const stopPhotoTransition = () => {
        photoAnimations.forEach(animation => animation.cancel());
        photoAnimations = [];
        outgoing?.remove();
        outgoing = undefined;
    };
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) stopPhotoTransition();
    });
    let imageRequest;
    let imageTimer;
    const imageHoverDelay = 220;
    const showPreviewImage = async (id = '', hoveredLink) => {
        if (!currentImage || !defaultImage ||
            (imageRequest?.id === id && (!imageRequest.link || imageRequest.link === hoveredLink))) return;
        const request = { id, link: hoveredLink };
        imageRequest = request;
        const template = desktop.matches && imageTemplates.get(id);
        if (template && !imageLoads.has(id)) {
            const img = document.importNode(template.content, true).querySelector('img');
            if (img) {
                img.loading = 'eager';
                imageLoads.set(id, img.decode().then(() => img, () => {
                    imageLoads.delete(id);
                    return null;
                }));
            }
        }
        const img = template ? await imageLoads.get(id) : null;
        if (imageRequest !== request) return;
        if (hoveredLink && !hoveredLink.matches(':hover')) {
            imageRequest = undefined;
            return;
        }
        request.link = undefined;
        const fallback = defaultImage.querySelector('img');
        const previous = currentImage.querySelector('img') || fallback;
        const next = img || fallback;
        const animatePhoto = previous && next && previous !== next && next.animate &&
            !reducedMotion.matches && desktop.matches && !document.hidden &&
            ['about', 'knowledge'].includes(menu.dataset.activeSection) && menu.getAttribute('aria-hidden') === 'false';
        if (previous !== next) stopPhotoTransition();
        currentImage.replaceChildren(...(img ? [img] : []));
        currentImage.hidden = !img;
        defaultImage.hidden = Boolean(img);
        if (animatePhoto) {
            const settings = getComputedStyle(preview);
            outgoing = document.createElement('div');
            outgoing.className = 'koch-menu-preview-outgoing';
            outgoing.append(previous.cloneNode(true));
            preview.append(outgoing);
            const oldLayer = outgoing;
            const fade = oldLayer.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: photoFadeDuration,
                easing: settings.getPropertyValue('--koch-photo-fade-easing').trim(),
                fill: 'forwards',
            });
            fade.addEventListener('finish', () => oldLayer.remove(), { once: true });
            const zoom = next.animate([
                { transform: settings.getPropertyValue('--koch-photo-start-transform').trim() },
                { transform: 'none' },
            ], {
                duration: parseFloat(settings.getPropertyValue('--koch-photo-zoom-duration')),
                easing: settings.getPropertyValue('--koch-photo-zoom-easing').trim(),
            });
            photoAnimations = [fade, zoom];
        }
        if (template && !img) imageRequest = undefined;
    };
    const showFirstAboutImage = () => showPreviewImage(aboutLinks[0]?.dataset.kochAboutImage);
    let hoverTimer;
    const sectionHoverDelay = 160;
    const areaHoverDelay = 100;
    const cancelHover = () => clearTimeout(hoverTimer);
    const syncAvailability = () => {
        const view = menu.dataset.mobileView || 'primary';
        primary.inert = mobile.matches && view !== 'primary';
        areas.inert = areas.hidden || (mobile.matches && view !== 'areas');
        if (aboutPanel) aboutPanel.inert = aboutPanel.hidden || (mobile.matches && view !== 'about');
        details.inert = mobile.matches && view !== 'subjects';
    };
    const setView = view => {
        const changed = menu.dataset.mobileView !== view;
        menu.dataset.mobileView = view;
        syncAvailability();
        if (changed && mobile.matches) menu.dispatchEvent(new CustomEvent('koch:mobile-menu-changed', { detail: { view } }));
    };
    const section = name => {
        const isAbout = name === 'about' && Boolean(aboutPanel);
        const showsAreas = name === 'areas';
        const changed = menu.dataset.activeSection !== name;
        menu.dataset.activeSection = name;
        menu.dataset.tabletView = isAbout ? 'about' : 'primary';
        areas.hidden = !showsAreas;
        if (!isAbout) {
            clearTimeout(imageTimer);
            stopPhotoTransition();
            showPreviewImage(name === 'knowledge' ? 'knowledge' : '');
        } else if (desktop.matches && (changed || !imageRequest?.id)) {
            showFirstAboutImage();
        }
        if (aboutPanel) { aboutPanel.hidden = !isAbout; aboutPanel.inert = !isAbout; }
        about?.setAttribute('aria-expanded', String(isAbout));
        about?.classList.toggle('is-active', isAbout);
        knowledge?.classList.toggle('is-active', name === 'knowledge');
        root?.classList.toggle('is-active', showsAreas);
        if (showsAreas) root?.setAttribute('aria-current', 'true');
        else root?.removeAttribute('aria-current');
        openers.forEach(opener => opener.setAttribute('aria-expanded', String(menu.getAttribute('aria-hidden') === 'false' && opener.dataset.takeoverOpen === name)));
        syncAvailability();
        if (changed) menu.dispatchEvent(new CustomEvent('koch:section-changed'));
    };
    const select = (slug = '') => {
        cancelHover();
        if (slug && !choices.some(button => button.dataset.kochArea === slug)) return;
        const previousSlug = menu.dataset.activeArea;
        menu.dataset.activeArea = slug;
        if (slug) menu.dataset.tabletView = 'areas';
        choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.kochArea === slug)));
        panels.forEach(panel => {
            const active = panel.dataset.kochPanel === slug;
            panel.hidden = !active;
            panel.inert = !active;
        });
        if (preview) preview.hidden = Boolean(slug);
        if (slug && mobile.matches) setView('subjects'); else syncAvailability();
        if (previousSlug !== slug) menu.dispatchEvent(new CustomEvent('koch:area-changed', { detail: { slug, previousSlug } }));
    };
    const openAreas = () => { section('areas'); select(); setView('areas'); };
    const openAbout = () => { select(); section('about'); setView('about'); };
    const openPrimary = () => { section('areas'); select(); setView('primary'); };
    const showPrimaryLink = link => {
        if (!desktop.matches) return;
        select();
        section(link === knowledge ? 'knowledge' : 'primary');
    };
    primary.querySelectorAll('a:not([data-koch-menu-reset], [data-koch-menu-about])').forEach(link => {
        link.addEventListener('focus', () => showPrimaryLink(link));
        link.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && desktopHover.matches) showPrimaryLink(link);
        });
    });
    root?.addEventListener('focus', () => { if (desktop.matches) openAreas(); });
    root?.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || !desktopHover.matches) return;
        if (menu.dataset.activeSection !== 'about') {
            openAreas();
            return;
        }
        cancelHover();
        hoverTimer = setTimeout(openAreas, sectionHoverDelay);
    });
    root?.addEventListener('pointerleave', cancelHover);
    root?.addEventListener('click', event => {
        event.preventDefault(); openAreas();
        const first = choices[0];
        if (!first) return;
        if (tablet.matches) select(first.dataset.kochArea);
        if (mobile.matches || tablet.matches || event.detail === 0) first.focus();
    });
    back?.addEventListener('click', () => { openPrimary(); root?.focus(); });
    menu.querySelector('[data-koch-about-back]')?.addEventListener('click', () => { openPrimary(); about?.focus(); });
    menu.querySelectorAll('[data-koch-subject-back]').forEach(button => button.addEventListener('click', () => {
        const slug = menu.dataset.activeArea;
        openAreas();
        choices.find(choice => choice.dataset.kochArea === slug)?.focus();
    }));
    if (about && aboutPanel) {
        aboutLinks.forEach(link => {
            link.addEventListener('pointermove', event => {
                if (!desktopHover.matches || event.pointerType !== 'mouse') return;
                clearTimeout(imageTimer);
                imageTimer = setTimeout(() => showPreviewImage(link.dataset.kochAboutImage, link), imageHoverDelay);
            });
            link.addEventListener('pointerleave', event => {
                if (!desktopHover.matches || event.pointerType !== 'mouse') return;
                clearTimeout(imageTimer);
            });
        });
        aboutPanel.addEventListener('pointerleave', event => {
            if (!desktopHover.matches || event.pointerType !== 'mouse') return;
            clearTimeout(imageTimer);
            if (menu.dataset.activeSection === 'about' && menu.getAttribute('aria-hidden') === 'false') showFirstAboutImage();
        });
        about.addEventListener('click', event => {
            event.preventDefault(); openAbout();
            if (mobile.matches || event.detail === 0) aboutPanel.querySelector('a')?.focus();
        });
        about.addEventListener('focus', () => { if (desktop.matches) openAbout(); });
        about.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && desktopHover.matches) openAbout();
        });
    }
    choices.forEach((button, index) => {
        button.addEventListener('click', event => {
            select(button.dataset.kochArea);
            if (mobile.matches || event.detail === 0) panels.find(panel => !panel.hidden)?.querySelector('.koch-menu-overview')?.focus();
        });
        button.addEventListener('focus', () => { if (!mobile.matches) select(button.dataset.kochArea); });
        // Wait for the pointer to settle before replacing the links of an active area.
        button.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || !desktopHover.matches) return;
            const slug = button.dataset.kochArea;
            const active = menu.dataset.activeArea;
            cancelHover();
            if (!active) select(slug);
            else if (active !== slug) hoverTimer = setTimeout(() => select(slug), areaHoverDelay);
        });
        button.addEventListener('pointerleave', cancelHover);
        button.addEventListener('keydown', event => {
            if (mobile.matches && event.key === 'ArrowRight') { event.preventDefault(); button.click(); return; }
            const shift = (mobile.matches ? {ArrowUp:-1,ArrowDown:1} : {ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2})[event.key];
            let target = shift ? (index + shift + choices.length) % choices.length : event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 : null;
            if (target === null) return;
            event.preventDefault(); choices[target].focus();
        });
    });
    menu.addEventListener('keydown', event => {
        if (!mobile.matches || event.key !== 'ArrowLeft' || event.altKey || event.ctrlKey) return;
        const view = menu.dataset.mobileView;
        const target = view === 'subjects' ? '[data-koch-panel]:not([hidden]) [data-koch-subject-back]' : view === 'about' ? '[data-koch-about-back]' : view === 'areas' ? '[data-koch-menu-back]' : '';
        if (target) { event.preventDefault(); menu.querySelector(target)?.click(); }
    });
    mobile.addEventListener('change', () => {
        const restore = menu.contains(document.activeElement) && menu.getAttribute('aria-hidden') === 'false';
        openPrimary();
        if (restore) root?.focus();
    });
    menu.addEventListener('takeover:opened', event => {
        const requested = event.detail.opener.dataset.takeoverOpen;
        if (requested === 'about' && aboutPanel) {
            openAbout();
            if (event.detail.keyboard) aboutPanel.querySelector('a')?.focus();
            return;
        }
        openPrimary();
        if (!event.detail.keyboard) return;
        const direct = requested === 'areas' && !mobile.matches && !tablet.matches;
        (direct ? choices[0] : root)?.focus();
    });
    desktop.addEventListener('change', () => {
        cancelHover();
        clearTimeout(imageTimer);
        if (desktop.matches && menu.dataset.activeSection === 'about' && menu.getAttribute('aria-hidden') === 'false') showFirstAboutImage();
        else showPreviewImage(desktop.matches && menu.dataset.activeSection === 'knowledge' ? 'knowledge' : '');
    });
    menu.addEventListener('takeover:closed', () => {
        cancelHover();
        clearTimeout(imageTimer);
        stopPhotoTransition();
        showPreviewImage();
    });
    openPrimary();
}
