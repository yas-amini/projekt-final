import { useRef } from 'react';
import { formatPrice } from '../formatPrice';
import './CartDrawer.css';

function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const { name, image, price, quantity } = item;

  return (
    <li className="cart-item">
      <img src={image} alt="" />
      <div>
        <h3>{name}</h3>
        <p>{formatPrice(price)} / st</p>
        <div className="quantity" role="group" aria-label={`Antal, ${name}`}>
          <button type="button" onClick={onDecrease} aria-disabled={quantity === 1}
            aria-label={`Minska antal för ${name}`}>−</button>
          <span>{quantity}</span>
          <button type="button" onClick={onIncrease}
            aria-label={`Öka antal för ${name}`}>+</button>
        </div>
        <button type="button" className="cart-remove" onClick={onRemove}
          aria-label={`Ta bort ${name}`}>Ta bort</button>
      </div>
    </li>
  );
}

export default function CartDrawer({ ref, cart }) {
  const closeButton = useRef(null);
  const close = () => ref.current.close();

  return (
    <dialog ref={ref} className="cart-drawer" aria-labelledby="cart-heading"
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}>
      <div className="cart-panel">
        <div className="cart-heading">
          <h2 id="cart-heading">Varukorg ({cart.count})</h2>
          <button type="button" ref={closeButton} onClick={close} aria-label="Stäng varukorgen">
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor"
              strokeWidth="1.5" aria-hidden="true">
              <path d="M4 4l16 16M20 4L4 20" />
            </svg>
          </button>
        </div>
        {cart.items.length ? (
          <ul className="cart-items">
            {cart.items.map(item => (
              <CartItem key={item.id} item={item}
                onIncrease={() => cart.add(item)}
                onDecrease={() => cart.decrease(item.id)}
                onRemove={() => {
                  closeButton.current.focus();
                  cart.remove(item.id);
                }} />
            ))}
          </ul>
        ) : (
          <p className="cart-empty">Din varukorg är tom.</p>
        )}
        <div className="cart-summary">
          <div className="cart-subtotal" role="status" aria-atomic="true">
            <span>Delsumma</span> <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <p>Wearhaus är en demobutik. Det går inte att genomföra köp.</p>
          <button type="button" onClick={close}>Fortsätt utforska</button>
        </div>
      </div>
    </dialog>
  );
}
