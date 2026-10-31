import { galleryInit } from './plugins/galleryInit.js';
galleryInit();
document.addEventListener('blanco:results-updated', event => galleryInit(event.detail.root));
