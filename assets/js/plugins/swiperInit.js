// Updated JavaScript for Swiper Component
import Swiper from 'swiper/bundle';
import { swipeSwiper } from './horizontalSwipe.js';


export function swiperInit(root = document) {
	const swiperContainers = root.querySelectorAll('.js-swiper:not(.swiper-initialized)');

	if (!swiperContainers.length) {

		return;
	}

	swiperContainers.forEach((container) => {
		try {
			const swiperId = container.getAttribute('data-swiper-id');
			const uiRoot = getSwiperUiRoot(container);

			// Parse de instellingen uit het data-attribuut
			const settings = JSON.parse(container.getAttribute('data-swiper-settings')) || {};
			// One navigation step and dot per visible group, at every breakpoint.
			const groupSize = (slidesPerView) => Math.max(1, Math.floor(Number(slidesPerView) || 1));
			if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { settings.speed = 0; settings.autoplay = false; }
			const explicitGroup = settings.slidesPerGroup;
			settings.slidesPerGroup = explicitGroup ?? groupSize(settings.slidesPerView);
			Object.values(settings.breakpoints || {}).forEach((breakpoint) => {
				breakpoint.slidesPerGroup ??= explicitGroup ?? groupSize(breakpoint.slidesPerView ?? settings.slidesPerView);
			});

			// Pas overflow: hidden toe indien ingesteld
			if (settings.overflowHidden) {
				container.style.overflow = 'hidden';
			}

			// Initialiseer de Swiper met de gecombineerde instellingen
			const defaultSettings = {
				navigation: {
					nextEl: uiRoot.querySelector(`.swiper-button-next-${swiperId}`),
					prevEl: uiRoot.querySelector(`.swiper-button-prev-${swiperId}`)
				},
				pagination: (settings.dots || settings.desktopDots)
					? { el: uiRoot.querySelector('.swiper-pagination'), clickable: true }
					: false,
					on: {
                                        init: function () {
						syncGridLayoutClass(container, this);
						updateNavigation(this);

						// Pas styling toe voor nextSlideVisible indien van toepassing
						applyNextSlideVisible(container, settings, this);

						// Controleer of er bullets zijn en pas marge toe
                                                togglePaginationClass(container, this);

                                                // Verberg bullets als alle slides zichtbaar zijn
                                                togglePaginationVisibility(container, this);


                                        },
                                        slideChange: function () {
						syncGridLayoutClass(container, this);
						updateNavigation(this);
                                                applyNextSlideVisible(container, settings, this);
                                                togglePaginationClass(container, this);
                                                togglePaginationVisibility(container, this);


                                        },
                                        resize: function () {
						syncGridLayoutClass(container, this);
						updateNavigation(this);
                                                applyNextSlideVisible(container, settings, this);
                                                togglePaginationClass(container, this);
                                                togglePaginationVisibility(container, this);


                                        },
					breakpoint: function () {
						syncGridLayoutClass(container, this);
						this.update();
						updateNavigation(this);
						applyNextSlideVisible(container, settings, this);
						togglePaginationClass(container, this);
						togglePaginationVisibility(container, this);

					},
					reachBeginning: function () {
						updateNavigation(this);
					},
					reachEnd: function () {
						updateNavigation(this);
					},
					fromEdge: function () {
						updateNavigation(this);
					}
				},
				loop: settings.loop || false
			};

			const finalSettings = Object.assign({}, defaultSettings, settings);

                        const swiperInstance = new Swiper(container, finalSettings);
                        swipeSwiper(swiperInstance);

                        updateNavigation(swiperInstance);

                        syncGridLayoutClass(container, swiperInstance);
                        applyNextSlideVisible(container, settings, swiperInstance);
                        togglePaginationClass(container, swiperInstance);
                        togglePaginationVisibility(container, swiperInstance);



                } catch (error) {
                        console.error('Fout bij het verwerken van Swiper-instellingen:', error);
                }
        });
}

function applyNextSlideVisible(container, settings, swiper) {
	const gridRows = getGridRows(swiper);

	if (
		settings.nextSlideVisible &&
		swiper.slides.length > 1 &&
		swiper.params.slidesPerView === 1 &&
		gridRows === 1
	) {
		container.style.maxWidth = '80%';
		container.style.margin = '0 auto';
	} else {
		container.style.maxWidth = '';
		container.style.margin = '';
	}
}

function updateNavigation(swiper) {
	const container = swiper.el;
	const uiRoot = getSwiperUiRoot(container);
	const swiperId = container.getAttribute('data-swiper-id');
	const prevButton = uiRoot.querySelector(`.swiper-button-prev-${swiperId}`);
	const nextButton = uiRoot.querySelector(`.swiper-button-next-${swiperId}`);
	const isLocked = swiper.isLocked || (swiper.isBeginning && swiper.isEnd && !swiper.params.loop);

	uiRoot.classList.toggle('swiper-nav-hidden', isLocked);
	uiRoot.style.setProperty('--swiper-track-height', `${container.getBoundingClientRect().height}px`);
	const bounds = uiRoot.getBoundingClientRect();
	// 44 px control plus 24 px breathing room, with space for the focus outline.
	uiRoot.classList.toggle('swiper-arrows-outside', bounds.left >= 72 && document.documentElement.clientWidth - bounds.right >= 72);

	if (prevButton) {
		if (swiper.isBeginning) {
			prevButton.classList.add('disabled-swiper-button');
		} else {
			prevButton.classList.remove('disabled-swiper-button');
		}
	}

	if (nextButton) {
		if (swiper.isEnd) {
			nextButton.classList.add('disabled-swiper-button');
		} else {
			nextButton.classList.remove('disabled-swiper-button');
		}
	}
}

function getSwiperUiRoot(container) {
	return container.closest('.swiper-shell') || container;
}

function togglePaginationClass(container, swiper) {
	const uiRoot = getSwiperUiRoot(container);
	const allSlidesVisible = swiper.slides.length <= getVisibleSlideSlots(swiper);

	if (swiper.pagination.el && !allSlidesVisible && hasPagination(swiper)) {
		uiRoot.classList.add('has-pagination');
	} else {
		uiRoot.classList.remove('has-pagination');
	}
}

function togglePaginationVisibility(container, swiper) {
	const uiRoot = getSwiperUiRoot(container);
	const allSlidesVisible = swiper.slides.length <= getVisibleSlideSlots(swiper);
	const paginationEl = uiRoot.querySelector('.swiper-pagination');

	if (paginationEl) {
		paginationEl.style.display = allSlidesVisible || !hasPagination(swiper) ? 'none' : 'flex';
	}
}

function hasPagination(swiper) {
	return window.matchMedia('(min-width: 992px)').matches
		? swiper.params.desktopDots
		: swiper.params.dots;
}

function getGridRows(swiper) {
	const rows = Number(swiper?.params?.grid?.rows || 1);
	return Number.isFinite(rows) && rows > 0 ? rows : 1;
}

function getVisibleSlideSlots(swiper) {
	const slidesPerView = Number(swiper?.params?.slidesPerView);

	if (!Number.isFinite(slidesPerView) || slidesPerView <= 0) {
		return 1;
	}

	return slidesPerView * getGridRows(swiper);
}

function syncGridLayoutClass(container, swiper) {
	const isGrid = getGridRows(swiper) > 1;
	const fillMode = swiper?.params?.grid?.fill;

	container.classList.toggle('swiper-grid', isGrid);
	container.classList.toggle('swiper-grid-column', isGrid && fillMode === 'column');
}
