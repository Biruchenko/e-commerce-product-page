export function initCart() {
	/* Add to cart counter */
	// 1. Select the container elements
	const quantityInput = document.getElementById('quantityValue');
	const decreaseBtn = document.getElementById('decreaseBtn');
	const increaseBtn = document.getElementById('increaseBtn');

	if (!quantityInput) return;

	// 2. Read the limits dynamically from your HTML attributes
	const minLimit = parseInt(quantityInput.getAttribute('min')) || 1;
	const maxLimit = parseInt(quantityInput.getAttribute('max')) || 99;

	// 3. Handle the Increase button click
	increaseBtn.addEventListener('click', () => {
		let currentValue = parseInt(quantityInput.value) || 0;
		if (currentValue < maxLimit) {
			quantityInput.value = currentValue + 1;
		}
	});

	// 4. Handle the Decrease button click
	decreaseBtn.addEventListener('click', () => {
		let currentValue = parseInt(quantityInput.value) || 0;
		if (currentValue > minLimit) {
			quantityInput.value = currentValue - 1;
		}
	});

	// 5. Handle manual typing to prevent users from typing invalid numbers
	quantityInput.addEventListener('input', () => {
		let currentValue = parseInt(quantityInput.value);
		if (isNaN(currentValue)) {
			quantityInput.value = minLimit;
			return;
		}
		if (currentValue > maxLimit) {
			quantityInput.value = maxLimit;
		}
	});

	quantityInput.addEventListener('change', () => {
		let currentValue = parseInt(quantityInput.value);

		if (isNaN(currentValue) || currentValue < minLimit) {
			quantityInput.value = minLimit;
		} else if (currentValue > maxLimit) {
			quantityInput.value = maxLimit;
		}
	});

	/* Add to cart body */

	let cart = JSON.parse(localStorage.getItem('cart')) || [];
	const cartBody = document.querySelector('.cart__body');
	const cartTriggerBtn = document.getElementById('cartTrigger');
	const cartItemsContainer = document.getElementById('cart-items-container');
	const cartTotalElement = document.getElementById('cart-total-price');
	const cartCountElement = document.getElementById('cart-count');
	const cartFooter = document.querySelector('.cart__footer');

	// open/close cart__body
	let lastFocusedElement = null;
	cartTriggerBtn.addEventListener('click', () => {
		cartBody.classList.contains('open') ? closeCart() : openCart();
	});

	function openCart() {
		cartBody.classList.add('open');
		cartBody.setAttribute('aria-hidden', 'false');
		cartTriggerBtn.setAttribute('aria-expanded', 'true');
		lastFocusedElement = document.activeElement;
		const firstFocusable = cartBody.querySelector('button, [href]');
		if (firstFocusable) firstFocusable.focus();
	}

	function closeCart() {
		cartBody.classList.remove('open');
		cartBody.setAttribute('aria-hidden', 'true');
		cartTriggerBtn.setAttribute('aria-expanded', 'false');
		if (lastFocusedElement && document.contains(lastFocusedElement)) {
			lastFocusedElement.focus();
		} else {
			cartTriggerBtn.focus();
		}
	}

	document.addEventListener('keydown', e => {
		if (e.key === 'Escape' && cartBody.classList.contains('open')) {
			closeCart();
		}
	});

	// Trap focus inside cart while open
	cartBody.addEventListener('keydown', e => {
		if (e.key === 'Tab' && cartBody.classList.contains('open')) {
			const focusableElements = cartBody.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');

			if (focusableElements.length === 0) return;

			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];

			if (e.shiftKey && document.activeElement === firstElement) {
				e.preventDefault();
				lastElement.focus();
			} else if (!e.shiftKey && document.activeElement === lastElement) {
				e.preventDefault();
				firstElement.focus();
			}
		}
	});

	document.addEventListener('click', event => {
		if (cartBody.classList.contains('open') && !cartBody.contains(event.target) && !cartTriggerBtn.contains(event.target)) {
			closeCart();
		}
	});

	// update cart items
	function updateCartUI() {
		const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
		const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
		cartCountElement.textContent = totalItems;
		cartTotalElement.textContent = `$ ${totalPrice.toFixed(2)}`;
		cartItemsContainer.innerHTML = '';

		if (cart.length === 0) {
			cartItemsContainer.innerHTML = '<div class="cart__empty">Your cart is empty</div>';
			cartCountElement.style.display = 'none';
			cartFooter.style.display = 'none';
			return;
		}
		cart.forEach(item => {
			const itemRow = document.createElement('div');
			itemRow.classList.add('cart-item');
			itemRow.innerHTML = `
  <div class="cart__item item-cart flex-row">
    <figure class="item-cart__image-thumb object-fit">
      <img src="${item.image || './assets/images/image-product-1-thumbnail.jpg'}" alt="${item.name}">
    </figure>
    <div class="item-cart__content">
      <h4 class="item-cart__product-name">${item.name}</h4>
      <div class="item-cart__details">
        <span class="item-cart__price">$${item.price.toFixed(2)}</span>
        <span class="item-cart__multiplier">x</span>
        <span class="item-cart__quantity" aria-label="Quantity for ${item.name}">${item.quantity}</span>
        <span class="item-cart__total-price">$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    </div>
    <button type="button" class="item-cart__remove-btn icon-delete" 
            aria-label="Delete ${item.name} from cart" 
            data-id="${item.id}"></button>
  </div>
`;
			cartItemsContainer.appendChild(itemRow);
		});
		cartCountElement.style.display = 'flex';
		cartFooter.style.display = 'block';
	}

	cartItemsContainer.addEventListener('click', event => {
		if (event.target.classList.contains('item-cart__remove-btn')) {
			removeProduct(event);
		}
	});

	function addProductToCart(event) {
		const button = event.target.closest('.add-to-cart__btn');
		const productId = button.dataset.id;
		const productName = button.dataset.name;
		const productPrice = parseFloat(button.dataset.price);
		const productImage = button.dataset.image;
		const quantityToAdd = parseInt(quantityInput.value) || 1;

		const existingItem = cart.find(item => item.id === productId);

		if (existingItem) {
			const newQuantity = existingItem.quantity + quantityToAdd;
			existingItem.quantity = Math.min(newQuantity, maxLimit);
		} else {
			cart.push({ id: productId, name: productName, price: productPrice, image: productImage, quantity: quantityToAdd });
		}

		localStorage.setItem('cart', JSON.stringify(cart));
		updateCartUI();
		openCart();
		quantityInput.value = minLimit;
	}

	function removeProduct(event) {
		const idToRemove = event.target.closest('[data-id]').dataset.id;
		cart = cart.filter(item => item.id !== idToRemove);

		localStorage.setItem('cart', JSON.stringify(cart));
		updateCartUI();
	}

	document.querySelectorAll('.add-to-cart__btn').forEach(btn => {
		btn.addEventListener('click', e => {
			addProductToCart(e);
			e.stopPropagation();
		});
	});
	updateCartUI();
}
