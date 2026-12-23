import { useEffect, useRef, useState } from "react";

/**
 * Tracks vertical scroll state for transitioning the transparent hero navbar
 * into its dark sticky state while keeping it visible on scroll.
 */
export function useNavbarScroll(onScrollDown?: () => void) {
  const [isNavbarVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const onScrollDownRef = useRef(onScrollDown);
  onScrollDownRef.current = onScrollDown;

  useEffect(() => {
    if (typeof window === "undefined") return;
    let lastScrollY = Math.max(0, window.scrollY || 0);
    setIsScrolled(lastScrollY > 40);

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY || 0);
      setIsScrolled(currentY > 40);

      const delta = currentY - lastScrollY;
      if (delta > 6) {
        onScrollDownRef.current?.();
      }
      lastScrollY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { isNavbarVisible, isScrolled };
}
