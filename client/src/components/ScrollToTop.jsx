// components/ScrollToTop.jsx
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = ({ targetId = "scrollable-content", preserveWithinPath }) => {
  const { pathname } = useLocation();
  const previousPath = useRef(null);

  useLayoutEffect(() => {
    const withinPreservedSection = (path) =>
      preserveWithinPath &&
      typeof path === "string" &&
      (path === preserveWithinPath || path.startsWith(`${preserveWithinPath}/`));
    const preserveScroll =
      withinPreservedSection(previousPath.current) &&
      withinPreservedSection(pathname);
    previousPath.current = pathname;
    if (preserveScroll) return;
    const container = document.getElementById(targetId);
    if (container) {
      container.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, preserveWithinPath, targetId]);

  return null;
};

export default ScrollToTop;
