import { useEffect, useRef, useState } from "react";

/**
 * Tracks vertical scroll direction for auto-hiding the navbar on scroll-down
 * and revealing it whenever the user scrolls back up (even from the page bottom).
 */
export function useNavbarScroll(onScrollDown?: () => void) {
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);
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

      if (currentY <= 30) {
        setIsNavbarVisible(true);
        lastScrollY = currentY;
        return;
      }

      const delta = currentY - lastScrollY;
      if (delta > 6) {
        setIsNavbarVisible(false);
        onScrollDownRef.current?.();
        lastScrollY = currentY;
      } else if (delta < -6) {
        setIsNavbarVisible(true);
        lastScrollY = currentY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { isNavbarVisible, isScrolled };
}
