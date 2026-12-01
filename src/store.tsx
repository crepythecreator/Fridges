import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Product } from './model';
import { title } from './model';

type Quantities = Record<string, number>;
interface ShopState {
  cart: Quantities;
  favorites: string[];
  comparison: string[];
  cartCount: number;
  notice: { text: string; id: number } | null;
  add: (product: Product) => void;
  setQuantity: (product: Product, quantity: number) => void;
  toggleFavorite: (product: Product) => void;
  toggleComparison: (product: Product) => void;
}
const ShopContext = createContext<ShopState | null>(null);

function useStored<T>(key: string, fallback: T, parse: (input: unknown) => T) {
  const [state, setState] = useState(() => {
    try { return parse(JSON.parse(localStorage.getItem(key) || 'null')); }
    catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Storage is optional. */ }
  }, [key, state]);
  return [state, setState] as const;
}
const legacyIdFingerprints = [
  164354452, 1873003290, 3111364602, 994027769, 1291797569, 1399624200, 3144851281, 297290173, 1473694958, 2918485731, 4190879844, 4123769368, 1030659784, 395515411, 388246359,
];

function catalogId(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  if (/^model-(0[1-9]|1[0-5])$/.test(value)) return value;

  // Preserve saved selections from the prior catalog without retaining its model names.
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  const position = legacyIdFingerprints.indexOf(hash >>> 0);
  return position < 0 ? undefined : 'model-' + String(position + 1).padStart(2, '0');
}

function parseIds(input: unknown): string[] {
  return Array.isArray(input) ? [...new Set(input.map(catalogId).filter(id => id !== undefined))] : [];
}
function parseCart(input: unknown): Quantities {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const quantities: Quantities = {};
  for (const [storedId, count] of Object.entries(input)) {
    const id = catalogId(storedId);
    if (id && typeof count === 'number' && Number.isInteger(count) && count > 0) {
      quantities[id] = Math.min(count, 99);
    }
  }
  return quantities;
}
function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useStored<Quantities>('tvb-cart-v1', {}, parseCart);
  const [favorites, setFavorites] = useStored('tvb-favorites-v1', [], parseIds);
  const [comparison, setComparison] = useState<string[]>([]);
  const [notice, setNotice] = useState<ShopState['notice']>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const value = useMemo<ShopState>(() => {
    function notify(text: string) { setNotice(previous => ({ text, id: (previous?.id ?? 0) + 1 })); }
    function setQuantity(product: Product, quantity: number) {
      if (!Number.isInteger(quantity) || quantity > 99 || quantity < 0) return;
      setCart(current => {
        const next = { ...current };
        if (quantity) next[product.id] = quantity;
        else delete next[product.id];
        return next;
      });
      if (!quantity) notify(title(product) + ' удалён из корзины');
    }
    return {
      cart, favorites, comparison, notice, cartCount: Object.values(cart).reduce((sum, count) => sum + count, 0), setQuantity,
      add(product) {
        if (!product.stock) return;
        if ((cart[product.id] ?? 0) >= 99) { notify('Достигнут предел количества'); return; }
        setCart(current => ({ ...current, [product.id]: Math.min((current[product.id] ?? 0) + 1, 99) }));
        notify(title(product) + ' в корзине');
      },
      toggleFavorite(product) {
        setFavorites(current => toggleId(current, product.id));
        notify(favorites.includes(product.id) ? 'Удалено из избранного' : title(product) + ' в избранном');
      },
      toggleComparison(product) {
        if (!comparison.includes(product.id) && comparison.length >= 4) { notify('Для сравнения можно выбрать до четырёх моделей'); return; }
        setComparison(current => toggleId(current, product.id));
        notify(comparison.includes(product.id) ? 'Удалено из сравнения' : title(product) + ' добавлен к сравнению');
      },
    };
  }, [cart, favorites, comparison, notice, setCart, setFavorites]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const state = useContext(ShopContext);
  if (!state) throw new Error('ShopProvider is missing');
  return state;
}
