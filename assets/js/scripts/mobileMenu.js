export function mobileMenu() {
	const mobileMenuBtn = document.getElementById('mobilemenubtn');
	const mobileMenu = document.getElementById('mobilemenu');
	const header = document.querySelector('.header');

	if (!mobileMenuBtn || !mobileMenu) {
		return;
	}

	const menuPanels = mobileMenu.querySelectorAll('[data-menu-panel]');
	mobileMenu.inert = true;
	const background = [document.querySelector('main'), document.querySelector('body > footer')].filter(Boolean);
	const menuBreakpoint = header?.dataset.menuBreakpoint || 'lg';
	const menuTransitionDuration = 400;
	let closeTimer = null;
	let menuBreakpointWidth = getBreakpointWidth();

	const syncStickySpacing = () => {
		const headerHeight = header?.offsetHeight || 0;
		const fallbackHeight = header?.querySelector('.topbar')?.offsetHeight || 0;
		const stickySpace = headerHeight || fallbackHeight;

		if (stickySpace) {
			document.documentElement.style.setProperty(
				'--header-sticky-space',
				`${stickySpace}px`
			);
		}
	};

	function getBreakpointWidth() {
		const breakpointVar = `--bs-breakpoint-${menuBreakpoint}`;
		const cssValue = getComputedStyle(document.documentElement)
			.getPropertyValue(breakpointVar)
			.trim();
		const numericValue = parseInt(cssValue, 10);

		return Number.isNaN(numericValue) ? 992 : numericValue;
	}

	const updateBreakpointWidth = () => {
		menuBreakpointWidth = getBreakpointWidth();
	};

	const toggleAria = (isOpen) => {
		mobileMenu.inert = !isOpen;
		background.forEach(element => { element.inert = isOpen; });
		mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
		mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
	};

	const setActivePanel = (panelId) => {
		menuPanels.forEach((panel) => {
			const isTarget = panel.id === panelId;
			panel.classList.toggle('is-active', isTarget);
			panel.inert = !isTarget;
			panel.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
		});
		if (mobileMenu.classList.contains('active')) requestAnimationFrame(() => { document.getElementById(panelId)?.querySelector('a[href],button')?.focus({preventScroll:true}); });
	};

	const openMenu = () => {
		window.clearTimeout(closeTimer);
		document.body.classList.remove('mobilemenu-closing');
		mobileMenuBtn.classList.add('active');
		mobileMenu.classList.add('active');
		document.body.classList.add('mobilemenu-open');

		syncStickySpacing();
		header?.classList.remove('hidden');
		header?.classList.add('visible');
		toggleAria(true);
		setActivePanel('submenu-root');
	};

	const closeMenu = () => {
		mobileMenuBtn.classList.remove('active');
		mobileMenu.classList.remove('active');
		document.body.classList.remove('mobilemenu-open');
		document.body.classList.add('mobilemenu-closing');
		toggleAria(false);
		(window.innerWidth < menuBreakpointWidth ? mobileMenuBtn : header?.querySelector('.header-brand'))?.focus({preventScroll:true});

		window.clearTimeout(closeTimer);
		closeTimer = window.setTimeout(() => {
			setActivePanel('submenu-root');
			document.body.classList.remove('mobilemenu-closing');
			window.dispatchEvent(new Event('scroll'));
		}, menuTransitionDuration);
	};

	const closeOnViewportChange = () => {
		if (
			mobileMenu.classList.contains('active') &&
			window.innerWidth >= menuBreakpointWidth
		) {
			closeMenu();
		}
	};

	mobileMenuBtn.addEventListener('click', () => {
		if (mobileMenu.classList.contains('active')) {
			closeMenu();
		} else {
			openMenu();
		}
	});

	mobileMenu.addEventListener('click', (event) => {
		const targetButton = event.target.closest('[data-submenu-target]');
		const backButton = event.target.closest('[data-submenu-back]');

		if (targetButton) {
			event.preventDefault();
			setActivePanel(targetButton.dataset.submenuTarget);
			return;
		}

		if (backButton) {
			event.preventDefault();
			setActivePanel(backButton.dataset.submenuBack);
			return;
		}

		if (event.target.matches('[data-close-mobilemenu]')) {
			closeMenu();
		}
	});

	document.addEventListener('click', (event) => {
		const clickOutside = !mobileMenu.contains(event.target) &&
			!mobileMenuBtn.contains(event.target);

		if (mobileMenu.classList.contains('active') && clickOutside) {
			closeMenu();
		}
	});

	document.addEventListener('keydown', (event) => {
        if (event.key === 'Tab' && mobileMenu.classList.contains('active')) {
            const nodes = [header?.querySelector('.header-brand'), mobileMenuBtn, ...mobileMenu.querySelectorAll('.is-active a[href],.is-active button')].filter(node => node && node.getClientRects().length && !node.disabled);
            const first = nodes[0], last = nodes[nodes.length-1];
            if (event.shiftKey && document.activeElement===first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement===last) { event.preventDefault(); first?.focus(); }
        }
		if (event.key === 'Escape' && mobileMenu.classList.contains('active')) {
			closeMenu();
		}
	});

	window.addEventListener('resize', () => {
		updateBreakpointWidth();
		if (mobileMenu.classList.contains('active')) {
			syncStickySpacing();
		}
		closeOnViewportChange();
	});
}
