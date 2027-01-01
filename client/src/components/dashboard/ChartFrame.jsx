import { useEffect, useRef, useState } from "react";

// Holds the chart's space and draws it once it scrolls into view, so its
// entry animation is seen and charts further down do not slow the first load.
const ChartFrame = ({ height, children, className = "" }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`w-full ${className}`} style={{ minHeight: height }}>
      {visible && children}
    </div>
  );
};

export default ChartFrame;
