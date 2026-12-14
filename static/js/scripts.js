
const content_dir = 'contents/'
const config_file = 'config.yml'

const allowedUrlProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
const configOnlyKeys = ['nav', 'sections', 'backgrounds', 'background-interval-ms', 'background-overlay'];

function stringifyValue(value) {
    return value == null ? '' : value.toString();
}

function decodeText(value) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = String(value);
    return textarea.value;
}

function setElementValue(element, value) {
    if (value && typeof value === 'object') {
        if ('text' in value) {
            element.textContent = decodeText(value.text);
        }
        if ('href' in value && element instanceof HTMLAnchorElement) {
            element.href = value.href;
        }
        return;
    }

    element.textContent = decodeText(value);
}

function renderNavigation(navItems) {
    const navbarItems = document.getElementById('navbar-items');
    if (!navbarItems || !Array.isArray(navItems)) {
        return;
    }

    navbarItems.replaceChildren();

    navItems.forEach((item) => {
        if (!item || !item.text || !item.href) {
            return;
        }

        const listItem = document.createElement('li');
        const link = document.createElement('a');

        listItem.className = 'nav-item';
        link.className = 'nav-link';
        link.href = item.href;
        link.textContent = decodeText(item.text);

        listItem.appendChild(link);
        navbarItems.appendChild(listItem);
    });
}

function normalizeSections(sections) {
    if (!Array.isArray(sections)) {
        return [];
    }

    return sections
        .map((section) => {
            if (typeof section === 'string' && section.trim() !== '') {
                return {
                    id: section,
                    nav: section.toUpperCase(),
                    href: '#' + section,
                };
            }

            if (!section || typeof section !== 'object' || !section.id) {
                return null;
            }

            return {
                id: section.id,
                nav: section.nav || section.text || section.id.toUpperCase(),
                title: section.title || section.heading || section.nav || section.text || section.id.toUpperCase(),
                subtitle: section.subtitle,
                icon: section.icon || '',
                href: section.href || '#' + section.id,
            };
        })
        .filter(Boolean);
}

function getNavigationItems(yml) {
    const sections = normalizeSections(yml.sections);
    if (sections.length > 0) {
        return sections.map((section) => ({
            text: section.nav,
            href: section.href,
        }));
    }

    return Array.isArray(yml.nav) ? yml.nav : [];
}

function activateScrollSpy() {
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            offset: 74,
        });
    }
}

function bindResponsiveNavbar() {
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );

    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });
}

function renderSections(sections) {
    const sectionsContainer = document.getElementById('sections');
    if (!sectionsContainer) {
        return;
    }

    sectionsContainer.replaceChildren();

    sections.forEach((section, index) => {
        const sectionElement = document.createElement('section');
        const container = document.createElement('div');
        const header = document.createElement('header');
        const title = document.createElement('h2');
        const body = document.createElement('div');

        sectionElement.id = section.id;
        sectionElement.className = [
            index % 2 === 0 ? 'bg-gradient-primary-to-secondary-light' : 'bg-gradient-primary-to-secondary-gray',
        ].join(' ');

        container.className = 'container';

        if (section.titleId) {
            title.id = section.titleId;
        }

        title.textContent = decodeText(section.title);
        if (section.subtitle) {
            const subtitle = document.createElement('span');
            subtitle.lang = 'zh-CN';
            subtitle.textContent = section.subtitle;
            title.appendChild(subtitle);
        }
        body.className = 'main-body';
        body.id = section.id + '-md';

        header.appendChild(title);
        container.appendChild(header);
        container.appendChild(body);
        sectionElement.appendChild(container);
        sectionsContainer.appendChild(sectionElement);
    });
}

function normalizeBackgrounds(backgrounds) {
    if (Array.isArray(backgrounds)) {
        return backgrounds.filter((background) => typeof background === 'string' && background.trim() !== '');
    }

    if (typeof backgrounds === 'string' && backgrounds.trim() !== '') {
        return [backgrounds];
    }

    return [];
}

function chooseInitialBackgroundIndex(backgroundCount) {
    if (!Number.isFinite(backgroundCount) || backgroundCount <= 1) {
        return 0;
    }

    return Math.floor(Math.random() * backgroundCount);
}

window.chooseInitialBackgroundIndex = chooseInitialBackgroundIndex;

function initBackgroundSlideshow(yml) {
    const backgrounds = normalizeBackgrounds(yml.backgrounds);
    const layers = [...document.querySelectorAll('.top-section-bg')];
    const interval = Number(yml['background-interval-ms']) || 7000;
    const overlay = Number(yml['background-overlay']);

    if (Number.isFinite(overlay)) {
        document.documentElement.style.setProperty('--top-section-overlay', Math.min(0.85, Math.max(0, overlay)));
    }

    if (backgrounds.length === 0 || layers.length === 0) {
        return;
    }

    let activeLayer = 0;
    let activeBackground = chooseInitialBackgroundIndex(backgrounds.length);

    layers[activeLayer].style.backgroundImage = `url("${backgrounds[activeBackground]}")`;

    if (backgrounds.length === 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    window.setInterval(() => {
        const nextLayer = activeLayer === 0 ? 1 : 0;
        activeBackground = (activeBackground + 1) % backgrounds.length;

        layers[nextLayer].style.backgroundImage = `url("${backgrounds[activeBackground]}")`;
        layers[nextLayer].classList.add('top-section-bg-active');
        layers[activeLayer].classList.remove('top-section-bg-active');
        activeLayer = nextLayer;
    }, Math.max(2500, interval));
}

function sanitizeMarkdownHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = html;

    template.content.querySelectorAll('script, style, iframe, object, embed, link, meta, base, form, input, button').forEach((node) => {
        node.remove();
    });

    template.content.querySelectorAll('*').forEach((node) => {
        [...node.attributes].forEach((attribute) => {
            const name = attribute.name.toLowerCase();
            const value = attribute.value.trim();

            if (name.startsWith('on')) {
                node.removeAttribute(attribute.name);
                return;
            }

            if (['href', 'src'].includes(name)) {
                try {
                    const url = new URL(value, window.location.href);
                    if (!allowedUrlProtocols.includes(url.protocol)) {
                        node.removeAttribute(attribute.name);
                    }
                } catch {
                    node.removeAttribute(attribute.name);
                }
            }
        });
    });

    return template.innerHTML;
}

async function typesetMath() {
    if (!/\\\(|\\\[|\$[^$]+\$/.test(document.querySelector('#sections').textContent)) return;
    window.MathJax = { startup: { typeset: false }, tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] } };
    const script = document.getElementById('MathJax-script');
    await new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = reject;
        script.src = script.dataset.src;
    });
    await MathJax.startup.promise;
    await MathJax.typesetPromise();
}

function loadConfig() {
    return fetch(content_dir + config_file)
        .then(response => response.text())
        .then(text => jsyaml.load(text) || {})
        .catch(error => {
            console.log(error);
            return {};
        });
}

function applyConfig(yml) {
    Object.keys(yml).forEach(key => {
        if (configOnlyKeys.includes(key)) {
            return;
        }

        const element = document.getElementById(key);
        const value = yml[key];

        if (!element) {
            console.log("Unknown id and value: " + key + "," + stringifyValue(value))
            return;
        }

        try {
            setElementValue(element, value);
        } catch {
            console.log("Invalid id and value: " + key + "," + stringifyValue(value))
        }
    });
}

function getConfiguredSections(yml) {
    const sections = normalizeSections(yml.sections);
    if (sections.length > 0) {
        return sections.map((section) => section.id);
    }

    return [...document.querySelectorAll('[id$="-md"]')].map((element) => {
        return element.id.replace(/-md$/, '');
    });
}

function loadMarkdownSection(name) {
    return fetch(content_dir + name + '.md')
        .then(response => {
            if (!response.ok) throw Error('Could not load ' + name);
            return response.text();
        })
        .then(markdown => {
            const target = document.getElementById(name + '-md');
            if (!target) {
                console.log("Unknown markdown section: " + name);
                return;
            }

            const html = sanitizeMarkdownHtml(marked.parse(markdown));
            target.innerHTML = html;
            target.querySelectorAll('a[href^="https://"]').forEach(link => {
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
            });
        })
        .catch(error => console.log(error));
}

function initCertificateTrack() {
    const track = document.getElementById('certificate-track');
    if (!track) return;
    const cards = [...track.querySelectorAll('a')];
    const controls = document.createElement('div');
    controls.className = 'rail-controls';
    controls.innerHTML = `
        <button aria-controls="certificate-track" aria-label="Previous certificate">←</button>
        <span aria-live="polite"></span>
        <button aria-controls="certificate-track" aria-label="Next certificate">→</button>`;
    track.closest('section').querySelector('header').append(controls);
    const [prev, next] = controls.querySelectorAll('button');
    const counter = controls.querySelector('span');
    // A card at either end cannot be centered beyond the scrollable range.
    const position = card => Math.max(0, Math.min(track.scrollWidth - track.clientWidth,
        card.offsetLeft + (card.offsetWidth - track.clientWidth) / 2));
    let current = 0;

    function refresh() {
        const distance = card => Math.abs(position(card) - track.scrollLeft);
        current = cards.reduce((best, card, i) => distance(card) < distance(cards[best]) ? i : best, 0);
        prev.disabled = current === 0;
        next.disabled = current === cards.length - 1;
        const label = (current + 1) + ' / ' + cards.length;
        if (counter.textContent !== label) counter.textContent = label;
    }
    function select(index) {
        const card = cards[index];
        if (card) track.scrollTo({ left: position(card), behavior: 'auto' });
    }
    prev.onclick = () => select(current - 1);
    next.onclick = () => select(current + 1);
    track.addEventListener('scroll', refresh, { passive: true });
    new ResizeObserver(refresh).observe(track);
    track.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            select(current + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });
    // Touchscreens and trackpads use native scrolling. Add click-and-drag for a mouse.
    let start, dragged = false;
    track.addEventListener('dragstart', event => event.preventDefault());
    track.addEventListener('pointerdown', event => {
        dragged = false;
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        start = { x: event.clientX, left: track.scrollLeft, index: current };
    });
    track.addEventListener('pointermove', event => {
        if (!start || !event.buttons) return;
        const dx = start.x - event.clientX;
        if (!dragged && Math.abs(dx) < 6) return;
        dragged = true;
        track.setPointerCapture(event.pointerId);
        track.classList.add('dragging');
        track.scrollLeft = start.left + dx;
    });
    function stop(event) {
        if (!start) return;
        if (dragged) {
            track.classList.remove('dragging');
            const dir = Math.sign(start.x - event.clientX);
            select(Math.min(cards.length - 1, Math.max(0, start.index + dir)));
        }
        start = null;
    }
    track.addEventListener('pointerup', stop);
    track.addEventListener('pointercancel', stop);
    track.addEventListener('click', event => {
        if (dragged && event.detail) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);
    refresh();
}

function initViewer() {
    const viewer = document.getElementById('viewer');
    if (!viewer.showModal) return;
    const image = viewer.querySelector('img');
    const caption = viewer.querySelector('#viewer-caption');
    const counter = viewer.querySelector('#viewer-index');
    let items, index;

    function show(i) {
        index = (i + items.length) % items.length;
        const link = items[index];
        const thumb = link.querySelector('img');
        image.classList.toggle('sideways', thumb.classList.contains('sideways'));
        image.alt = thumb.alt;
        image.src = link.href;
        caption.replaceChildren(...link.querySelector('figcaption').cloneNode(true).childNodes);
        counter.textContent = (index + 1) + ' / ' + items.length;
    }
    document.querySelectorAll('.certificate-track, .photo-grid').forEach(group => {
        group.addEventListener('click', event => {
            const link = event.target.closest('a');
            if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            items = [...group.querySelectorAll('a')];
            show(items.indexOf(link));
            viewer.showModal();
        });
    });
    viewer.querySelector('[data-close]').onclick = () => viewer.close();
    viewer.querySelectorAll('[data-step]').forEach(el => {
        el.onclick = () => show(index + Number(el.dataset.step));
    });
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') show(index - 1);
        if (event.key === 'ArrowRight') show(index + 1);
    });
    viewer.addEventListener('click', event => {
        if (event.target === viewer || event.target.classList.contains('viewer-image')) viewer.close();
    });
    let origin;
    viewer.addEventListener('touchstart', event => {
        origin = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    viewer.addEventListener('touchend', event => {
        if (!origin) return;
        const dx = event.changedTouches[0].clientX - origin.clientX;
        const dy = event.changedTouches[0].clientY - origin.clientY;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy))) show(index - Math.sign(dx));
        origin = null;
    }, {passive: true});
}

function markSiteReady() {
    document.body.classList.remove('site-loading');
    document.body.classList.add('site-ready');
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({behavior: 'instant'});
    activateScrollSpy();
}

window.addEventListener('DOMContentLoaded', event => {
    marked.use({ mangle: false, headerIds: false });

    loadConfig()
        .then((yml) => {
            applyConfig(yml);
            const sections = normalizeSections(yml.sections);

            renderNavigation(getNavigationItems(yml));
            renderSections(sections);
            initBackgroundSlideshow(yml);
            bindResponsiveNavbar();

            return Promise.all(getConfiguredSections(yml).map(loadMarkdownSection));
        })
        .then(() => {
            initCertificateTrack();
            initViewer();
            return typesetMath();
        })
        .catch(error => console.log(error))
        .finally(() => markSiteReady());

}); 
