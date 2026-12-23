import { useEffect } from 'react';

export function TapRippleLayer() {
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const control = target.closest('button:not(:disabled)') as HTMLElement | null;
      if (!control || control.closest('[data-no-ripple="true"]')) return;

      // Tactile spring rebound pulse on button press/release (no ripple ring)
      control.classList.remove('cg-press-pulse');
      void control.offsetWidth;
      control.classList.add('cg-press-pulse');
      window.setTimeout(() => {
        control.classList.remove('cg-press-pulse');
      }, 400);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true, capture: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    };
  }, []);

  return null;
}
