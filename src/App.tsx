import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, LayoutGrid } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Catalog, Cart, CategoryTiles, Compare, Favorites, Finder, FinderControls, QuickView } from './Catalog';
import { Anatomy, articles, Footer, Guide, Hero, Offers } from './Editorial';
import { Header, type Navigation, type Panel } from './Header';
import { categories, defaultFilters, filterProducts, loadProducts, title, type Filters, type Product, type ProductTab } from './model';
import { ShopProvider, useShop } from './store';
import { jumpToSection, Sheet } from './ui';

function Page() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [active, setActive] = useState<Product | null>(null);
  const [article, setArticle] = useState<number | null>(null);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [draft, setDraft] = useState<Filters>(defaultFilters);
  const [tab, setTab] = useState<ProductTab>('all');
  const [limit, setLimit] = useState(4);
  const { notice } = useShop();

  useEffect(() => {
    let cancelled = false;
    loadProducts().then(data => { if (!cancelled) setProducts(data); })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.13 });
    document.querySelectorAll('main .section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [loading]);

  const results = useMemo(() => filterProducts(products, filters, tab), [products, filters, tab]);
  const finderDraft = draft.category ? draft : { ...draft, category: 'fridge' };
  const draftCount = filterProducts(products, finderDraft).length;
  const offer = products.find(product => product.oldPrice !== undefined && product.special);
  const featured = products.find(product => product.openImage);

  function showProduct(product: Product) { setPanel(null); setActive(product); }
  function browse(next: Filters, selection: ProductTab = 'all') {
    setPanel(null);
    setFilters(next);
    setDraft(next);
    setTab(selection);
    setLimit(4);
    requestAnimationFrame(() => jumpToSection('products'));
  }
  const navigation: Navigation = {
    open(next) { if (next === 'filters') setDraft(filters); setPanel(next); },
    chooseCategory(category) { browse({ ...defaultFilters, category }); },
    showProduct,
    search(query) { browse({ ...defaultFilters, query }); },
    browseOffers() { browse(defaultFilters, 'sale'); },
    browseNew() { browse(defaultFilters, 'fresh'); },
  };
  const finderControls = <FinderControls filters={draft} count={draftCount} onChange={setDraft} onSubmit={() => browse(finderDraft)} />;

  return <>
    <button type="button" className="skip-link" onClick={() => jumpToSection('main')}>К содержанию</button>
    <div id="top" />
    <Header products={products} navigation={navigation} />
    <main id="main" tabIndex={-1}>
      <Hero navigation={navigation} offer={offer} />
      <CategoryTiles choose={navigation.chooseCategory} available={products} />
      <Finder controls={finderControls} onMobile={() => { setPanel('filters'); }} />
      <Catalog filters={filters} tab={tab} setTab={value => { setTab(value); setLimit(4); }} products={results} loading={loading} error={loadError}
        limit={limit} onMore={() => setLimit(value => value+4)} onView={showProduct} onClear={() => browse(defaultFilters)} onFilters={() => navigation.open('filters')} />
      <Offers navigation={navigation} sale={offer} />
      <Anatomy product={featured} show={showProduct} />
      <Guide onArticle={setArticle} />
    </main>
    <Footer navigation={navigation} />
    {panel === 'cart' && <Sheet label="Корзина" onClose={() => setPanel(null)}><Cart products={products} onView={showProduct} /></Sheet>}
    {panel === 'favorites' && <Sheet label="Избранное" onClose={() => setPanel(null)}><Favorites products={products} onView={showProduct} /></Sheet>}
    {panel === 'compare' && <Sheet wide label="Сравнение моделей" onClose={() => setPanel(null)}><Compare products={products} onView={showProduct} /></Sheet>}
    {panel === 'filters' && <Sheet wide label="Параметры подбора" onClose={() => setPanel(null)}>{finderControls}</Sheet>}
    {panel === 'catalog' && <Sheet label="Каталог" onClose={() => setPanel(null)}>
      <div className="panel-links"><button onClick={() => navigation.chooseCategory('')}><LayoutGrid size={19} /> Вся холодильная техника <ArrowRight size={18} /></button>
        {categories.map(category => <button key={category.id} onClick={() => navigation.chooseCategory(category.id)}>{category.label}<ArrowRight size={18} /></button>)}
        <button onClick={navigation.browseNew}>Новинки <ArrowRight size={18}/></button>
        <button onClick={navigation.browseOffers}>Акции и скидки <ArrowRight size={18}/></button>
      </div>
    </Sheet>}
    {active && <Sheet wide label={title(active)} onClose={() => setActive(null)}><QuickView product={active} products={products} onView={setActive} /></Sheet>}
    {article !== null && <Sheet label={articles[article].title} onClose={() => setArticle(null)}><div className="article-content">{articles[article].content.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></Sheet>}
    <div className="toast-host" role="status" aria-live="polite"><AnimatePresence>
      {notice && <motion.div className="toast" key={notice.id} initial={{y:7}} animate={{y:0}} exit={{y:7}}><Check size={18}/>{notice.text}</motion.div>}
    </AnimatePresence></div>
  </>;
}

export default function App() { return <ShopProvider><Page /></ShopProvider>; }
