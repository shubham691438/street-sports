import { Suspense, useEffect, useRef, useState } from 'react';

// Holds back heavy sections until the visitor scrolls near them
const WhenVisible = ({ className, children }) => {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setShow(true), { rootMargin: '400px' });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} className={className}>{show && <Suspense fallback={null}>{children}</Suspense>}</div>;
};

export default WhenVisible;
