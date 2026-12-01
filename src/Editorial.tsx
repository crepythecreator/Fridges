import { useRef, useState } from 'react';
import { ArrowDown, ArrowDownUp, ArrowLeft, ArrowRight, Box, ChevronLeft, ChevronRight, CircleHelp, DoorOpen, Gauge, Layers3, Ruler, SlidersHorizontal, Snowflake, Zap } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { media, rubles, title, type Product } from './model';
import type { Navigation } from './Header';
import { jumpToSection, SectionHead } from './ui';

export function Hero({ navigation, offer }: { navigation: Navigation; offer?: Product }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({target:ref,offset:['start start','end start']});
  const drift = useTransform(scrollYProgress, [0,1], [0,26]);
  const offers = [
    { eyebrow: 'ЦЕНА ПО АКЦИИ', title: offer ? title(offer) : 'Морозильники', copy: offer ? rubles(offer.price) : 'Выгодные предложения', image: 'model-06.webp', action: () => offer ? navigation.showProduct(offer) : navigation.browseOffers() },
    { eyebrow: 'ТЕХНОЛОГИЯ', title: 'No Frost', copy: 'Модели без ручной разморозки', image: 'model-05.webp', action: () => navigation.chooseCategory('no-frost') },
  ];
  const slide = offers[active];
  return <section className="hero-shell" ref={ref} aria-labelledby="hero-title">
    <div className="wrap hero-layout">
      <div className="hero">
        <div className="hero-geometry" aria-hidden="true">
          <motion.div className="hero-orbit" style={reduce ? undefined : {y:drift}} />
          <div className="hero-disc" /><div className="hero-floor" />
          <Snowflake className="hero-flake" strokeWidth={1} /><span className="hero-cross">+</span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow hero-kicker"><Snowflake size={17} aria-hidden="true" /> Холодильная техника</p>
          <h1 id="hero-title"><span>Свежесть</span><br /> нового<br /> <em>поколения.</em></h1>
          <p className="hero-lead">Холодильники и морозильники для дома. Сравните модели и найдите ту, что подходит по размеру и возможностям.</p>
          <div className="hero-actions">
            <button type="button" className="button primary" onClick={() => jumpToSection('finder')}>Выбрать холодильник <ArrowRight size={19} /></button>
            <button type="button" className="button hero-secondary" onClick={navigation.browseOffers}>Смотреть акции <ArrowRight size={18} /></button>
          </div>
        </div>
        <figure className="hero-art">
          <picture>
            <source media="(max-width: 600px)" srcSet={media('hero-mobile.webp')} />
            <img src={media('hero.webp')} alt="Два современных холодильника, стальной и белый" width="1000" height="950" fetchPriority="high" />
          </picture>
          <span className="float-note float-no-frost"><Snowflake size={20} aria-hidden="true" /><span>No Frost<small>Размораживание</small></span></span>
          <span className="float-note float-fit"><Ruler size={20} aria-hidden="true" /><span>Точные размеры<small>Подбор по нише</small></span></span>
        </figure>
      </div>
      <div className="hero-side">
        <div className="promotion">
          <div className="slide-copy" key={active}>
            <p className="eyebrow">{slide.eyebrow}</p>
            <button className="promo-product" type="button" onClick={slide.action}>{slide.title}<ArrowRight size={17} /></button>
            <p>{slide.copy}</p>
            {active === 0 && offer?.oldPrice && <s>{rubles(offer.oldPrice)}</s>}
          </div>
          <img className="offer-art" src={media(slide.image)} width="130" height="190" alt="" />
          <div className="slide-controls" aria-label="Переключение предложений">
            <button type="button" aria-label="Предыдущее предложение" onClick={() => setActive((active + offers.length - 1) % offers.length)}><ChevronLeft size={16}/></button>
            <span aria-live="polite">{active+1} / {offers.length}</span>
            <button type="button" aria-label="Следующее предложение" onClick={() => setActive((active + 1) % offers.length)}><ChevronRight size={16}/></button>
          </div>
        </div>
        <button type="button" className="hero-help" onClick={() => jumpToSection('guide')}><span className="round-icon"><CircleHelp size={22} /></span><span><strong>Как выбрать?</strong><small>Гид по холодильникам</small></span><ArrowDown size={18} /></button>
      </div>
    </div>
  </section>;
}

export function Offers({ navigation, sale }: { navigation: Navigation; sale?: Product }) {
  return <section id="offers" className="section offers">
    <div className="wrap">
      <SectionHead eyebrow="Каталог" title="Акции и предложения" />
      <div className="offer-grid">
        <button className="sale-panel" type="button" onClick={() => sale ? navigation.showProduct(sale) : navigation.browseOffers()}>
          <span className="eyebrow">{sale ? 'Цена по акции' : 'Предложения магазина'}</span>
          <strong>{sale ? title(sale) : 'Морозильники'}</strong>
          {sale && <span className="sale-prices"><b>{rubles(sale.price)}</b>{sale.oldPrice && <s>{rubles(sale.oldPrice)}</s>}</span>}
          <span className="panel-link">Подробнее <ArrowRight size={19} /></span>
          <img src={media('model-06.webp')} width="220" height="300" alt="" loading="lazy" />
        </button>
        <button className="new-panel" type="button" onClick={navigation.browseNew}>
          <span className="eyebrow">Новинки каталога</span><strong>Холодильники и морозильники</strong><span className="panel-link">Смотреть новинки <ArrowRight size={19} /></span>
          <Snowflake size={116} strokeWidth={.55} className="big-flake" />
        </button>
        <button type="button" className="compare-panel" onClick={() => navigation.open('compare')}><ArrowDownUp size={28}/><span><strong>Сравните выбранные модели</strong><small>Габариты, объём и другие характеристики</small></span><ArrowRight size={20} /></button>
      </div>
    </div>
  </section>;
}

const hotspots = [
  { title:'Full No Frost', copy:'Обе камеры автоматически оттаивают. Регулярная ручная разморозка для этой модели не требуется.', label:'Автоматическое оттаивание', icon:Snowflake, x:49, y:19 },
  { title:'Четыре полки', copy:'Четыре полки в холодильной камере и четыре барьера на дверце помогают разложить продукты по высоте.', label:'Организация хранения', icon:Layers3, x:45, y:36 },
  { title:'Две корзины', copy:'Овощи и фрукты можно хранить отдельно в двух выдвижных корзинах.', label:'Овощи и фрукты', icon:Box, x:49, y:52 },
  { title:'111 л морозильника', copy:'Полезный объём нижней морозильной камеры составляет 111 л. Внутри предусмотрено четыре отделения.', label:'Нижняя камера', icon:DoorOpen, x:52, y:75 },
  { title:'Электронное управление', copy:'У модели есть электронный блок индикации и звуковой сигнал незакрытой двери.', label:'Управление', icon:Gauge, x:43, y:9 },
];
export function Anatomy({ product, show }: { product?: Product; show: (product: Product) => void }) {
  const [current, setCurrent] = useState(0);
  if (!product?.openImage) return null;
  const point = hotspots[current];
  const Icon = point.icon;
  return <section className="section anatomy" id="technology">
    <div className="wrap anatomy-inner">
      <div className="anatomy-heading"><p className="eyebrow"><Snowflake size={17} /> Устройство холодильника</p><h2>Холодильник<br />изнутри</h2><p>{title(product)}</p><button type="button" className="text-link" onClick={() => show(product)}>Характеристики модели <ArrowRight size={18} /></button></div>
      <div className="anatomy-picture">
        <div className="technical-grid" aria-hidden="true" />
        <div className="anatomy-figure">
          <img src={media(product.openImage)} width="320" height="620" alt={title(product) + ' с открытыми дверцами'} loading="lazy" />
          {hotspots.map((feature, index) => <button type="button" className="hotspot" key={feature.title} style={{left:feature.x+'%',top:feature.y+'%'}} aria-pressed={current === index} aria-label={feature.title} onClick={() => setCurrent(index)} onPointerEnter={event => { if (event.pointerType === 'mouse') setCurrent(index); }}>{String(index+1).padStart(2,'0')}</button>)}
        </div>
      </div>
      <div className="feature-readout" aria-live="polite">
        <div className="feature-icon"><Icon size={27} /></div><p className="eyebrow">{point.label}</p><h3>{point.title}</h3><p>{point.copy}</p>
        <div className="feature-controls"><button className="icon-btn" type="button" aria-label="Предыдущая характеристика" onClick={() => setCurrent((current + hotspots.length - 1) % hotspots.length)}><ArrowLeft size={17} /></button>
          <span>{current+1} / {hotspots.length}</span><button className="icon-btn" type="button" aria-label="Следующая характеристика" onClick={() => setCurrent((current + 1) % hotspots.length)}><ArrowRight size={17} /></button></div>
      </div>
    </div>
  </section>;
}

export const articles = [
  { title:'Как выбрать холодильник?', category:'Памятка к покупке', icon:Ruler, intro:'Начните с ниши, маршрута доставки и привычек семьи.', content:['Измерьте свободную ширину, высоту и глубину. Сверьте зазоры для вентиляции по инструкции выбранной модели. Учтите, сколько места потребуется, чтобы открыть дверь и достать нижний ящик.','Проверьте самый узкий участок на пути доставки, включая проём лифта. Затем сравните полезный объём, устройство морозилки и уровень шума.'] },
  { title:'Что такое No Frost?', category:'Технологии', icon:Snowflake, intro:'Как система помогает уменьшить образование инея.', content:['В системе No Frost воздух циркулирует с помощью вентилятора, а иней удаляется автоматическим оттаиванием. Так камера не требует регулярной ручной разморозки.','Уточните, в каких камерах работает система. Маркировка Full No Frost обычно означает, что она предусмотрена и для холодильной, и для морозильной камеры.'] },
  { title:'Какой объём нужен семье?', category:'Размеры', icon:Box, intro:'Сравните полезный объём камер и посмотрите на их компоновку.', content:['Ориентируйтесь на полезный объём, то есть пространство, доступное для хранения, и отдельно смотрите на морозильную камеру.','Если вы закупаетесь на неделю, проверьте вместимость полок и ящиков. Если часто замораживаете продукты, важнее число отделений и объём морозилки.'] },
  { title:'Что даёт инверторный компрессор?', category:'Технологии', icon:Gauge, intro:'Как компрессор меняет мощность по ситуации.', content:['Инверторная система регулирует скорость компрессора в зависимости от потребности в охлаждении. Это позволяет поддерживать температуру с меньшими колебаниями.','Сравнивайте паспортное энергопотребление и уровень шума конкретных моделей. Один только тип компрессора не даёт полной картины.'] },
  { title:'Как сравнить энергопотребление?', category:'Энергия', icon:Zap, intro:'Смотрите на заявленные кВт·ч в год.', content:['Сопоставьте заявленное энергопотребление за год и полезный объём. Сравнивать буквенные классы стоит при одинаковой системе маркировки.','Фактическое потребление зависит от температуры в комнате, частоты открывания дверей и настроек.'] },
];
export function Guide({ onArticle }: { onArticle: (index: number) => void }) {
  return <section className="section guide" id="guide"><div className="wrap">
    <SectionHead title="Гид по холодильникам" />
    <div className="guide-grid">
      <button type="button" className="guide-main" onClick={() => onArticle(0)}><img src={media('guide.webp')} width="900" height="600" alt="" loading="lazy" /><span><small>{articles[0].category}</small><strong>{articles[0].title}</strong><ArrowRight size={23} /></span></button>
      <div className="guide-list">{articles.slice(1).map(({title:label,intro,icon:Icon},i) => <button type="button" key={label} onClick={() => onArticle(i+1)}><span className="round-icon"><Icon size={21} /></span><span><strong>{label}</strong><small>{intro}</small></span><ArrowRight size={20} /></button>)}</div>
    </div>
    <div className="consult"><span className="round-icon"><SlidersHorizontal size={24} /></span><div><h3>Готовы подобрать холодильник?</h3><p>Начните с габаритов ниши и нужного объёма.</p></div><button type="button" className="button primary" onClick={() => jumpToSection('finder')}>Открыть подбор <ArrowRight size={18} /></button></div>
  </div></section>;
}

export function Footer({ navigation }: { navigation: Navigation }) {
  return <footer className="footer"><div className="wrap">
    <div className="footer-grid">
      <div className="footer-intro"><h2>Холодильники и морозильники</h2><p>Демонстрационная витрина холодильной техники.</p></div>
      <div><h2>Каталог</h2><button type="button" onClick={() => navigation.chooseCategory('fridge')}>Холодильники</button><button type="button" onClick={() => navigation.chooseCategory('freezer')}>Морозильные камеры</button><button type="button" onClick={() => navigation.chooseCategory('chest')}>Морозильные лари</button></div>
      <div><h2>Выбор техники</h2><button type="button" onClick={() => jumpToSection('guide')}>Гид по холодильникам</button><button type="button" onClick={() => navigation.open('filters')}>Подбор по параметрам</button><button type="button" onClick={() => navigation.open('compare')}>Сравнение моделей</button></div>
    </div>
  </div></footer>;
}
