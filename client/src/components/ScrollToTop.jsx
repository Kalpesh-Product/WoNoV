// components/ScrollToTop.jsx
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = ({ targetId = "scrollable-content" }) => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const container = document.getElementById(targetId);
    if (container) {
      container.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, targetId]);

  return null;
};

export default ScrollToTop;
