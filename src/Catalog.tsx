import { useId, type ReactNode } from 'react';
import { ArrowDownUp, ArrowRight, Box, Eye, Heart, Minus, Plus, Ruler, SlidersHorizontal, Snowflake, Trash2, ShoppingBag, X, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { categories, colorHex, defaultFilters, dimensions, kindName, maxBudget, media, rubles, title, type Filters, type Product, type ProductTab } from './model';
import { useShop } from './store';
import { ProductImage, SectionHead } from './ui';
import styles from './Product.module.css';

export const tabs: {id: ProductTab; label: string}[] = [
  {id:'all',label:'Популярное'}, {id:'fresh',label:'Новинки'}, {id:'sale',label:'Со скидкой'}, {id:'special',label:'Спецпредложения'},
];

type Option = string | [string, string];
function Select({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return <label className="select-field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}>
    <option value="">Любой</option>
    {options.map(option => {
      const [key, text] = typeof option === 'string' ? [option, option] : option;
      return <option value={key} key={key}>{text}</option>;
    })}
  </select></label>;
}

export function FinderControls({ filters, count, onChange, onSubmit }: {
  filters: Filters; count: number; onChange: (filters: Filters) => void; onSubmit: () => void;
}) {
  const budgetId = useId();
  function update<K extends keyof Filters>(key: K, value: Filters[K]) { onChange({ ...filters, [key]: value }); }
  return <div className="finder-controls">
    <div className="range-field">
      <label htmlFor={budgetId}>Бюджет до <strong>{rubles(filters.budget)}</strong></label>
      <input id={budgetId} type="range" min={9000} max={maxBudget} step={500} value={filters.budget}
        aria-valuetext={rubles(filters.budget)} onChange={event => update('budget', Number(event.target.value))} />
      <div><span>{rubles(9000)}</span><span>{rubles(maxBudget)}</span></div>
    </div>
    <fieldset className="segments">
      <legend>Количество камер</legend>
      {[['','Любое'],['1','Одна'],['2','Две']].map(([value, label]) =>
        <button key={label} type="button" aria-pressed={filters.chambers === value} onClick={() => update('chambers', value)}>{label}</button>,
      )}
    </fieldset>
    <div className="filter-grid">
      <Select label="Высота" value={filters.height} options={[[ '100', 'До 100 см' ], [ '160', 'До 160 см' ], [ '185', 'До 185 см' ], [ '200', 'До 200 см' ]]} onChange={value => update('height', value)} />
      <Select label="Ширина" value={filters.width} options={[[ '55', 'До 55 см' ], [ '60', 'До 60 см' ], [ '70', 'До 70 см' ]]} onChange={value => update('width', value)} />
      <Select label="Общий объём" value={filters.volume} options={[[ '150', 'От 150 л' ], [ '250', 'От 250 л' ], [ '300', 'От 300 л' ]]} onChange={value => update('volume', value)} />
      <Select label="Морозильная камера" value={filters.placement} options={['Сверху','Снизу','Внутри','Без морозильника']} onChange={value => update('placement', value)} />
      <Select label="Размораживание" value={filters.defrost} options={['No Frost','Капельное','Ручное']} onChange={value => update('defrost', value)} />
      <Select label="Цвет" value={filters.color} options={Object.keys(colorHex)} onChange={value => update('color', value)} />
    </div>
    <div className="finder-actions">
      <button className="button primary" type="button" onClick={onSubmit}>Показать холодильники <ArrowRight size={19} /></button>
      <button type="button" className="quiet" onClick={() => onChange({ ...defaultFilters, category: filters.category, query: filters.query })}>Сбросить параметры</button>
      <p role="status">Подходит моделей <strong>{count}</strong></p>
    </div>
  </div>;
}

export function Finder({ controls, onMobile }: { controls: ReactNode; onMobile: () => void }) {
  return <section className="finder section" id="finder">
    <div className="wrap finder-layout">
      <div className="finder-story">
        <p className="eyebrow"><SlidersHorizontal size={16} /> Умный подбор</p>
        <h2>Холодильник<br />по вашим меркам</h2>
        <p>Укажите бюджет и размеры ниши. Остальные параметры можно добавить по желанию.</p>
        <div className="finder-drawing" aria-hidden="true">
          <svg viewBox="0 0 250 170" fill="none"><path d="M79 152V28l69-13 30 20v115L79 152Zm0-124 68 7 31 0m-31 0v115M79 106l68-2h31m-87 12v17m0-78v32M66 18H46v138h20M36 29l10-11 10 11m-20 117 10 10 10-10M83 162h92m-84-6-8 6 8 6m76-12 8 6-8 6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <button className="button white mobile-filter-open" type="button" onClick={onMobile}><SlidersHorizontal size={18} /> Открыть фильтры</button>
      </div>
      <div className="desktop-filters">{controls}</div>
    </div>
  </section>;
}

export function productFacts(product: Product): [string, string | undefined][] {
  return [
    ['Габариты (В × Ш × Г)', dimensions(product)], ['Полезный объём', product.netVolume === undefined ? undefined : product.netVolume + ' л'],
    ['Общий объём', product.volume === undefined ? undefined : product.volume + ' л'],
    ['Объём морозильника', product.freezerVolume === undefined ? undefined : product.freezerVolume + ' л'],
    ['Размораживание', product.defrost], ['Класс энергии', product.energy], ['Цвет', product.color], ['Камер', product.chambers?.toString()],
    ['Морозильник', product.placement], ['Уровень шума', product.noise === undefined ? undefined : product.noise + ' дБ'],
    ['Гарантия, лет', product.warranty?.toString()],
  ];
}

function Card({ product, onView, index }: { product: Product; onView: (product: Product) => void; index: number }) {
  const { add, cart, favorites, comparison, toggleFavorite, toggleComparison } = useShop();
  const reduceMotion = useReducedMotion();
  const isFavorite = favorites.includes(product.id);
  const compare = comparison.includes(product.id);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const briefFacts = [
    { icon: Ruler, value: dimensions(product) },
    { icon: Box, value: product.netVolume ? product.netVolume + ' л полезный' : product.volume ? product.volume + ' л общий' : undefined },
    { icon: Snowflake, value: product.defrost }, { icon: Zap, value: product.energy ? 'Класс ' + product.energy : undefined },
  ];
  return <motion.article className={styles.card} initial={reduceMotion ? false : {opacity:.9,y:8}} animate={{opacity:1,y:0}} transition={{duration:.32,delay:Math.min(index,5)*.035}}>
    <div className={styles.media}>
      <button type="button" className={styles.photo} onClick={() => onView(product)} aria-label={'Открыть ' + title(product)}><ProductImage product={product} /></button>
      <div className={styles.stickers}>{discount > 0 ? <span className={styles.discount}>−{discount}%</span> : product.fresh ? <span>Новинка</span> : null}</div>
      <div className={styles.tools}>
        <button className="icon-btn" type="button" aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'} aria-pressed={isFavorite} onClick={() => toggleFavorite(product)}><Heart size={18} /></button>
        <button className="icon-btn" type="button" aria-label={compare ? 'Убрать из сравнения' : 'Сравнить'} aria-pressed={compare} onClick={() => toggleComparison(product)}><ArrowDownUp size={18} /></button>
      </div>
      <button className={styles.quick} type="button" onClick={() => onView(product)}><Eye size={16} /> Быстрый просмотр</button>
    </div>
    <div className={styles.body}>
      <span className={styles.type}>{kindName[product.kind]}</span>
      <h3><button type="button" onClick={() => onView(product)}>{title(product)}</button></h3>
      <p className={product.stock ? styles.stock : styles.out}>{product.stock ? 'Доступно в демонстрации' : 'Недоступно в демонстрации'}</p>
      <ul className={styles.specs}>{briefFacts.flatMap(({icon: Icon, value}, idx) => value ? [<li key={idx}><Icon size={15} aria-hidden="true" />{value}</li>] : [])}</ul>
      <div className={styles.variants}>{product.color && <span title={product.color}><i style={{background:colorHex[product.color]}} />{product.color}</span>}</div>
      <div className={styles.buy}>
        <div className={styles.prices}><strong>{rubles(product.price)}</strong>{product.oldPrice && <s>{rubles(product.oldPrice)}</s>}</div>
        <button className="button primary" type="button" disabled={!product.stock} onClick={() => add(product)}><ShoppingBag size={17} />{cart[product.id] ? 'Ещё в корзину' : 'В корзину'}</button>
      </div>
    </div>
  </motion.article>;
}

export function Catalog({ filters, tab, setTab, products, loading, error, limit, onMore, onView, onClear, onFilters }: {
  filters: Filters; tab: ProductTab; setTab: (value: ProductTab) => void; products: Product[]; loading: boolean; error: boolean;
  limit: number; onMore: () => void; onView: (p: Product) => void; onClear: () => void; onFilters: () => void;
}) {
  const label = [filters.query ? '«' + filters.query + '»' : '', categories.find(category => category.id === filters.category)?.label || ({fridge:'Холодильники',freezer:'Морозильные камеры',chest:'Морозильные лари'} as Record<string,string>)[filters.category]].filter(Boolean).join(' · ');
  const filtered = label || (Object.keys(defaultFilters) as (keyof Filters)[]).some(key => defaultFilters[key] !== filters[key]);
  return <section className="section catalog-section" id="products">
    <div className="wrap">
      <SectionHead title="Холодильная техника"><button className="button secondary" type="button" onClick={onFilters}><SlidersHorizontal size={17} /> Параметры</button></SectionHead>
      <div className="catalog-toolbar">
        <div className="tab-list" role="group" aria-label="Подборка товаров">{tabs.map(item => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>)}</div>
        {!loading && !error && <span>{products.length} моделей</span>}
      </div>
      {filtered && <div className="active-filter"><span>{label || 'По заданным параметрам'}</span><button type="button" onClick={onClear} aria-label="Сбросить фильтры каталога"><X size={17} /></button></div>}
      {loading ? <div className={styles.grid} aria-label="Загрузка каталога" aria-busy="true">{[1,2,3,4].map(number => <div key={number} className={styles.skeleton} />)}</div>
        : error ? <p className="empty">Каталог не загрузился. <button type="button" className="quiet" onClick={() => location.reload()}>Обновить страницу</button></p>
        : products.length ? <div className={styles.grid}>{products.slice(0,limit).map((product,index) => <Card key={product.id} product={product} onView={onView} index={index} />)}</div>
        : <div className="empty"><p>В этой подборке нет подходящих моделей.</p><button className="button secondary" type="button" onClick={onClear}>Показать весь каталог</button></div>}
      {products.length > limit && <button className="button secondary load-more" type="button" onClick={onMore}>Показать ещё <Plus size={18} /></button>}
      {!!products.length && <p className="catalog-disclosure">Демонстрационный каталог. Цены и характеристики приведены для примера.</p>}
    </div>
  </section>;
}

export function QuickView({ product, products, onView }: { product: Product; products: Product[]; onView: (product: Product) => void }) {
  const { add, favorites, comparison, toggleFavorite, toggleComparison } = useShop();
  const variants = product.variant ? products.filter(item => item.variant === product.variant && item.color) : [];
  return <div className="quick-layout">
    <div className="quick-photo"><ProductImage product={product} lazy={false} /></div>
    <div className="quick-content">
      <p className="eyebrow">{kindName[product.kind]}</p>
      <div className="quick-price"><strong>{rubles(product.price)}</strong>{product.oldPrice && <s>{rubles(product.oldPrice)}</s>}</div>
      <p className={product.stock ? 'in-stock' : ''}>{product.stock ? 'Доступно в демонстрации' : 'Недоступно в демонстрации'}</p>
      <dl className="fact-list">{productFacts(product).filter(([,value]) => value).map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      {variants.length > 1 && <div className="color-choice" role="group" aria-label="Цветовые варианты">{variants.map(variant => <button type="button" key={variant.id} aria-pressed={variant.id === product.id} title={variant.color} aria-label={variant.color} style={{background:colorHex[variant.color!]}} onClick={() => onView(variant)} />)}</div>}
      <div className="quick-actions">
        <button className="button primary" type="button" disabled={!product.stock} onClick={() => add(product)}><ShoppingBag size={18} /> В корзину</button>
        <button className="icon-btn" type="button" aria-pressed={favorites.includes(product.id)} aria-label="Избранное" onClick={() => toggleFavorite(product)}><Heart size={21} /></button>
        <button className="icon-btn" type="button" aria-pressed={comparison.includes(product.id)} aria-label="Сравнить" onClick={() => toggleComparison(product)}><ArrowDownUp size={21} /></button>
      </div>
    </div>
  </div>;
}

export function Cart({ products, onView }: { products: Product[]; onView: (p: Product) => void }) {
  const { cart, setQuantity } = useShop();
  const rows = products.filter(product => !!cart[product.id]);
  const total = rows.reduce((sum, product) => sum + product.price * cart[product.id], 0);
  if (!rows.length) return <p className="sheet-empty">Корзина пока пуста.</p>;
  return <>
    <ul className="basket-list">{rows.map(product => <li key={product.id}>
      <span className="basket-image"><ProductImage product={product} /></span>
      <div><button className="quiet" type="button" onClick={() => onView(product)}>{title(product)}</button><strong>{rubles(product.price * cart[product.id])}</strong></div>
      <div className="quantity">
        <button className="icon-btn" type="button" aria-label={'Уменьшить количество ' + title(product)} onClick={() => setQuantity(product, cart[product.id] - 1)}><Minus size={17} /></button>
        <output aria-label={'Количество ' + title(product)}>{cart[product.id]}</output>
        <button className="icon-btn" type="button" aria-label={'Увеличить количество ' + title(product)} disabled={cart[product.id] >= 99} onClick={() => setQuantity(product, cart[product.id] + 1)}><Plus size={17} /></button>
        <button className="icon-btn remove" type="button" aria-label={'Удалить ' + title(product)} onClick={() => setQuantity(product,0)}><Trash2 size={17} /></button>
      </div>
    </li>)}</ul>
    <div className="basket-total"><span>Итого по каталогу</span><strong>{rubles(total)}</strong></div>
    <p className="sheet-note">Список сохранён в вашем браузере. Корзина работает в демонстрационном режиме.</p>
  </>;
}

export function Favorites({ products, onView }: { products: Product[]; onView: (p: Product) => void }) {
  const { favorites, toggleFavorite } = useShop();
  const rows = products.filter(product => favorites.includes(product.id));
  if (!rows.length) return <p className="sheet-empty">В избранном пока ничего нет.</p>;
  return <ul className="basket-list">{rows.map(product => <li key={product.id}>
    <span className="basket-image"><ProductImage product={product} /></span>
    <div><button className="quiet" type="button" onClick={() => onView(product)}>{title(product)}</button><strong>{rubles(product.price)}</strong></div>
    <button className="icon-btn remove" type="button" aria-label={'Убрать ' + title(product) + ' из избранного'} onClick={() => toggleFavorite(product)}><X size={19} /></button>
  </li>)}</ul>;
}

export function Compare({ products, onView }: { products: Product[]; onView: (p: Product) => void }) {
  const { comparison, toggleComparison } = useShop();
  const selected = products.filter(product => comparison.includes(product.id));
  if (!selected.length) return <p className="sheet-empty">Добавьте модели через значок сравнения в каталоге.</p>;
  const keys = ['Цена', ...productFacts(selected[0]).map(([key]) => key)];
  return <div className="compare-scroll" tabIndex={0} aria-label="Таблица сравнения с горизонтальной прокруткой"><table className="compare-table">
    <thead><tr><th scope="col">Характеристика</th>{selected.map(product => <th scope="col" key={product.id}>
      <div className="compare-image"><ProductImage product={product} /></div><button type="button" className="quiet" onClick={() => onView(product)}>{title(product)}</button>
      <button className="icon-btn" type="button" aria-label={'Убрать ' + title(product) + ' из сравнения'} onClick={() => toggleComparison(product)}><X size={16} /></button>
    </th>)}</tr></thead>
    <tbody>{keys.map(key => <tr key={key}><th scope="row">{key}</th>{selected.map(product => <td key={product.id}>{key === 'Цена' ? rubles(product.price) : productFacts(product).find(([name]) => key === name)?.[1] || '—'}</td>)}</tr>)}</tbody>
  </table></div>;
}

export function CategoryTiles({ choose, available }: { choose: (category: string) => void; available: Product[] }) {
  return <section className="section categories" id="categories">
    <div className="wrap">
      <SectionHead eyebrow="Каталог" title="Выберите свой формат"><button type="button" className="text-link" onClick={() => choose('')}>Вся техника <ArrowRight size={18} /></button></SectionHead>
      <div className="category-tiles">{categories.filter(category => !available.length || available.some(product => product.kind === category.id || product.tags.includes(category.id))).map(category => <button type="button" key={category.id} data-theme={category.theme} onClick={() => choose(category.id)}>
        <span className="tile-copy"><strong>{category.label}</strong><small>{category.copy}</small></span><span className="tile-arrow"><ArrowRight size={19} /></span>
        <img src={media(category.image)} alt="" width="220" height="270" loading="lazy" />
      </button>)}</div>
    </div>
  </section>;
}
