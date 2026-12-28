import { events } from '@dropins/tools/event-bus.js';

const THRESHOLD_CENTS = 50 * 100;
const CURRENCY = 'USD';
const MESSAGE = 'Free shipping on orders over $50';

export function shouldShowFreeShipping(cart) {
  const subtotal = cart?.subtotal?.excludingTax;
  const value = subtotal?.value;
  if (!(cart?.totalQuantity > 0)) return false;
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  if (subtotal.currency !== CURRENCY) return false;
  return Math.round(value * 100) <= THRESHOLD_CENTS;
}

export default function createFreeShippingMessage() {
  const message = document.createElement('p');
  message.className = 'cart__free-shipping';
  message.textContent = MESSAGE;
  message.hidden = true;

  const subscription = events.on('cart/data', (cart) => {
    message.hidden = !shouldShowFreeShipping(cart);
  }, { eager: true });

  message.destroy = () => subscription?.off();

  return message;
}
