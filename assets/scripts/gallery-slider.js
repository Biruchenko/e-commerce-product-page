export function initSlider() {
	const thumbSlider = new Swiper('.thumb-slider', {
		spaceBetween: 32,
		slidesPerView: 4,
		freeMode: true,
		watchSlidesProgress: true,
	});
	const mainSlider = new Swiper('.main-slider', {
		loop: true,

		// Navigation arrows
		navigation: {
			nextEl: '.main-slider__button--next',
			prevEl: '.main-slider__button--prev',
		},
		thumbs: {
			swiper: thumbSlider,
		},
	});

	document.querySelector('.main-slider').addEventListener('keydown', e => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			openLightbox();
		}
	});

	let lightboxMainSlider = null;
	let lightboxThumbSlider = null;

	function openLightbox() {
		document.body.classList.add('no-scroll');
		document.body.setAttribute('aria-hidden', 'true');
		const mainSlider = document.querySelector('.main-slider');
		const startIndex = mainSlider.swiper.realIndex; // current position

		// 1. Build slide markup from existing images
		const images = Array.from(document.querySelectorAll('.main-slider__slide:not(.swiper-slide-duplicate) img'));
		const thumbImages = Array.from(document.querySelectorAll('.thumb-slider__slide img'));

		const sliderWrapper = document.querySelector('.lightbox__slider-wrapper');
		const thumbsWrapper = document.querySelector('.lightbox__thumbs-wrapper');

		sliderWrapper.innerHTML = '';
		thumbsWrapper.innerHTML = '';

		images.forEach((img, i) => {
			// Main slide
			const slide = document.createElement('div');
			slide.className = 'lightbox__slide object-fit swiper-slide';
			slide.innerHTML = `<img src="${img.src}" alt="${img.alt}" />`;
			sliderWrapper.appendChild(slide);

			// Thumb slide
			const thumb = document.createElement('div');
			thumb.className = 'lightbox__thumb object-fit swiper-slide';
			thumb.innerHTML = `<img src="${thumbImages[i].src}" alt="" />`;
			thumbsWrapper.appendChild(thumb);
		});

		// 2. Show the lightbox
		const lightbox = document.getElementById('lightbox');
		lightbox.classList.add('open');
		lightbox.setAttribute('aria-hidden', 'false');

		// 3. Initialize Swipers
		lightboxThumbSlider = new Swiper('.lightbox__thumbs', {
			slidesPerView: 4,
			freeMode: true,
			watchSlidesProgress: true,
			breakpoints: {
				320: {
					spaceBetween: 15,
				},
				768: {
					spaceBetween: 32,
				},
			},
		});

		lightboxMainSlider = new Swiper('.lightbox__slider', {
			loop: true,
			slidesPerView: 1,
			initialSlide: startIndex,
			navigation: {
				nextEl: '.lightbox__button--next',
				prevEl: '.lightbox__button--prev',
			},
			thumbs: {
				swiper: lightboxThumbSlider,
			},
			on: {
				// Keep thumb active state in sync
			},
		});

		// Store the trigger element to return focus later
		lightbox._triggerElement = document.activeElement;

		// Move focus into lightbox
		document.querySelector('.lightbox__close').focus();
		const focusableElements = lightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
		lightbox._focusableElements = focusableElements; // Store for trapFocus
		lightbox.addEventListener('keydown', trapLightboxFocus);
	}

	function trapLightboxFocus(e) {
		if (!lightbox.classList.contains('open')) return;

		if (e.key === 'Tab' && lightbox._focusableElements.length > 0) {
			const first = lightbox._focusableElements[0];
			const last = lightbox._focusableElements[lightbox._focusableElements.length - 1];

			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	}

	function closeLightbox() {
		document.body.classList.remove('no-scroll');
		document.body.setAttribute('aria-hidden', 'false');

		const lightbox = document.getElementById('lightbox');
		lightbox.classList.remove('open');
		lightbox.setAttribute('aria-hidden', 'true');

		// Sync back to main slider BEFORE destroying
		const mainSlider = document.querySelector('.main-slider').swiper;
		const lightboxIndex = lightboxMainSlider.realIndex;
		mainSlider.slideTo(lightboxIndex);

		if (lightbox._triggerElement && document.contains(lightbox._triggerElement)) {
			lightbox._triggerElement.focus();
		} else {
			// Fallback: focus back to the image that was clicked
			document.querySelector('.main-slider').focus();
		}

		// Clean up Swiper instances
		if (lightboxMainSlider) {
			lightboxMainSlider.destroy(true, true); // remove classes, events
			lightboxMainSlider = null;
		}
		if (lightboxThumbSlider) {
			lightboxThumbSlider.destroy(true, true);
			lightboxThumbSlider = null;
		}
		lightbox.removeEventListener('keydown', trapLightboxFocus);
	}

	// Click on main slider images to open
	document.querySelector('.main-slider').addEventListener('click', e => {
		if (e.target.tagName === 'IMG') {
			openLightbox();
		}
	});

	// Close button
	document.querySelector('.lightbox__close').addEventListener('click', closeLightbox);

	// Close on overlay click (not content click)
	document.querySelector('.lightbox__overlay').addEventListener('click', closeLightbox);

	// ESC key
	document.addEventListener('keydown', e => {
		if (e.key === 'Escape' && document.getElementById('lightbox').classList.contains('open')) {
			closeLightbox();
		}
	});
}
