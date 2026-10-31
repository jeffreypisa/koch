import { swiperInit } from './plugins/swiperInit.js';
swiperInit();
document.addEventListener('blanco:results-updated', event => swiperInit(event.detail.root));
