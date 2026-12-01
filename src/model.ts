export type Kind = 'fridge' | 'freezer' | 'chest' | 'built-in';
export type Color = 'Белый' | 'Серебристый' | 'Графитовый' | 'Бронзовый';
export type Defrost = 'No Frost' | 'Капельное' | 'Ручное';
export type Placement = 'Сверху' | 'Снизу' | 'Без морозильника' | 'Внутри';

export interface Product {
  id: string;
  model: string;
  kind: Kind;
  tags: string[];
  price: number;
  oldPrice?: number;
  stock: boolean;
  height?: number;
  width?: number;
  depth?: number;
  volume?: number;
  netVolume?: number;
  freezerVolume?: number;
  energy?: string;
  noise?: number;
  warranty?: number;
  defrost?: Defrost;
  chambers?: number;
  placement?: Placement;
  color?: Color;
  variant?: string;
  image: string;
  openImage?: string;
  fresh?: boolean;
  special?: boolean;
}
export type ProductTab = 'all' | 'fresh' | 'sale' | 'special';
export interface Filters {
  category: string;
  query: string;
  budget: number;
  height: string;
  width: string;
  volume: string;
  chambers: string;
  placement: string;
  defrost: string;
  color: string;
}
export const maxBudget = 60000;
export const defaultFilters: Filters = {
  category: '', query: '', budget: maxBudget, height: '', width: '',
  volume: '', chambers: '', placement: '', defrost: '', color: '',
};
export const kindName: Record<Kind, string> = {
  fridge: 'Холодильник', freezer: 'Морозильная камера', chest: 'Морозильный ларь', 'built-in': 'Встраиваемый холодильник',
};
export interface Category {
  id: string; label: string; copy: string; image: string; theme: string;
}
export const categories: Category[] = [
  {id: 'double', label: 'Двухкамерные', copy: 'Холодильник и морозильник', image: 'model-01.webp', theme: 'blue'},
  {id: 'no-frost', label: 'No Frost', copy: 'Без ручной разморозки', image: 'model-05.webp', theme: 'ice'},
  {id: 'compact', label: 'Компактные', copy: 'Для небольших помещений', image: 'model-07.webp', theme: 'sand'},
  {id: 'freezer', label: 'Морозильные камеры', copy: 'Запасы на сезон', image: 'model-06.webp', theme: 'ice'},
  {id: 'single', label: 'Однокамерные', copy: 'Одна основная камера', image: 'model-08.webp', theme: 'milk'},
  {id: 'chest', label: 'Морозильные лари', copy: 'Горизонтальная загрузка', image: 'model-14.webp', theme: 'blue'},
];
export const currency = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', maximumFractionDigits: 0});
export const rubles = (value: number) => currency.format(value);
export const media = (file: string) => import.meta.env.BASE_URL + 'media/' + file;
export const title = (product: Product) => product.model;
export function dimensions(product: Product) {
  return product.height && product.width && product.depth
    ? [product.height, product.width, product.depth].map(value => value.toLocaleString('ru-RU')).join(' × ') + ' см'
    : undefined;
}
export function normalize(text: string) {
  return text.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[–—-]/g, ' ');
}
export function matchesQuery(product: Product, query: string) {
  const labels = categories.filter(category => product.tags.includes(category.id)).map(category => category.label);
  const text = normalize([title(product), kindName[product.kind], product.defrost, product.color, ...labels].join(' '));
  return normalize(query).trim().split(/\s+/).every(word => text.includes(word));
}
export function filterProducts(products: Product[], filters: Filters, tab: ProductTab = 'all') {
  return products.filter(product =>
    (!filters.category || product.kind === filters.category || product.tags.includes(filters.category))
    && matchesQuery(product, filters.query)
    && product.price <= filters.budget
    && (!filters.height || (product.height !== undefined && product.height <= Number(filters.height)))
    && (!filters.width || (product.width !== undefined && product.width <= Number(filters.width)))
    && (!filters.volume || (product.volume !== undefined && product.volume >= Number(filters.volume)))
    && (!filters.chambers || product.chambers === Number(filters.chambers))
    && (!filters.placement || product.placement === filters.placement)
    && (!filters.defrost || product.defrost === filters.defrost)
    && (!filters.color || product.color === filters.color)
    && (tab === 'all' || (tab === 'fresh' && product.fresh) || (tab === 'sale' && product.oldPrice !== undefined) || (tab === 'special' && product.special)),
  );
}
export const colorHex: Record<Color, string> = {
  'Белый': '#ffffff', 'Серебристый': '#b6bcc7', 'Графитовый': '#535b65', 'Бронзовый': '#987560',
};
export async function loadProducts(): Promise<Product[]> {
  const { default: data } = await import('./products.json');
  return data as Product[];
}
