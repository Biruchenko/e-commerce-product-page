import { initMenu } from './menu.js';
import { initCart } from './cart.js';
import { initSlider } from './gallery-slider.js';

initMenu();
initCart();
initSlider();

/* Header on scroll */
window.addEventListener('scroll', () => {
	document.querySelector('.header').classList.toggle('window-scroll', window.scrollY > 0);
});
