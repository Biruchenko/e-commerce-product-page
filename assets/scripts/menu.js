export function initMenu() {
	/* Menu burger */
	const menuBtn = document.querySelector('.header__btn-menu');
	const menuBody = document.querySelector('.menu__body');
	const menuOverlay = document.querySelector('.menu__overlay');
	const menuList = document.querySelector('.menu__list');
	const menuLinks = menuList.querySelectorAll('.menu__link');

	if (menuBtn) {
		menuBtn.addEventListener('click', () => {
			toggleMenu();
		});
	}

	if (menuOverlay) {
		menuOverlay.addEventListener('click', toggleMenu);
	}

	document.addEventListener('keydown', e => {
		if (e.key === 'Escape' && menuBtn.classList.contains('open')) {
			toggleMenu();
		}
	});

	menuBody.addEventListener('keydown', trapFocus);

	function trapFocus(e) {
		if (!menuBody.classList.contains('open')) return;

		if (e.key === 'Tab') {
			const firstFocusable = menuLinks[0];
			const lastFocusable = menuLinks[menuLinks.length - 1];

			// Also consider the menu button
			const allFocusables = [menuBtn, ...menuLinks];
			const first = allFocusables[0];
			const last = allFocusables[allFocusables.length - 1];

			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	}

	function toggleMenu() {
		menuBody.classList.toggle('open');
		menuOverlay.classList.toggle('open');
		menuBtn.classList.toggle('open');
		if (menuBtn.classList.contains('open')) {
			menuBtn.setAttribute('aria-expanded', true);
			menuBtn.setAttribute('aria-label', 'Close navigation menu');
			menuList.querySelector('.menu__link').focus();
		} else {
			menuBtn.setAttribute('aria-expanded', false);
			menuBtn.setAttribute('aria-label', 'Open navigation menu');
			menuBtn.focus();
		}
		document.body.classList.toggle('no-scroll', menuBtn.classList.contains('open'));
		menuBody.setAttribute('aria-hidden', !menuBody.classList.contains('open'));
	}
}
