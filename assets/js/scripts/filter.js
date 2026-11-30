import noUiSlider from 'nouislider';
import flatpickr from 'flatpickr/dist/flatpickr.js';
import rangePlugin from 'flatpickr/dist/plugins/rangePlugin.js';

export function filter(scrollToFilters) {
        const filterForm = document.querySelector('[data-filter-form]');
        const resultContainer = document.querySelector('#filter-results');
        const loadMoreBtn = document.querySelector('[data-load-more]');
        const loadMoreSentinel = document.querySelector('[data-load-more-sentinel]');
        const loadMoreControl = loadMoreBtn || loadMoreSentinel;

        if (!filterForm || !resultContainer) return;

        const disclosure = filterForm.querySelector('[data-filter-disclosure]');
        if (disclosure) {
            const desktop = window.matchMedia('(min-width: 768px)');
            const syncDisclosure = () => { disclosure.open = desktop.matches; };
            syncDisclosure();
            desktop.addEventListener('change', syncDisclosure);
        }

        const wcOrderSelect = filterForm.querySelector('select[name="orderby"]');
        const searchInput = filterForm.querySelector('input[name="s"]') || filterForm.querySelector('[data-filter-search]');
        const requireSearch = filterForm.hasAttribute('data-require-search');
        const i18n = window.blancoAjax?.i18n || {};
        const formatTranslation = (template, value) => String(template).replace(/%[ds]/, String(value));

	const debounce = (fn, delay) => {
		let timeout;
		return (...args) => {
			clearTimeout(timeout);
			timeout = setTimeout(() => fn(...args), delay);
		};
	};

	const serializeForm = (form) => {
                const data = new FormData();
                const grouped = {};

                form.querySelectorAll('input, select, textarea').forEach((el) => {
                        if (!el.name || el.disabled) return;

                        const rawName = el.name;
                        const isArray = rawName.endsWith('[]');
                        const name = rawName.replace(/\[\]$/, '');

                        if (el.type === 'checkbox') {
                                if (el.checked) {
                                        if (!grouped[name]) grouped[name] = [];
                                        grouped[name].push(el.value);
                                }
                        } else if (el.type === 'radio') {
                                if (el.checked) {
                                        grouped[name] = el.value;
                                }
                        } else if (el.tagName === 'SELECT' && el.multiple) {
                                if (!grouped[name]) grouped[name] = [];
                                Array.from(el.selectedOptions).forEach(opt => grouped[name].push(opt.value));
                        } else if (isArray) {
                                if (!grouped[name]) grouped[name] = [];
                                grouped[name].push(el.value);
                        } else {
                                grouped[name] = el.value;
                        }
                });

                if (!('post_type' in grouped)) {
                        grouped['post_type'] = form.dataset.postType || 'post';
                }

for (const key in grouped) {
const value = grouped[key];
if (Array.isArray(value)) {
value.forEach(v => data.append(`${key}[]`, v));
} else {
data.append(key, value);
}
}

data.append('action', filterForm.dataset.filterAction || 'blanco_filter');
if (window.blancoAjax && window.blancoAjax.nonce) {
data.append('nonce', window.blancoAjax.nonce);
}
if (window.blancoAjax?.lang) {
data.append('lang', window.blancoAjax.lang);
}
return data;
};

	const ajaxUrl = (typeof window.blancoAjax !== 'undefined' && window.blancoAjax.url) ?
		window.blancoAjax.url :
		'/wp-admin/admin-ajax.php';

        const updateBrowserUrlFromForm = () => {
                if (!window.history?.replaceState) {
                        return;
                }

                const syncTargets = Array.from(
                        filterForm.querySelectorAll(
                                '[data-filter-url-sync-enabled="true"][data-filter-name], [data-filter-url-sync-input="true"][data-filter-name]'
                        )
                );
                if (!syncTargets.length) {
                        return;
                }

                const pathFilter = syncTargets.find((el) => (el.dataset.filterUrlSyncMode || 'query') === 'path');
                const primaryFilter = pathFilter || syncTargets[0];
                const filterUrlPathField = pathFilter ? pathFilter.dataset.filterName : '';
                const filterUrlPathPrefix = (pathFilter?.dataset.filterUrlPathPrefix || '').replace(/^\/+|\/+$/g, '');
                const formBase = filterForm.dataset.filterUrlBase || '';
                const targetBase = primaryFilter.dataset.filterUrlBase || '';
                const fallbackBase = `${window.location.origin}${window.location.pathname.replace(/\/[^/]*\/?$/, '/')}`;
                const rawBase = (targetBase || formBase || fallbackBase);
                let filterUrlBase;
                try {
                        const parsedBase = new URL(rawBase, window.location.href);
                        // Always keep history updates same-origin.
                        filterUrlBase = (parsedBase.pathname || '/').replace(/\/+$/, '');
                } catch {
                        filterUrlBase = window.location.pathname.replace(/\/+$/, '');
                }

                const excluded = new Set([
                        'action',
                        'nonce',
                        'paged',
                        'posts_per_page',
                        'post_type',
                        'col_class',
                        'tease_template', 'configured_archive', 'archive_key'
                ]);
                const noSyncFields = new Set(
                        Array.from(filterForm.querySelectorAll('[data-filter-url-sync="false"][name]'))
                                .map((el) => (el.getAttribute('name') || '').replace(/\[\]$/, ''))
                                .filter(Boolean)
                );
                const params = new URLSearchParams();
                const keepEmptyName = syncTargets.find(el => 'filterUrlKeepEmpty' in el.dataset)?.name;
                let pathValue = '';
                const formData = new FormData(filterForm);

                for (const [rawKey, rawValue] of formData.entries()) {
                        const key = rawKey.replace(/\[\]$/, '');
                        const value = String(rawValue ?? '').trim();

                        if (!key || excluded.has(key) || noSyncFields.has(key) || (value === '' && rawKey !== keepEmptyName)) {
                                continue;
                        }

                        if (key === filterUrlPathField) {
                                if (!pathValue) {
                                        pathValue = value;
                                }
                                continue;
                        }

                        params.append(rawKey.endsWith('[]') ? `${key}[]` : key, value);
                }

                const baseUrl = filterUrlBase.replace(/\/+$/, '');
                let encodedPath = '';
                if (pathValue) {
                        encodedPath = filterUrlPathPrefix
                                ? `/${filterUrlPathPrefix}/${encodeURIComponent(pathValue)}`
                                : `/${encodeURIComponent(pathValue)}`;
                }
                const queryString = params.toString();
                const nextUrl = `${baseUrl}${encodedPath}/${queryString ? `?${queryString}` : ''}`;

                try {
                        window.history.replaceState({}, '', nextUrl);
                } catch {
                        // Never block filtering if history cannot be updated.
                }
        };

	let currentPage = Math.max(1, Number(filterForm.dataset.currentPage) || 1);
	let maxPages = Number(resultContainer.querySelector('[data-max-pages]')?.dataset.maxPages) || 1;
        let isLoading = false;
        let moreObserver;
        const observeMore = () => {
            if (!moreObserver) return;
            moreObserver.disconnect();
            if (currentPage < maxPages) moreObserver.observe(loadMoreSentinel);
        };
        let refreshActiveFilterChips = () => {};

        const toggleLoader = (show, append = false) => {
                const moreLoader = document.querySelector('[data-load-more-loader]');
                if (moreLoader) moreLoader.classList.toggle('d-none', !show || !append);
                if (append && loadMoreSentinel) return;
                const results = document.querySelector('#filter-results');
                const loader = document.querySelector('[data-filter-loader]');
                if (loader) loader.classList.toggle('d-none', !show);
                if (results) results.classList.toggle('loading', show);
        };

	const animateItems = () => {
		const items = resultContainer.querySelectorAll('.fade-in-item');
		items.forEach((item, index) => {
			item.classList.remove('visible'); // reset animatie
			setTimeout(() => {
				item.classList.add('visible');
			}, 40 * index);
		});
	};

        const updateEmptyOptions = () => {
                filterForm.querySelectorAll('[data-filter-name]').forEach(section => {
                        if (!section.querySelector('.filter-options-wrapper')) return;
                        const hideZero = section.dataset.hideZeroCounts === 'true';
                        const rows = Array.from(section.querySelectorAll('[data-filter-option], .filter-options-wrapper > .form-check')).reverse();
                        rows.forEach(row => {
                                const ownRow = row.matches('[data-filter-option]') ? row.querySelector(':scope > .form-check') : row;
                                const count = ownRow?.querySelector('[data-option-count]');
                                if (count) count.parentElement.hidden = hideZero && Number(count.textContent) === 0;
                                const selected = row.querySelector('input:checked');
                                const visibleChild = Array.from(row.querySelectorAll(':scope > .filter-branch-children > [data-filter-option]')).some(child => !child.hidden);
                                row.hidden = hideZero && !!count && Number(count.textContent) === 0 && !selected && !visibleChild;
                        });
                        section.hidden = !rows.some(row => !row.hidden);
                });
        };

        const syncHierarchySelection = (input) => {
                if (!input.checked) return;
                const node = input.closest('[data-filter-option]');
                if (!node) return;

                // A broad selection replaces every selection below it.
                node.querySelectorAll(':scope > .filter-branch-children input:checked').forEach(child => {
                        child.checked = false;
                });

                // A specific selection replaces its ancestors, keeping sibling choices.
                let ancestor = node.parentElement.closest('[data-filter-option]');
                while (ancestor) {
                        ancestor.querySelector(':scope > .form-check input').checked = false;
                        ancestor.querySelector(':scope > .filter-branch-children').hidden = false;
                        ancestor.querySelector('[data-filter-branch-toggle]').setAttribute('aria-expanded', 'true');
                        ancestor = ancestor.parentElement.closest('[data-filter-option]');
                }
        };

        filterForm.addEventListener('change', event => {
                if (event.target.matches('[data-filter-option] > .form-check input')) {
                        syncHierarchySelection(event.target);
                }
        });

        const initBranchToggles = () => {
                // For restored selections, a selected child takes precedence over its parent.
                Array.from(filterForm.querySelectorAll('[data-filter-option] > .form-check input:checked'))
                        .reverse().forEach(input => {
                                if (!input.checked) return;
                                let ancestor = input.closest('[data-filter-option]').parentElement.closest('[data-filter-option]');
                                while (ancestor) {
                                        ancestor.querySelector(':scope > .form-check input').checked = false;
                                        ancestor = ancestor.parentElement.closest('[data-filter-option]');
                                }
                        });
                filterForm.querySelectorAll('[data-filter-branch-toggle]').forEach(button => {
                        if (button.dataset.initialized) return;
                        const node = button.closest('[data-filter-option]');
                        const children = node.querySelector(':scope > .filter-branch-children');
                        const checkbox = node.querySelector(':scope > .form-check input');
                        const setExpanded = expanded => {
                                children.hidden = !expanded;
                                button.setAttribute('aria-expanded', String(expanded));
                        };
                        setExpanded(!!node.querySelector('input:checked'));
                        button.addEventListener('click', () => setExpanded(children.hidden));
                        checkbox.addEventListener('change', () => {
                                setExpanded(checkbox.checked || !!children.querySelector('input:checked'));
                        });
                        button.dataset.initialized = 'true';
                });
        };

        filterForm.addEventListener('reset', () => {
                filterForm.querySelectorAll('[data-filter-branch-toggle]').forEach(button => {
                        const node = button.closest('[data-filter-option]');
                        const children = node.querySelector(':scope > .filter-branch-children');
                        children.hidden = true;
                        button.setAttribute('aria-expanded', 'false');
                });
        });

        const initOptionToggles = () => {
                requestAnimationFrame(() => {
                        document.querySelectorAll('[data-limit-options]').forEach(wrapper => {
				const limit = parseInt(wrapper.dataset.limitOptions || 0, 10);
				const expandLabel = wrapper.dataset.expandLabel || i18n.showMore || 'Toon meer';
				const collapseLabel = wrapper.dataset.collapseLabel || i18n.showLess || 'Toon minder';

				const options = Array.from(wrapper.querySelectorAll(':scope > [data-filter-option], :scope > .form-check')).filter(option => !option.hidden);
				const toggleBtn = wrapper.querySelector('.filter-toggle-btn');

				if (!toggleBtn) return;
                                if (limit <= 0 || options.length <= limit) {
                                        options.forEach(option => { option.style.display = ''; });
                                        toggleBtn.classList.add('d-none');
                                        return;
                                }

				const setState = (isExpanded) => {
					wrapper.dataset.expanded = isExpanded ? 'true' : 'false';
					options.forEach((opt, index) => {
						opt.style.display = (isExpanded || index < limit) ? '' : 'none';
					});
					toggleBtn.textContent = isExpanded ? collapseLabel : expandLabel;
                                        toggleBtn.setAttribute('aria-expanded', String(isExpanded));
				};

				const expanded = wrapper.dataset.expanded === 'true';
				setState(expanded);

				toggleBtn.classList.remove('d-none');

				{
					toggleBtn.onclick = () => {
						const isExpanded = wrapper.dataset.expanded === 'true';
						setState(!isExpanded);
					};
					toggleBtn.dataset.initialized = 'true';
                                }
                        });
                });
        };

        const initFilterButtons = () => {
		document.querySelectorAll('.filter-buttons').forEach(group => {
			const hiddenInput = group.nextElementSibling;
			if (!hiddenInput || hiddenInput.type !== 'hidden') return;

			const buttons = group.querySelectorAll('[data-filter-button]');

			// Verwijder alle active eerst
			buttons.forEach(btn => { btn.classList.remove('active'); btn.setAttribute('aria-pressed','false'); });

			// Lees huidige waarde uit input
			let currentValue = hiddenInput.value || '';

			// Zoek knop met die waarde
			let activeBtn = Array.from(buttons).find(btn => btn.dataset.value === currentValue);

			// Als niks gevonden, neem de 'alle'-knop (lege value)
			if (!activeBtn) {
				activeBtn = Array.from(buttons).find(btn => btn.dataset.value === '');
				if (activeBtn) {
					hiddenInput.value = ''; // reset de waarde expliciet
				}
			}

			if (activeBtn) {
				activeBtn.classList.add('active'); activeBtn.setAttribute('aria-pressed','true');
			}

			// Event listeners
			buttons.forEach(btn => {
                if (btn.dataset.filterInitialized) return;
                btn.dataset.filterInitialized = '1';
				btn.addEventListener('click', () => {
					buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed','false'); });
					btn.classList.add('active'); btn.setAttribute('aria-pressed','true');
					hiddenInput.value = btn.dataset.value;
					filterForm.dispatchEvent(new Event('change', { bubbles: true }));
				});
			});
		});
	};

        const initActiveFilterChips = () => {
                const chipContainers = Array.from(filterForm.querySelectorAll('[data-active-filter-chips]'));
                if (!chipContainers.length) {
                        return () => {};
                }

                const escapeSelector = (value) => {
                        if (window.CSS && typeof window.CSS.escape === 'function') {
                                return window.CSS.escape(value);
                        }
                        return value.replace(/([ #;?%&,.+*~':"!^$[\]()=>|/@])/g, '\\$1');
                };

                const normalizeText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

                const findFilterLabel = (name, fallback = '') => {
                        const wrapper = filterForm.querySelector(`[data-filter-name="${escapeSelector(name)}"]`);
                        const labelEl = wrapper?.querySelector('.form-label');
                        const label = normalizeText(labelEl?.textContent || fallback || name);
                        return label || name;
                };

                const removeOptionCountText = (label) => normalizeText(label).replace(/\(\d+\)$/, '').trim();

                const getInputLabel = (input) => removeOptionCountText(
                        input.labels?.[0]?.textContent || input.closest('label')?.textContent || input.value
                );

                const getButtonLabel = (group, value) => {
                        const btn = Array.from(group.querySelectorAll('[data-filter-button]')).find(
                                (button) => button.dataset.value === value
                        );
                        return removeOptionCountText(btn?.textContent || value);
                };

                const setInputValue = (input, value) => {
                        if (!input) return;
                        input.value = value;
                        if (input._flatpickr) {
                                if (value) {
                                        input._flatpickr.setDate(value, false);
                                } else {
                                        input._flatpickr.clear();
                                }
                        }
                };

                const buildChips = () => {
                        const chips = [];
                        const processedNames = new Set();
                        const excludeFilters = new Set(
                                (chipContainers[0].dataset.excludeFilters || '')
                                        .split(',')
                                        .map((name) => normalizeText(name).replace(/[^a-z0-9_-]/gi, '').toLowerCase())
                                        .filter(Boolean)
                        );
                        const isExcluded = (name) => {
                                const normalized = normalizeText(name).replace(/[^a-z0-9_-]/gi, '').toLowerCase();
                                return excludeFilters.has(normalized);
                        };

                        filterForm.querySelectorAll('[data-filter-name]').forEach((wrapper) => {
                                const name = wrapper.dataset.filterName;
                                if (!name || processedNames.has(name)) return;
                                processedNames.add(name);

                                if (['sort', 'orderby', 'order'].includes(name)) {
                                        return;
                                }
                                if (isExcluded(name)) {
                                        return;
                                }

                                const label = findFilterLabel(name);
                                const checkboxInputs = Array.from(wrapper.querySelectorAll(`input[type="checkbox"][name="${escapeSelector(name)}[]"]`));
                                const radioInputs = Array.from(wrapper.querySelectorAll(`input[type="radio"][name="${escapeSelector(name)}"]`));
                                const selectInput = wrapper.querySelector(`select[name="${escapeSelector(name)}"]`);
                                const hiddenInput = wrapper.querySelector(`input[type="hidden"][name="${escapeSelector(name)}"]`);
                                const textInput = wrapper.querySelector(`input[name="${escapeSelector(name)}"]:not([type="hidden"]):not([type="radio"]):not([type="checkbox"])`);
                                const minInput = wrapper.querySelector(`input[name="min_${escapeSelector(name)}"]`);
                                const maxInput = wrapper.querySelector(`input[name="max_${escapeSelector(name)}"]`);
                                const fromInput = wrapper.querySelector(`input[name="from_${escapeSelector(name)}"]`);
                                const toInput = wrapper.querySelector(`input[name="to_${escapeSelector(name)}"]`);
                                const buttonGroup = wrapper.querySelector('.filter-buttons');

                                if (minInput || maxInput) {
                                        const currentMin = normalizeText(minInput?.value || '');
                                        const currentMax = normalizeText(maxInput?.value || '');
                                        const defaultMin = normalizeText(minInput?.dataset.filterDefaultValue || '');
                                        const defaultMax = normalizeText(maxInput?.dataset.filterDefaultValue || '');
                                        if (currentMin === defaultMin && currentMax === defaultMax) {
                                                return;
                                        }
                                        chips.push({
                                                id: `range:${name}`,
                                                text: `${label}: ${currentMin} - ${currentMax}`,
                                                remove: () => {
                                                        setInputValue(minInput, defaultMin);
                                                        setInputValue(maxInput, defaultMax);
                                                        const slider = wrapper.querySelector('[data-slider]');
                                                        if (slider?.noUiSlider) {
                                                                slider.noUiSlider.set([defaultMin, defaultMax]);
                                                        }
                                                }
                                        });
                                        return;
                                }

                                if (fromInput || toInput) {
                                        const currentFrom = normalizeText(fromInput?.value || '');
                                        const currentTo = normalizeText(toInput?.value || '');
                                        const defaultFrom = normalizeText(fromInput?.dataset.filterDefaultValue || '');
                                        const defaultTo = normalizeText(toInput?.dataset.filterDefaultValue || '');
                                        if (currentFrom === defaultFrom && currentTo === defaultTo) {
                                                return;
                                        }
                                        chips.push({
                                                id: `date-range:${name}`,
                                                text: `${label}: ${currentFrom} - ${currentTo}`,
                                                remove: () => {
                                                        setInputValue(fromInput, defaultFrom);
                                                        setInputValue(toInput, defaultTo);
                                                        if (fromInput?._flatpickr) {
                                                                fromInput._flatpickr.setDate([defaultFrom, defaultTo].filter(Boolean), false);
                                                        }
                                                }
                                        });
                                        return;
                                }

                                if (checkboxInputs.length) {
                                        checkboxInputs.forEach((input) => {
                                                if (!input.checked) return;
                                                const optionLabel = getInputLabel(input);
                                                chips.push({
                                                        id: `checkbox:${name}:${input.value}`,
                                                        text: `${label}: ${optionLabel}`,
                                                        remove: () => {
                                                                input.checked = false;
                                                        }
                                                });
                                        });
                                        return;
                                }

                                if (radioInputs.length) {
                                        const checked = radioInputs.find((input) => input.checked && normalizeText(input.value) !== '');
                                        if (!checked) return;
                                        const optionLabel = getInputLabel(checked);
                                        chips.push({
                                                id: `radio:${name}:${checked.value}`,
                                                text: `${label}: ${optionLabel}`,
                                                remove: () => {
                                                        checked.checked = false;
                                                }
                                        });
                                        return;
                                }

                                if (selectInput) {
                                        const selectedValue = normalizeText(selectInput.value || '');
                                        if (!selectedValue) return;
                                        const selectedOption = selectInput.options[selectInput.selectedIndex];
                                        const optionLabel = removeOptionCountText(selectedOption?.textContent || selectedValue);
                                        chips.push({
                                                id: `select:${name}:${selectedValue}`,
                                                text: `${label}: ${optionLabel}`,
                                                remove: () => {
                                                        selectInput.value = '';
                                                }
                                        });
                                        return;
                                }

                                if (buttonGroup && hiddenInput) {
                                        const selectedValue = normalizeText(hiddenInput.value || '');
                                        if (!selectedValue) return;
                                        chips.push({
                                                id: `button:${name}:${selectedValue}`,
                                                text: `${label}: ${getButtonLabel(buttonGroup, selectedValue)}`,
                                                remove: () => {
                                                        hiddenInput.value = '';
                                                        buttonGroup.querySelectorAll('[data-filter-button]').forEach((button) => {
                                                                button.classList.toggle('active', (button.dataset.value || '') === '');
                                                        });
                                                }
                                        });
                                        return;
                                }

                                if (textInput) {
                                        const currentValue = normalizeText(textInput.value || '');
                                        const defaultValue = normalizeText(textInput.dataset.filterDefaultValue || '');
                                        if (!currentValue || currentValue === defaultValue) return;
                                        chips.push({
                                                id: `text:${name}`,
                                                text: `${label}: ${currentValue}`,
                                                remove: () => {
                                                        setInputValue(textInput, defaultValue);
                                                }
                                        });
                                }
                        });

                        const searchInputInForm = filterForm.querySelector('input[name="s"]');
                        if (searchInputInForm && !processedNames.has('s') && !isExcluded('s')) {
                                const searchValue = normalizeText(searchInputInForm.value || '');
                                if (searchValue) {
                                        const searchLabel = chipContainers[0].dataset.searchLabel || i18n.searchTerm || 'Zoekterm';
                                        chips.push({
                                                id: 'search:s',
                                                text: `${searchLabel}: ${searchValue}`,
                                                remove: () => {
                                                        searchInputInForm.value = '';
                                                }
                                        });
                                }
                        }

                        return chips;
                };

                const renderChips = () => {
                        const chips = buildChips();

                        chipContainers.forEach((container) => {
                                const list = container.querySelector('[data-active-filter-chip-list]');
                                const clearBtn = container.querySelector('[data-active-filter-clear]');
                                const toggleBtn = container.querySelector('[data-active-filter-toggle]');
                                const countEl = container.querySelector('[data-active-filter-count]');
                                if (!list || !clearBtn || !toggleBtn) return;

                                list.innerHTML = '';

                                if (!chips.length) {
                                        container.classList.add('d-none');
                                        clearBtn.classList.add('d-none');
                                        toggleBtn.classList.add('d-none');
                                        if (countEl) countEl.textContent = '';
                                        return;
                                }

                                container.classList.remove('d-none');

                                const maxVisible = Math.max(1, parseInt(container.dataset.maxVisible || '6', 10));
                                const showClearAll = container.dataset.showClearAll !== 'false';
                                const showCount = container.dataset.showCount !== 'false';
                                const showMoreLabel = container.dataset.showMoreLabel || i18n.moreCount || '+%d meer';
                                const showLessLabel = container.dataset.showLessLabel || i18n.showLess || 'Toon minder';
                                const clearAllLabel = container.dataset.clearAllLabel || i18n.clearAll || 'Wis alles';
                                const chipClass = normalizeText(container.dataset.chipClass || 'btn btn-sm btn-outline-dark');

                                let expanded = container.dataset.expanded === 'true';
                                if (chips.length <= maxVisible) {
                                        expanded = false;
                                        container.dataset.expanded = 'false';
                                }

                                const visibleChips = expanded ? chips : chips.slice(0, maxVisible);

                                visibleChips.forEach((chip) => {
                                        const item = document.createElement('button');
                                        item.type = 'button';
                                        item.className = `active-filter-chip ${chipClass}`.trim();
                                        item.dataset.chipId = chip.id;
                                        item.setAttribute(
                                                'aria-label',
                                                formatTranslation(i18n.removeFilter || 'Verwijder filter %s', chip.text)
                                        );
                                        item.innerHTML = '<span></span><span class="active-filter-chip__close" aria-hidden="true">&times;</span>';
                                        item.firstElementChild.textContent = chip.text;
                                        item.addEventListener('click', () => {
                                                chip.remove();
                                                renderChips();
                                                filterForm.dispatchEvent(new Event('change', { bubbles: true }));
                                        });
                                        list.appendChild(item);
                                });

                                if (showCount && countEl) {
                                        countEl.textContent = formatTranslation(
                                                i18n.activeFiltersCount || '%d actieve filters',
                                                chips.length
                                        );
                                } else if (countEl) {
                                        countEl.textContent = '';
                                }

                                if (showClearAll) {
                                        clearBtn.textContent = clearAllLabel;
                                        clearBtn.classList.toggle('d-none', chips.length === 0);
                                } else {
                                        clearBtn.classList.add('d-none');
                                }

                                if (chips.length > maxVisible) {
                                        const hiddenCount = chips.length - maxVisible;
                                        toggleBtn.classList.remove('d-none');
                                        toggleBtn.textContent = expanded
                                                ? showLessLabel
                                                : showMoreLabel.replace('%d', String(hiddenCount));
                                        toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                                } else {
                                        toggleBtn.classList.add('d-none');
                                }
                        });
                };

                chipContainers.forEach((container) => {
                        const clearBtn = container.querySelector('[data-active-filter-clear]');
                        const toggleBtn = container.querySelector('[data-active-filter-toggle]');

                        if (clearBtn && !clearBtn.dataset.initialized) {
                                clearBtn.addEventListener('click', () => {
                                        const resetButton = filterForm.querySelector('[data-filter-reset]');
                                        if (resetButton) {
                                                resetButton.click();
                                        } else {
                                                filterForm.reset();
                                                buildChips().forEach(chip => chip.remove());
                                                filterForm.dispatchEvent(new Event('change', { bubbles: true }));
                                        }
                                });
                                clearBtn.dataset.initialized = 'true';
                        }

                        if (toggleBtn && !toggleBtn.dataset.initialized) {
                                toggleBtn.addEventListener('click', () => {
                                        const expanded = container.dataset.expanded === 'true';
                                        container.dataset.expanded = expanded ? 'false' : 'true';
                                        renderChips();
                                });
                                toggleBtn.dataset.initialized = 'true';
                        }
                });

                renderChips();
                return renderChips;
        };

	// Flatpickr initialiseren op datumvelden
	// Gebruik data-date-picker voor een enkel veld of
	// data-date-range-start="key" en data-date-range-end="key" voor een van/tot range
	const initDatePickers = () => {
		document.querySelectorAll('[data-date-picker]').forEach(el => {
			if (el._flatpickr) return;
			const format = el.dataset.dateFormat || 'd-m-Y';
			flatpickr(el, {
				dateFormat: format,
				onChange: () => el.dispatchEvent(new Event('change', { bubbles: true }))
			});
		});

		document.querySelectorAll('[data-date-range-start]').forEach(startEl => {
			if (startEl._flatpickr) return;
			const key = startEl.dataset.dateRangeStart;
			const endEl = document.querySelector(`[data-date-range-end="${key}"]`);
			const format = startEl.dataset.dateFormat || 'd-m-Y';
			flatpickr(startEl, {
				dateFormat: format,
				plugins: endEl ? [new rangePlugin({ input: endEl })] : [],
				onChange: () => {
					startEl.dispatchEvent(new Event('change', { bubbles: true }));
					if (endEl) endEl.dispatchEvent(new Event('change', { bubbles: true }));
				}
			});
		});
	};

	const initSliders = () => {
		document.querySelectorAll('[data-slider]').forEach(sliderEl => {
			if (sliderEl.classList.contains('noUi-target')) return;

			const min = parseFloat(sliderEl.dataset.min);
			const max = parseFloat(sliderEl.dataset.max);
			const parent = sliderEl.closest('.range-wrapper') || sliderEl.parentElement;

			if (!parent) return;

			const inputMin = parent.querySelector(`input[name^="min_"]`);
			const inputMax = parent.querySelector(`input[name^="max_"]`);

			const startMin = parseFloat(inputMin?.value || min);
			const startMax = parseFloat(inputMax?.value || max);

			noUiSlider.create(sliderEl, {
				start: [startMin, startMax],
				connect: true,
				range: { min, max },
				step: 1,
				tooltips: false,
				format: {
					to: value => Math.round(value),
					from: value => parseFloat(value)
				}
			});

			sliderEl.noUiSlider.on('update', (values) => {
				if (inputMin) inputMin.value = Math.round(values[0]);
				if (inputMax) inputMax.value = Math.round(values[1]);
			});

			sliderEl.noUiSlider.on('change', () => {
				filterForm.dispatchEvent(new Event('change', { bubbles: true }));
			});

			[inputMin, inputMax].forEach(input => {
				input.addEventListener('change', () => {
					const newMin = parseFloat(inputMin.value) || min;
					const newMax = parseFloat(inputMax.value) || max;
					sliderEl.noUiSlider.set([newMin, newMax]);
				});
			});
		});
	};

        let activeRequest = 0;
        let filterAbortController;
        filterForm.addEventListener('submit', event => {
            event.preventDefault();
            filterForm.dispatchEvent(new Event('change', {bubbles:true}));
        });
        const fetchFilteredResults = (append = false) => {
                const requestNumber = ++activeRequest;
                filterAbortController?.abort();
                filterAbortController = new AbortController();

                if (requireSearch && searchInput && searchInput.value.trim() === '') {

                        if (!append) {
                                const prompt = i18n.searchPrompt || 'Voer een zoekterm in om resultaten te zien.';
                                resultContainer.replaceChildren();
                                const promptElement = document.createElement('p');
                                promptElement.className = 'text-muted';
                                promptElement.textContent = prompt;
                                resultContainer.appendChild(promptElement);
                                if (loadMoreControl) loadMoreControl.classList.add('d-none');
                        }
                        return;
                }

                const requestedPage = append ? currentPage + 1 : currentPage;
                let succeeded = false;
                isLoading = true;
                if (loadMoreBtn) loadMoreBtn.disabled = true;
                moreObserver?.disconnect();
                const data = serializeForm(filterForm);
                const colClassField = filterForm.querySelector('input[name="col_class"]');
                if (colClassField) {
                        data.set('col_class', colClassField.value);
                }
                const teaseTemplateField = filterForm.querySelector('input[name="tease_template"]');
                if (teaseTemplateField) {
                        data.set('tease_template', teaseTemplateField.value);
                }
                if (wcOrderSelect) {
                        const selected = wcOrderSelect.options[wcOrderSelect.selectedIndex];
                        if (selected && selected.dataset.order) {
                                data.set('order', selected.dataset.order);
                        } else {
                                data.delete('order');
                        }
                }
                data.append('paged', requestedPage);

		toggleLoader(true, append);

		return fetch(ajaxUrl, {
				method: 'POST',
				body: data,
                signal: filterAbortController.signal
			})
			.then(res => { if (!res.ok) throw new Error('Filter request failed'); return res.text(); })
			.then(html => {
                if (requestNumber !== activeRequest) return;
                currentPage = requestedPage;
				toggleLoader(false, append);

                                if (!append) {
                                        updateBrowserUrlFromForm();
                                    if (filterForm.querySelector('[name="configured_archive"]')) { const url = new URL(location.href); if (currentPage > 1) url.searchParams.set('results_page', String(currentPage)); else url.searchParams.delete('results_page'); history.replaceState(null, '', url); }
                                }

                const el = document.createElement('div');
                el.innerHTML = html;
                if (append && filterForm.querySelector('[name="configured_archive"]')) {
                    resultContainer.querySelector('[data-content-results]').append(...el.querySelector('[data-content-results]').children);
                } else if (append) {
                                resultContainer.insertAdjacentHTML('beforeend', html);
                        } else {
                                resultContainer.innerHTML = html;
                                animateItems();
                        }

                        document.dispatchEvent(new CustomEvent('blanco:results-updated', {detail: {root: resultContainer}}));
                        initSliders();
                        initDatePickers();
                        initOptionToggles();
                        initFilterButtons();




				// ⛳️ Aantal pagina's bepalen voor "Laad meer"
				const maxPagesEl = el.querySelector('[data-max-pages]');
				maxPages = maxPagesEl ? parseInt(maxPagesEl.dataset.maxPages || 1, 10) : 1;
				if (loadMoreControl) {
					loadMoreControl.classList.toggle('d-none', currentPage >= maxPages);
				}

				// ✅ Externe result count bijwerken zonder te crashen
				const ajaxResultCount = el.querySelector('[data-filter-result-count], #result-count');
				const externalResultCount = document.querySelector('[data-result-count]');
				if (ajaxResultCount && externalResultCount) {
					externalResultCount.textContent = ajaxResultCount.textContent;
				}

				// 🔢 Update option counts for filters
                                const optionCountsEl = el.querySelector('[data-option-counts]');
                                if (optionCountsEl) {
                                        let counts = {};
                                        try {
                                                counts = JSON.parse(optionCountsEl.dataset.optionCounts || '{}');
                                        } catch {
                                                counts = {};
                                        }
                                        if (Object.keys(counts).length) {
                                                filterForm.querySelectorAll('[data-option-count]').forEach(target => {
                                                        const [filterName, val] = target.dataset.optionCount.split(':');
                                                        const count = counts?.[filterName]?.[val] ?? 0;
                                                        target.textContent = count;
                                                });
                                        }
                                }
                                updateEmptyOptions();
                                initOptionToggles();
                                refreshActiveFilterChips();
                                succeeded = true;
                        }).catch(error => {
                            if (error.name === 'AbortError' || requestNumber !== activeRequest) return;
                            toggleLoader(false, append);
                            const count = document.querySelector('[data-result-count]');
                            if (count) count.textContent = 'Laden mislukt. Probeer het opnieuw.';
                            if (append && loadMoreBtn) loadMoreBtn.classList.remove('d-none');
                        }).finally(() => {
                            if (requestNumber !== activeRequest) return;
                            isLoading = false;
                            if (loadMoreBtn) loadMoreBtn.disabled = false;
                            if (succeeded) observeMore();
                        });
        };

        resultContainer.addEventListener('click', event => {
            const link = event.target.closest('[data-filter-pagination] a');
            if (!link) return;
            event.preventDefault();
            currentPage = Math.max(1, Number(new URL(link.href).searchParams.get('results_page')) || 1);
            fetchFilteredResults(false);
        });

        filterForm.querySelectorAll('[data-filter-clear-radio]').forEach(link => {
            link.addEventListener('click', event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                const all = link.closest('fieldset')?.querySelector('input[type="radio"][value=""]');
                if (!all) return;
                event.preventDefault();
                all.focus({ preventScroll: true });
                all.click();
            });
        });

	const applyFilterChange = debounce(() => {
		currentPage = 1;
		if (loadMoreControl) loadMoreControl.classList.add('d-none');
                updateBrowserUrlFromForm();
                refreshActiveFilterChips();
                scrollToFilters?.(filterForm);
		fetchFilteredResults(false);
	}, 300);
        filterForm.addEventListener('change', event => {
                // Search already responds to input. Leaving the field must not replace the results again.
                if (event.target === searchInput && event.isTrusted) return;
                applyFilterChange();
        });

        if (searchInput) {
                searchInput.addEventListener('input', debounce(() => {
                        currentPage = 1;
                        if (loadMoreControl) loadMoreControl.classList.add('d-none');
                        refreshActiveFilterChips();
                        scrollToFilters?.(filterForm);
                        fetchFilteredResults(false);
                }, 400));

                searchInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' && !searchInput.hasAttribute('data-filter-search')) e.preventDefault();
                });
        }

        if (loadMoreControl) {
                const loadNextPage = () => {
                    if (isLoading || currentPage >= maxPages) return;
                    fetchFilteredResults(true);
                };
                if (loadMoreBtn) loadMoreBtn.addEventListener('click', loadNextPage);
                if (filterForm.dataset.loadMode === 'auto') {
                    moreObserver = new IntersectionObserver(entries => {
                        if (entries.some(entry => entry.isIntersecting)) loadNextPage();
                    }, { rootMargin: '0px 0px 200px 0px' });
                    observeMore();
                }
        }

	const resetBtn = filterForm.querySelector('[data-filter-reset]');
	if (resetBtn) {
		resetBtn.addEventListener('click', event => {
            event.preventDefault();
			currentPage = 1;
			if (loadMoreControl) loadMoreControl.classList.add('d-none');

			filterForm.reset();
            filterForm.querySelectorAll('[data-filter-name] select').forEach(el => { el.selectedIndex = 0; });
            filterForm.querySelectorAll('[data-filter-name] input[type=checkbox], [data-filter-name] input[type=radio]').forEach(el => { el.checked = false; });

			// Reset expliciet de hidden inputs van button-filters
			document.querySelectorAll('.filter-buttons').forEach(group => {
				const hiddenInput = group.nextElementSibling;
				if (hiddenInput && hiddenInput.type === 'hidden') {
					hiddenInput.value = ''; // leegmaken = 'Alles'
				}
			});

			// Init opnieuw zodat juiste knop actief is
			initFilterButtons();

			// Reset sliders visueel én de bijbehorende inputvelden
			document.querySelectorAll('[data-slider]').forEach(sliderEl => {
				const min = parseFloat(sliderEl.dataset.min);
				const max = parseFloat(sliderEl.dataset.max);

				const parent = sliderEl.closest('.range-wrapper') || sliderEl.parentElement;
				const inputMin = parent.querySelector(`input[name^="min_"]`);
				const inputMax = parent.querySelector(`input[name^="max_"]`);

				if (inputMin) inputMin.value = min;
				if (inputMax) inputMax.value = max;

				if (sliderEl.noUiSlider) {
					sliderEl.noUiSlider.set([min, max]);
				}
			});

			// Reset date pickers naar oorspronkelijke waardes
			filterForm.querySelectorAll('[data-date-range-start]').forEach(startEl => {
				const key = startEl.dataset.dateRangeStart;
				const endEl = filterForm.querySelector(`[data-date-range-end="${key}"]`);
				if (startEl._flatpickr) {
					const dates = [];
					if (startEl.value) dates.push(startEl.value);
					if (endEl && endEl.value) dates.push(endEl.value);
					if (dates.length) {
						startEl._flatpickr.setDate(dates, false);
					} else {
						startEl._flatpickr.clear();
					}
				}
			});
			filterForm.querySelectorAll('[data-date-picker]').forEach(el => {
				if (el.dataset.dateRangeStart || el.dataset.dateRangeEnd) return;
				if (el._flatpickr) {
					el._flatpickr.setDate(el.value || null, false);
				}
			});

                        // Reset zoekveld expliciet (om debounce goed te triggeren)
                        if (searchInput) searchInput.value = '';

                        if (wcOrderSelect) {
                                wcOrderSelect.selectedIndex = 0;
                        }

                        // Resultaten verversen
                        refreshActiveFilterChips();
                        scrollToFilters?.(filterForm);
                        fetchFilteredResults(false);
                });
        }

        initSliders();
        initDatePickers();
        initOptionToggles();
        initFilterButtons();
        initBranchToggles();
        updateEmptyOptions();
        refreshActiveFilterChips = initActiveFilterChips();
        refreshActiveFilterChips();
}
