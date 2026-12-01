import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowDownUp, ArrowRight, ChevronDown, Heart, LayoutGrid, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { categories, matchesQuery, media, rubles, title, type Product } from './model';
import { useShop } from './store';
import { jumpToSection, ProductImage } from './ui';

export type Panel = 'cart' | 'favorites' | 'compare' | 'catalog' | 'filters' | null;
export interface Navigation {
  open: (panel: Panel) => void;
  chooseCategory: (category: string) => void;
  showProduct: (product: Product) => void;
  search: (query: string) => void;
  browseOffers: () => void;
  browseNew: () => void;
}
function SearchBox({ products, navigation }: { products: Product[]; navigation: Navigation }) {
  const id = useId();
  const ref = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(-1);
  const results = query.trim() ? products.filter(product => matchesQuery(product, query)).slice(0, 5) : [];
  const show = expanded && query.trim().length > 0;

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) navigation.search(query.trim());
    setExpanded(false);
  }
  function choose(product: Product) { setExpanded(false); navigation.showProduct(product); }
  function key(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') { setExpanded(false); return; }
    if (event.key === 'Tab') { setExpanded(false); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!results.length) return;
      event.preventDefault();
      setExpanded(true);
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setIndex(current => current < 0 && direction < 0 ? results.length - 1 : (current + direction + results.length) % results.length);
    }
    if (event.key === 'Enter' && show && results[index]) {
      event.preventDefault();
      choose(results[index]);
    }
  }

  return <form ref={ref} className="search-box" role="search" onSubmit={submit}>
    <Search size={20} aria-hidden="true" />
    <input aria-label="Поиск по каталогу" role="combobox" aria-autocomplete="list" aria-expanded={show} aria-controls={id}
      aria-activedescendant={show && results[index] ? id + '-' + index : undefined}
      placeholder="Поиск по модели или характеристике" value={query} onKeyDown={key} maxLength={80}
      onChange={event => { setQuery(event.target.value); setExpanded(true); setIndex(-1); }} onFocus={() => setExpanded(true)} />
    {query && <button type="button" className="clear-search" aria-label="Очистить поиск" onClick={() => { setQuery(''); setIndex(-1); ref.current?.querySelector('input')?.focus(); }}><X size={18} /></button>}
    <button type="submit" className="search-submit" aria-label="Найти"><ArrowRight size={19} /></button>
    <ul id={id} role="listbox" aria-label="Подсказки поиска" hidden={!show}>
      {results.map((product, itemIndex) => <li key={product.id} id={id + '-' + itemIndex} role="option" aria-selected={itemIndex === index}
        onPointerDown={event => event.preventDefault()} onClick={() => choose(product)}>
        <span className="suggest-image"><ProductImage product={product} /></span>
        <span>{title(product)}</span><strong>{rubles(product.price)}</strong>
      </li>)}
      {!results.length && <li role="presentation">Модели по этому запросу не найдены.</li>}
    </ul>
  </form>;
}

function Indicator({ count, children, label, onClick }: { count: number; children: React.ReactNode; label: string; onClick: () => void }) {
  return <button className="header-icon" type="button" aria-label={count ? label + ', ' + count : label} onClick={onClick}>
    {children}{count > 0 && <span className="badge" key={count} aria-hidden="true">{count}</span>}
  </button>;
}

export function Header({ products, navigation }: { products: Product[]; navigation: Navigation }) {
  const { favorites, comparison, cartCount } = useShop();
  const root = useRef<HTMLElement>(null);
  const catalog = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function scroll() { setScrolled(window.scrollY > 48); }
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setMenu(false);
    }
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && root.current?.querySelector('#mega-catalog:not([hidden])')) {
        setMenu(false);
        catalog.current?.focus();
      }
    }
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  const goCategory = (category: string) => { setMenu(false); navigation.chooseCategory(category); };

  return <>
    <div className="utility"><div className="wrap utility-row">
      <span>Демонстрационная витрина</span>
      <nav aria-label="Помощь с выбором">
        <button type="button" onClick={() => jumpToSection('guide')}>Гид по холодильникам</button>
        <button type="button" onClick={() => jumpToSection('technology')}>Устройство холодильника</button>
      </nav>
    </div></div>
    <header ref={root} className={scrolled ? 'site-header scrolled' : 'site-header'}>
      <div className="wrap header-row">
        <button type="button" className="header-title" onClick={() => jumpToSection('top')} aria-label="Холодильники, к началу страницы">Холодильники</button>
        <button ref={catalog} type="button" className="button primary catalog-button" onClick={() => setMenu(!menu)}
          aria-controls="mega-catalog" aria-expanded={menu}><LayoutGrid size={19} /> Каталог <ChevronDown size={15} /></button>
        <SearchBox products={products} navigation={navigation} />
        <div className="header-actions">
          <Indicator label="Избранное" count={favorites.length} onClick={() => navigation.open('favorites')}><Heart /></Indicator>
          <Indicator label="Сравнение" count={comparison.length} onClick={() => navigation.open('compare')}><ArrowDownUp /></Indicator>
          <Indicator label="Корзина" count={cartCount} onClick={() => navigation.open('cart')}><ShoppingBag /></Indicator>
          <button type="button" className="header-icon menu-toggle" aria-label="Открыть меню каталога" onClick={() => navigation.open('catalog')}><Menu /></button>
        </div>
      </div>
      <div id="mega-catalog" className="mega-menu" hidden={!menu}>
        <div className="wrap mega-grid">
          <div><h2>По конструкции</h2>{categories.slice(0, 3).map(category => <button key={category.id} onClick={() => goCategory(category.id)}>{category.label}<ArrowRight size={16} /></button>)}</div>
          <div><h2>По типу техники</h2>{categories.slice(3).map(category => <button key={category.id} onClick={() => goCategory(category.id)}>{category.label}<ArrowRight size={16} /></button>)}</div>
          <button type="button" className="mega-feature" onClick={() => goCategory('no-frost')}><span>No Frost<small>Подборка моделей</small></span><img src={media('model-05.webp')} alt="" width="160" height="210" loading="lazy" /></button>
        </div>
      </div>
    </header>
    <nav className="category-nav" aria-label="Категории каталога"><div className="wrap">
      <button onClick={() => navigation.chooseCategory('fridge')}>Холодильники</button>
      <button onClick={() => navigation.chooseCategory('freezer')}>Морозильные камеры</button>
      <button onClick={() => navigation.chooseCategory('chest')}>Морозильные лари</button>
      <button type="button" onClick={() => jumpToSection('finder')}>Подбор по параметрам</button>
      <button onClick={navigation.browseNew}>Новинки</button>
      <button className="sale-nav" onClick={navigation.browseOffers}>Акции и скидки</button>
    </div></nav>
    <nav className="mobile-dock" aria-label="Быстрый доступ">
      <button onClick={() => navigation.open('catalog')}><LayoutGrid size={21} />Каталог</button>
      <button onClick={() => navigation.open('favorites')}><Heart size={21} />Избранное{favorites.length > 0 && <span className="badge" aria-label={String(favorites.length)}>{favorites.length}</span>}</button>
      <button onClick={() => navigation.open('compare')}><ArrowDownUp size={21} />Сравнение{comparison.length > 0 && <span className="badge">{comparison.length}</span>}</button>
      <button onClick={() => navigation.open('cart')}><ShoppingBag size={21} />Корзина{cartCount > 0 && <span className="badge">{cartCount}</span>}</button>
    </nav>
  </>;
}
