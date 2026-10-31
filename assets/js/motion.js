import {scrollAnimations} from './scripts/scrollAnimations.js';
scrollAnimations();
document.addEventListener('blanco:results-updated', event=>scrollAnimations(event.detail.root));
