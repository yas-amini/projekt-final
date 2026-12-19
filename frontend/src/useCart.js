import { useEffect, useState } from 'react';

const storageKey = 'wearhaus.cart.v1';

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];

    const seen = new Set();
    return saved.filter(item => {
      if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || seen.has(item.id)
        || typeof item.name !== 'string' || !item.name.trim()
        || typeof item.image !== 'string' || !item.image.trim()
        || !Number.isSafeInteger(item.price) || item.price < 1
        || !Number.isSafeInteger(item.quantity) || item.quantity < 1
        || !Number.isSafeInteger(item.price * item.quantity)) return false;

      seen.add(item.id);
      return true;
    });
  } catch {
    return [];
  }
}

export default function useCart() {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try {
      if (items.length) localStorage.setItem(storageKey, JSON.stringify(items));
      else localStorage.removeItem(storageKey);
    } catch {
      // The cart still works in memory when browser storage is unavailable.
    }
  }, [items]);

  function add({ id, name, image, price }) {
    setItems(current => {
      if (!current.some(item => item.id === id)) {
        return [...current, { id, name, image, price, quantity: 1 }];
      }
      return current.map(item => item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item);
    });
  }

  function decrease(id) {
    setItems(current => current.map(item => item.id === id && item.quantity > 1
      ? { ...item, quantity: item.quantity - 1 }
      : item));
  }

  function remove(id) {
    setItems(current => current.filter(item => item.id !== id));
  }

  return {
    items, add, decrease, remove,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.quantity * item.price, 0),
  };
}
