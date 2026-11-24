import { swiperInit } from './plugins/swiperInit.js';
import { kochHistory } from './scripts/kochHistory.js';
import { kochHeroCarousel } from './scripts/kochHeroCarousel.js';
swiperInit();
kochHistory();
kochHeroCarousel();
document.addEventListener('blanco:results-updated', event => { swiperInit(event.detail.root); kochHistory(); });
