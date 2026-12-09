import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
export function OnboardingSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    ref.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog role="dialog" ref={ref} className="onboarding-sheet" aria-label={title} onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <header><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}><X size={22}/></button></header>
    <div className="onboarding-sheet-body">{children}</div>
  </dialog>;
}
