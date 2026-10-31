import { kochMenu } from './scripts/kochMenu.js';
import { adminBar } from './scripts/adminBar.js';
import Collapse from 'bootstrap/js/dist/collapse';
import Carousel from 'bootstrap/js/dist/carousel';
import { inpageNav } from './scripts/inpageNav.js';
import { bars } from './scripts/bars.js';
import Dropdown from 'bootstrap/js/dist/dropdown';
import { header } from './scripts/header.js';
import { mobileMenu } from './scripts/mobileMenu.js';
window.bootstrap = { Collapse, Dropdown, Carousel };
document.documentElement.classList.remove('no-js');
adminBar();
header();
kochMenu();
mobileMenu();

if(document.querySelector('[data-inpage-nav-section]'))inpageNav();
if(document.querySelector('[data-bar-slider]'))bars();
