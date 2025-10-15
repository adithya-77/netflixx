import { useEffect, useRef } from 'react';

export const useTVNavigation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const focusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!containerRef.current) return;

      const focusableElements = containerRef.current.querySelectorAll(
        'button, [tabindex]:not([tabindex="-1"]), a, input, select, textarea'
      ) as NodeListOf<HTMLElement>;

      const currentIndex = Array.from(focusableElements).indexOf(
        focusedElementRef.current || document.activeElement as HTMLElement
      );

      let nextIndex = currentIndex;

      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          // Move up in grid (assuming 6 columns)
          nextIndex = Math.max(0, currentIndex - 6);
          break;
        
        case 'ArrowDown':
          event.preventDefault();
          // Move down in grid (assuming 6 columns)
          nextIndex = Math.min(focusableElements.length - 1, currentIndex + 6);
          break;
        
        case 'ArrowLeft':
          event.preventDefault();
          nextIndex = Math.max(0, currentIndex - 1);
          break;
        
        case 'ArrowRight':
          event.preventDefault();
          nextIndex = Math.min(focusableElements.length - 1, currentIndex + 1);
          break;
        
        case 'Enter':
        case ' ':
          event.preventDefault();
          if (focusedElementRef.current) {
            focusedElementRef.current.click();
          }
          break;
        
        case 'Escape':
          event.preventDefault();
          // Handle back button - you can customize this
          window.history.back();
          break;
        
        default:
          return; // Don't prevent default for other keys
      }

      if (nextIndex !== currentIndex && focusableElements[nextIndex]) {
        focusableElements[nextIndex].focus();
        focusedElementRef.current = focusableElements[nextIndex];
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    // Set initial focus
    if (containerRef.current) {
      const firstFocusable = containerRef.current.querySelector(
        'button, [tabindex]:not([tabindex="-1"]), a, input, select, textarea'
      ) as HTMLElement;
      
      if (firstFocusable) {
        firstFocusable.focus();
        focusedElementRef.current = firstFocusable;
      }
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return containerRef;
};
