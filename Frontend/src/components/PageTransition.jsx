import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Wraps the entire app's <Routes> and triggers a fade+slide entrance on every navigation.
 * Also optionally renders a floating particle background on dashboard pages.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [animClass, setAnimClass] = useState('pt-enter');
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    if (location.pathname !== prevPath.current) {
      // Start exit
      setAnimClass('pt-exit');
      const timer = setTimeout(() => {
        setDisplayChildren(children);
        setAnimClass('pt-enter');
        prevPath.current = location.pathname;
      }, 180); // exit animation duration
      return () => clearTimeout(timer);
    } else {
      setDisplayChildren(children);
    }
  }, [children, location.pathname]);

  return <div className={animClass}>{displayChildren}</div>;
}
