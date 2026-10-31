// JavaScript
let scrollAnimationObserver;

export function scrollAnimations(scope = document) {
	prepareHeroAnimations(scope);
	prepareTeaserTitleAnimations();
	prepareStrookContentAnimations(scope);
	if (!('IntersectionObserver' in window)) {
		getAnimatedElements(scope).forEach(element => element.classList.add('in-view'));
		return;
	}
	const observer = getScrollAnimationObserver();
	const animatedElements = getAnimatedElements(scope);

	animatedElements.forEach((element) => {
		if (element.dataset.scrollAnimationObserved === '1') return;
		element.dataset.scrollAnimationObserved = '1';
		observer.observe(element);
	});

	attachResizeCleanupListener();
}

// Keep strip reveals separate from heading animations and their timing.
const strookObservers = new Map();
let strookMotionQuery;

function prepareStrookContentAnimations(scope) {
	if (!document.body.classList.contains('strook-content-fade-in-enabled')) return;
	if (typeof scope.querySelectorAll !== 'function' || !('IntersectionObserver' in window)) return;
	if (!strookMotionQuery) {
		strookMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		strookMotionQuery.addEventListener('change', () => {
			if (!strookMotionQuery.matches) return;
			strookObservers.forEach((observer, content) => {
				observer.disconnect();
				content.classList.add('in-view');
			});
			strookObservers.clear();
		});
	}
	if (strookMotionQuery.matches) return;

	const selector = 'section[class*="strook-"], section.proofbar, section.content-section[data-section-align]';
	const sections = [...scope.querySelectorAll(selector)];
	if (typeof scope.matches === 'function' && scope.matches(selector)) sections.unshift(scope);
	sections.forEach((section) => {
		// Hero content has its own controls. Decorative siblings never animate.
		if (section.classList.contains('strook-hero')) return;
		section.querySelectorAll(':scope > .container, :scope > .container-fluid, :scope > .content, :scope > .logos-marquee').forEach((content) => {
			if (content.classList.contains('animate-strook-content')) return;
			content.classList.add('animate-strook-content');
			// Reveal after a visible portion enters; tall strips use viewport height.
			const height = content.getBoundingClientRect().height;
			const threshold = height > 0 ? Math.min(0.18, window.innerHeight * 0.18 / height) : 0.18;
			const observer = new IntersectionObserver((entries) => {
				if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= threshold)) return;
				addInViewWithDelay(content);
				observer.disconnect();
				strookObservers.delete(content);
			}, { threshold });
			strookObservers.set(content, observer);
			observer.observe(content);
			// Keyboard navigation must never focus invisible content.
			content.addEventListener('focusin', () => {
				content.classList.add('in-view');
				observer.disconnect();
				strookObservers.delete(content);
			}, { once: true });
		});
	});
}

function getScrollAnimationObserver() {
	if (scrollAnimationObserver) {
		return scrollAnimationObserver;
	}

	scrollAnimationObserver = new IntersectionObserver((entries, observer) => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				revealAnimation(entry.target);
				observer.unobserve(entry.target);
			}
		});
	}, {
		root: null,
		rootMargin: '0px',
		threshold: 0
	});

	return scrollAnimationObserver;
}

// Hero parts are prepared only with JavaScript: without it all content stays visible.
function prepareHeroAnimations(scope) {
	const heroes = [...scope.querySelectorAll('[data-hero-motion]')];
	if (scope.matches?.('[data-hero-motion]')) heroes.unshift(scope);
	heroes.forEach(hero => {
		if (hero.dataset.heroMotionReady) return;
		hero.dataset.heroMotionReady = '1';
		const settings = JSON.parse(hero.dataset.heroMotion);
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		if (!settings.enabled || motion.matches || !('IntersectionObserver' in window) || document.documentElement.classList.contains('hero-motion-expired') || hero.matches?.(':focus-within')) return;
		const entries = [...hero.querySelectorAll('.hero-motion-label, .hero-motion-title, .hero-motion-text, [data-hero-part]')].map(element => {
			const part = element.dataset.heroPart || ['label', 'title', 'text'].find(name => element.classList.contains(`hero-motion-${name}`));
			return { element, part, animation: settings[part], original: element.innerHTML };
		}).filter(entry => entry.animation && (entry.part === 'media' || entry.element.textContent.trim()));
		const timers = new Set();
		let stopped = false;
		let step = 0;
		entries.forEach(entry => {
			const {element, part, animation} = entry;
			entry.delay = part === 'media' ? 0 : step++ * settings.gap;
			element.dataset.heroAnimationManaged = '1';
			element.dataset.inviewSpeed = settings[`${part}_speed`];
			element.style.setProperty('--inview-speed-factor', settings[`${part}_speed`]);
			element.classList.add(`animate-${animation}`);
		});
		const observer = new IntersectionObserver(records => {
			records.forEach(record => {
				if (!record.isIntersecting || stopped) return;
				observer.unobserve(record.target);
				// The text shares one clock; media has its own visibility trigger on mobile.
				const group = record.target === textTrigger ? entries.filter(entry => entry.part !== 'media') : entries.filter(entry => entry.element === record.target);
				group.forEach(({element, delay}) => {
					const timer = window.setTimeout(() => {
						timers.delete(timer);
						if (!stopped) revealAnimation(element, () => !stopped);
					}, delay);
					timers.add(timer);
				});
			});
		}, {threshold: 0});
		const textTrigger = entries.find(entry => entry.part !== 'media')?.element;
		if (textTrigger) observer.observe(textTrigger);
		entries.filter(entry => entry.part === 'media').forEach(entry => observer.observe(entry.element));
		const finish = () => {
			stopped = true;
			observer.disconnect();
			timers.forEach(timer => window.clearTimeout(timer));
			timers.clear();
			entries.forEach(({element, animation, original}) => {
				element.classList.remove(`animate-${animation}`);
				element.classList.add('in-view');
				// Restore split text before removing motion, preserving rich text and links.
				if (element.innerHTML !== original && ['word-rise', 'char-fade-soft', 'line-reveal', 'stagger-lines', 'underline-draw', 'typewriter'].includes(animation)) element.innerHTML = original;
				releaseFixedHeight(element);
			});
		};
		hero.addEventListener('focusin', finish, {once: true});
		motion.addEventListener('change', () => { if (motion.matches) finish(); });
	});
	document.documentElement.classList.remove('hero-motion-pending');
}

function revealAnimation(element, isActive = () => true) {
	if (element.classList.contains('animate-typewriter')) {
		setFixedHeight(element);
		element.classList.add('in-view');
		typewriterEffect(element, () => releaseFixedHeight(element), isActive);
	} else if (element.classList.contains('animate-word-rise')) {
		wordRiseEffect(element);
		addInViewWithDelay(element);
		schedulePostAnimationCleanup(element, 'word-rise');
	} else if (element.classList.contains('animate-char-fade-soft')) {
		charFadeSoftEffect(element);
		addInViewWithDelay(element);
		schedulePostAnimationCleanup(element, 'char-fade-soft');
	} else if (element.classList.contains('animate-line-reveal')) {
		lineAnimationEffect(element, 'line-reveal');
		addInViewWithDelay(element);
		schedulePostAnimationCleanup(element, 'line-reveal');
	} else if (element.classList.contains('animate-stagger-lines')) {
		lineAnimationEffect(element, 'stagger-lines');
		addInViewWithDelay(element);
		schedulePostAnimationCleanup(element, 'stagger-lines');
	} else if (element.classList.contains('animate-underline-draw')) {
		underlineDrawEffect(element);
		addInViewWithDelay(element);
		schedulePostAnimationCleanup(element, 'underline-draw');
	} else {
		addInViewWithDelay(element);
	}
}

function getAnimatedElements(scope) {
	if (!scope) {
		return [];
	}

	const elements = [];
	if (typeof scope.matches === 'function' && scope.matches('[class*="animate-"]')) {
		elements.push(scope);
	}

	if (typeof scope.querySelectorAll === 'function') {
		elements.push(...scope.querySelectorAll('[class*="animate-"]'));
	}

	return elements.filter(element => !element.hasAttribute('data-hero-animation-managed') && !element.classList.contains('animate-strook-content') && !element.hasAttribute('data-teaser-title-animation'));
}

function setFixedHeight(element) {
	const rectHeight = element.getBoundingClientRect().height;
	const contentHeight = element.scrollHeight;
	const height = Math.max(rectHeight, contentHeight);

	if (height > 0) {
		element.style.minHeight = `${Math.ceil(height)}px`;
	}
}

function releaseFixedHeight(element) {
	element.style.minHeight = '';
}

function schedulePostAnimationCleanup(element, animationType = '') {
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const baseDelay = animationType ? 1400 : 1200;
	const minDelay = Math.max(120, Math.round(baseDelay / speedMultiplier));
	const animationDelay = getPostAnimationDelay(element, animationType);
	const delay = Math.max(minDelay, animationDelay);
	window.setTimeout(() => {
		if (
			animationType === 'line-reveal' ||
			animationType === 'stagger-lines' ||
			animationType === 'word-rise' ||
			animationType === 'char-fade-soft'
		) {
			restoreLineAnimationFlow(element);
		}
		releaseFixedHeight(element);
	}, delay);
}

function getPostAnimationDelay(element, animationType = '') {
	const animationTargets = {
		'word-rise': '.word-rise-word',
		'char-fade-soft': '.char-fade-soft-char',
		'line-reveal': '.line-reveal-line-inner',
		'stagger-lines': '.stagger-lines-line-inner'
	};

	const selector = animationTargets[animationType];
	if (!selector) {
		return 0;
	}

	const items = element.querySelectorAll(selector);
	if (!items.length) {
		return 0;
	}

	let maxDelay = 0;
	items.forEach((item) => {
		const inlineDelay = parseTimeToMs(item.style.transitionDelay || '0ms');
		if (inlineDelay > maxDelay) {
			maxDelay = inlineDelay;
		}
	});

	const style = window.getComputedStyle(items[0]);
	const duration = parseTimeListToMaxMs(style.transitionDuration);
	const delay = parseTimeListToMaxMs(style.transitionDelay);
	const settleBuffer = 140;

	return Math.round(maxDelay + duration + delay + settleBuffer);
}

function parseTimeToMs(value = '0ms') {
	const raw = `${value}`.trim();
	if (!raw) return 0;
	if (raw.endsWith('ms')) return Number.parseFloat(raw) || 0;
	if (raw.endsWith('s')) return (Number.parseFloat(raw) || 0) * 1000;
	return Number.parseFloat(raw) || 0;
}

function parseTimeListToMaxMs(value = '') {
	const list = `${value}`.split(',');
	let max = 0;

	list.forEach((entry) => {
		const parsed = parseTimeToMs(entry);
		if (parsed > max) {
			max = parsed;
		}
	});

	return max;
}

function attachResizeCleanupListener() {
	if (window.__scrollAnimationResizeCleanupAttached) return;
	window.__scrollAnimationResizeCleanupAttached = true;

	let resizeTimeout;
	window.addEventListener('resize', () => {
		clearTimeout(resizeTimeout);
		resizeTimeout = setTimeout(() => {
			document.querySelectorAll('[class*="animate-"]').forEach((element) => {
				if (element.hasAttribute('data-teaser-title-animation')) return;
				if (
					element.classList.contains('animate-word-rise') ||
					element.classList.contains('animate-char-fade-soft') ||
					element.classList.contains('animate-line-reveal') ||
					element.classList.contains('animate-stagger-lines') ||
					element.classList.contains('animate-typewriter')
				) {
					restoreLineAnimationFlow(element);
					releaseFixedHeight(element);
				}

				if (element.classList.contains('animate-underline-draw')) {
					restoreLineAnimationFlow(element);
					releaseFixedHeight(element);
					const target = getAnimationTarget(element, 'wordRiseText');
					if (target) {
						delete target.dataset.underlineDrawReady;
					}
					underlineDrawEffect(element);
				}
			});
		}, 120);
	});
}

function typewriterEffect(element, onComplete, isActive = () => true) {
	const text = element.getAttribute('data-text');
	if (!text) return;

	element.style.visibility = 'visible';
	element.textContent = '';
	let i = 0;
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const speed = Math.max(8, Math.round(50 / speedMultiplier));

	function type() {
		if (!isActive()) return;
		if (i < text.length) {
			element.textContent += text.charAt(i);
			i++;
			setTimeout(type, speed);
		} else if (typeof onComplete === 'function') {
			onComplete();
		}
	}

	type();
}

function addInViewWithDelay(element) {
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			element.classList.add('in-view');
		});
	});
}

function getAnimationSpeedMultiplier(element) {
	const value = Number.parseFloat(element?.dataset?.inviewSpeed || '1');
	if (!Number.isFinite(value)) return 1;
	return Math.max(0.1, Math.min(10, value));
}

function getAnimationTarget(element, dataAttribute = '') {
	if (element.children.length === 1 && element.children[0].children.length === 0) {
		return element.children[0];
	}

	if (dataAttribute && element.dataset[dataAttribute] !== undefined) {
		return element;
	}

	if (element.children.length === 0) {
		return element;
	}

	if (element.children.length === 1 && element.children[0].children.length === 0) {
		return element.children[0];
	}

	return null;
}

function getAnimationText(target, dataAttribute = '') {
	const dataValue = dataAttribute ? target.dataset[dataAttribute] : '';
	const fallbackDataText = target.dataset.text || '';
	const rawText = dataValue || fallbackDataText || target.textContent || '';
	return rawText.replace(/\s+/g, ' ').trim();
}

function clearTarget(target) {
	while (target.firstChild) {
		target.removeChild(target.firstChild);
	}
}

function wordRiseEffect(element) {
	const target = getAnimationTarget(element, 'wordRiseText');
	if (!target || target.dataset.wordRiseReady === '1') return;

	const rawText = getAnimationText(target, 'wordRiseText');
	if (!rawText) return;
	target.dataset.lineOriginalText = rawText;
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const delayStep = Math.max(6, Math.round(55 / speedMultiplier));

	writeSplitWords(target, rawText, 'word-rise-word', delayStep);
	target.dataset.wordRiseReady = '1';
}

function charFadeSoftEffect(element) {
	const target = getAnimationTarget(element, 'wordRiseText');
	if (!target || target.dataset.charFadeSoftReady === '1') return;

	const rawText = getAnimationText(target, 'wordRiseText');
	if (!rawText) return;
	target.dataset.lineOriginalText = rawText;
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const delayStep = Math.max(2, Math.round(22 / speedMultiplier));

	clearTarget(target);

	let visibleIndex = 0;

	rawText.split(' ').forEach((word, wordIndex) => {
		if (wordIndex > 0) target.appendChild(document.createTextNode(' '));
		const wordSpan = document.createElement('span');
		wordSpan.className = 'char-fade-soft-word';
		Array.from(word).forEach((char) => {
			const span = document.createElement('span');
			span.className = 'char-fade-soft-char';
			span.style.transitionDelay = `${visibleIndex * delayStep}ms`;
			span.textContent = char;
			wordSpan.appendChild(span);
			visibleIndex++;
		});
		target.appendChild(wordSpan);
	});

	target.dataset.charFadeSoftReady = '1';
}

function lineAnimationEffect(element, animationType) {
	const target = getAnimationTarget(element, 'wordRiseText');
	if (!target) return;
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const delayStep = Math.max(8, Math.round(85 / speedMultiplier));

	const readyKey = animationType === 'line-reveal' ? 'lineRevealReady' : 'staggerLinesReady';
	if (target.dataset[readyKey] === '1') return;

	const rawText = getAnimationText(target, 'wordRiseText');
	if (!rawText) return;
	target.dataset.lineOriginalText = rawText;

	const words = rawText.split(' ');
	if (words.length === 0) return;

	clearTarget(target);

	const tempWordSpans = [];
	words.forEach((word, index) => {
		const span = document.createElement('span');
		span.className = 'line-measure-word';
		span.textContent = word;
		target.appendChild(span);
		tempWordSpans.push(span);

		if (index < words.length - 1) {
			target.appendChild(document.createTextNode(' '));
		}
	});

	const groups = [];
	let currentGroup = [];
	let previousTop = null;

	tempWordSpans.forEach((span) => {
		const top = Math.round(span.offsetTop);
		if (previousTop === null || top === previousTop) {
			currentGroup.push(span.textContent);
		} else {
			groups.push(currentGroup);
			currentGroup = [span.textContent];
		}
		previousTop = top;
	});

	if (currentGroup.length > 0) {
		groups.push(currentGroup);
	}

	clearTarget(target);

	groups.forEach((groupWords, index) => {
		const line = document.createElement('span');
		line.className = `${animationType}-line`;

		const inner = document.createElement('span');
		inner.className = `${animationType}-line-inner`;
		inner.style.transitionDelay = `${index * delayStep}ms`;
		inner.textContent = groupWords.join(' ');

		line.appendChild(inner);
		target.appendChild(line);
	});

	target.dataset[readyKey] = '1';
}

function underlineDrawEffect(element) {
	const target = getAnimationTarget(element, 'wordRiseText');
	if (!target || target.dataset.underlineDrawReady === '1') return;
	const speedMultiplier = getAnimationSpeedMultiplier(element);
	const delayStep = Math.max(12, Math.round(180 / speedMultiplier));

	const rawText = getAnimationText(target, 'wordRiseText');
	if (!rawText) return;
	target.dataset.lineOriginalText = rawText;

	const words = rawText.split(' ');
	if (words.length === 0) return;

	clearTarget(target);

	const tempWordSpans = [];
	words.forEach((word, index) => {
		const span = document.createElement('span');
		span.className = 'line-measure-word';
		span.textContent = word;
		target.appendChild(span);
		tempWordSpans.push(span);

		if (index < words.length - 1) {
			target.appendChild(document.createTextNode(' '));
		}
	});

	const groups = [];
	let currentGroup = [];
	let previousTop = null;

	tempWordSpans.forEach((span) => {
		const top = Math.round(span.offsetTop);
		if (previousTop === null || top === previousTop) {
			currentGroup.push(span.textContent);
		} else {
			groups.push(currentGroup);
			currentGroup = [span.textContent];
		}
		previousTop = top;
	});

	if (currentGroup.length > 0) {
		groups.push(currentGroup);
	}

	clearTarget(target);

	groups.forEach((groupWords, index) => {
		const line = document.createElement('span');
		line.className = 'underline-draw-line';
		line.style.setProperty('--underline-delay', `${index * delayStep}ms`);

		const inner = document.createElement('span');
		inner.className = 'underline-draw-line-inner';
		inner.textContent = groupWords.join(' ');

		line.appendChild(inner);
		target.appendChild(line);
	});

	target.dataset.underlineDrawReady = '1';
}

function restoreLineAnimationFlow(element) {
	const target = getAnimationTarget(element, 'wordRiseText');
	if (!target) return;

	const rawText = target.dataset.lineOriginalText || getAnimationText(target, 'wordRiseText');
	if (!rawText) return;

	target.textContent = rawText;
}

function writeSplitWords(target, text, className, delayStep = 55) {
	const words = text.split(' ');
	clearTarget(target);

	words.forEach((word, index) => {
		const span = document.createElement('span');
		span.className = className;
		span.style.transitionDelay = `${index * delayStep}ms`;
		span.textContent = word;
		target.appendChild(span);

		if (index < words.length - 1) {
			target.appendChild(document.createTextNode(' '));
		}
	});
}

// Replay the component text effects on hover/focus without observing them on scroll.
let teaserTitleAnimationsPrepared = false;
function prepareTeaserTitleAnimations() {
	if (teaserTitleAnimationsPrepared) return;
	teaserTitleAnimationsPrepared = true;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const active = new Map();
	const reset = (title) => {
		const animation = active.get(title);
		if (!animation) return;
		active.delete(title);
		title.classList.remove('animate-' + animation.name, 'in-view');
		title.textContent = title.dataset.text;
		title.style.minHeight = '';
		['wordRiseReady','charFadeSoftReady','lineRevealReady','staggerLinesReady','underlineDrawReady','lineOriginalText'].forEach(key => delete title.dataset[key]);
	};
	const start = (card) => {
		const title = card.querySelector('[data-teaser-title-animation]');
		if (!title || active.has(title) || motion.matches) return;
		const animation = title.dataset.teaserTitleAnimation;
		const run = {name: animation};
		active.set(title, run);
		setFixedHeight(title);
		title.classList.add('animate-' + animation);
		if (animation === 'word-rise') wordRiseEffect(title);
		if (animation === 'char-fade-soft') charFadeSoftEffect(title);
		if (animation === 'line-reveal' || animation === 'stagger-lines') lineAnimationEffect(title, animation);
		if (animation === 'underline-draw') underlineDrawEffect(title);
		// Flush the initial component state so its existing transitions can replay.
		title.getBoundingClientRect();
		requestAnimationFrame(() => {
			if (active.get(title) !== run) return;
			title.classList.add('in-view');
			if (animation === 'typewriter') typewriterEffect(title, () => {}, () => active.get(title) === run);
		});
	};
	const enter = (event) => {
		const card = event.target.closest?.('.content-teaser');
		if (card && !card.contains(event.relatedTarget)) start(card);
	};
	const leave = (event) => {
		const card = event.target.closest?.('.content-teaser');
		if (!card || card.contains(event.relatedTarget)) return;
		if (event.type === 'pointerout' && card.contains(document.activeElement)) return;
		if (event.type === 'focusout' && card.matches(':hover')) return;
		const title = card.querySelector('[data-teaser-title-animation]');
		if (title) reset(title);
	};
	document.addEventListener('pointerover', enter);
	document.addEventListener('pointerout', leave);
	document.addEventListener('focusin', enter);
	document.addEventListener('focusout', leave);
	motion.addEventListener('change', () => { if (motion.matches) [...active.keys()].forEach(reset); });
	window.addEventListener('resize', () => [...active.keys()].forEach(reset));
}
