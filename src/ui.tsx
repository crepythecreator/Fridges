import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Refrigerator, X } from 'lucide-react';
import { media, title, type Product } from './model';
import { useShop } from './store';

export function jumpToSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const target = section.matches('main') ? section : section.querySelector('h2') ?? section;
  target.tabIndex = -1;
  section.scrollIntoView({ block: 'start' });
  target.focus({ preventScroll: true });
}

export function SectionHead({ eyebrow, title: heading, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return <div className="section-head">
    <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{heading}</h2></div>
    {children}
  </div>;
}

export function ProductImage({ product, lazy = true }: { product: Product; lazy?: boolean }) {
  return product.image
    ? <img src={media(product.image)} alt={title(product)} width="360" height="400" loading={lazy ? 'lazy' : 'eager'} decoding="async" />
    : <span className="no-photo"><Refrigerator aria-hidden="true" /><small>Фото отсутствует</small></span>;
}

export function Sheet({ label, children, onClose, wide = false }: { label: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { notice } = useShop();
  const initialNotice = useRef(notice);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} className={wide ? 'sheet sheet-wide' : 'sheet'} onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="sheet-inner">
      <div className="sheet-heading"><h2 id={id}>{label}</h2><button className="icon-btn" type="button" onClick={onClose} aria-label="Закрыть"><X /></button></div>
      {children}
    </div>
    <div className="sheet-status" role="status">{notice && notice !== initialNotice.current ? notice.text : null}</div>
  </dialog>;
}

