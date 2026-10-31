import PhotoSwipeLightbox from '../../../node_modules/photoswipe/dist/photoswipe-lightbox.esm.js';
import PhotoSwipe from '../../../node_modules/photoswipe/dist/photoswipe.esm.js';

/** Keep the existing gallery hooks and normal image links as a no-JS fallback. */
export function galleryInit(root = document) {
    root.querySelectorAll('.js-lightgallery').forEach(container => {
        if (container.dataset.lgInitialized === '1' || container.dataset.lightboxEnabled !== '1') return;
        const children = 'a.js-gallery-item[data-pswp-width][data-pswp-height]:not([data-pswp-width="0"]):not([data-pswp-height="0"]), a.js-gallery-item[data-pswp-type="video"]';
        if (!container.querySelector(children)) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const lightbox = new PhotoSwipeLightbox({
            gallery:container, children, pswpModule:PhotoSwipe, loop:false,
            padding:{top:48,bottom:120,left:16,right:16},
            showHideAnimationType:'fade', showAnimationDuration:reduced?0:200,
            hideAnimationDuration:reduced?0:200, zoomAnimationDuration:reduced?0:200,
            closeTitle:'Galerij sluiten', zoomTitle:'In-/uitzoomen',
            arrowPrevTitle:'Vorige afbeelding', arrowNextTitle:'Volgende afbeelding',
            errorMsg:'De afbeelding kon niet worden geladen.'
        });
        lightbox.addFilter('itemData', data => {
            const image = data.element?.querySelector('img');
            data.alt = data.element?.dataset?.caption || image?.alt || '';
            if (data.type === 'video') {
                data.videoSrc = videoEmbedUrl(data.element?.href);
                data.width = 1600; data.height = 900;
            }
            data.thumbSrc = image?.currentSrc || image?.src || data.src;
            return data;
        });
        registerVideoContent(lightbox);
        lightbox.on('uiRegister', () => {
            const pswp = lightbox.pswp;
            pswp.ui.registerElement({
                name:'blanco-caption', appendTo:'wrapper',
                onInit:element => {
                    const update = () => { element.textContent = pswp.currSlide?.data.type === 'video' ? '' : (pswp.currSlide?.data.alt || ''); };
                    pswp.on('change', update); update();
                }
            });
            pswp.ui.registerElement({
                name:'blanco-thumbnails', appendTo:'wrapper',
                onInit:element => {
                    element.setAttribute('aria-label','Media in de galerij');
                    const buttons = [];
                    container.querySelectorAll(children).forEach((link,index) => {
                        const button = document.createElement('button');
                        button.type='button';button.setAttribute('aria-label',`Ga naar afbeelding ${index+1}`);
                        const image=document.createElement('img');
                        const source=link.querySelector('img')?.src;
                        if (source) { image.src=source;image.alt='';button.append(image); }
                        else { button.textContent='▶'; }
                        if(link.dataset.pswpType==='video')button.setAttribute('aria-label',`Ga naar video ${index+1}`);button.addEventListener('click',()=>pswp.goTo(index));
                        element.append(button);buttons.push(button);
                    });
                    const update=()=>buttons.forEach((button,index)=>button.setAttribute('aria-current',String(index===pswp.currIndex)));
                    pswp.on('change',update);update();
                }
            });
        });
        lightbox.init();
        container.dataset.lgInitialized='1';
    });
}

/** Only known providers become embeds; ordinary outbound links remain usable without JS. */
export function videoEmbedUrl(href) {
    try {
        const url = new URL(href);
        if (url.protocol !== 'https:' || url.username || url.password) return '';
        const host = url.hostname.toLowerCase();
        let id;
        if (host === 'youtu.be') id = url.pathname.split('/')[1];
        else if (['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)) {
            id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
        }
        if (/^[A-Za-z0-9_-]{11}$/.test(id || '')) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        if (['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)) {
            const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
            if (match) {
                const embed = new URL(`https://player.vimeo.com/video/${match[1]}`);
                embed.searchParams.set('autoplay','1');
                const hash = url.searchParams.get('h') || match[2];
                if (hash && /^[a-zA-Z0-9]+$/.test(hash)) embed.searchParams.set('h', hash);
                return embed.href;
            }
        }
    } catch { /* Malformed URLs stay ordinary links. */ }
    return '';
}

/** Load only the active video, and unload on slide change/close to stop sound. */
export function registerVideoContent(lightbox) {
    lightbox.on('contentLoad', event => {
        const {content} = event;
        if (content.data.type !== 'video') return;
        event.preventDefault();
        content.element = document.createElement('div');
        content.element.className = 'pswp__video';
        content.state = 'loaded';
        const fallback = document.createElement('a');
        fallback.href = content.data.element.href;
        fallback.textContent = 'Bekijk video op de website';
        fallback.className = 'pswp__video-link text-sm';
        content.element.append(fallback);
    });
    lightbox.on('contentActivate', ({content}) => {
        if (content.data.type !== 'video' || !content.data.videoSrc || content.videoFrame) return;
        const frame = document.createElement('iframe');
        frame.title = content.data.alt || 'Video';
        frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        frame.setAttribute('allowfullscreen','');
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.src = content.data.videoSrc;
        content.element.prepend(frame);
        content.videoFrame = frame;
    });
    const stop = ({content}) => {
        if (!content.videoFrame) return;
        content.videoFrame.removeAttribute('src');
        content.videoFrame.remove();
        content.videoFrame = null;
    };
    lightbox.on('contentDeactivate', stop);
    lightbox.on('contentRemove', stop);
    lightbox.on('contentDestroy', stop);
    lightbox.on('close', () => {
        lightbox.pswp?.element.querySelectorAll('.pswp__video iframe').forEach(frame => frame.removeAttribute('src'));
    });
}
