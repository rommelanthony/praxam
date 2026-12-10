// Countdown that restarts whenever `running` turns on; calls onEnd at zero.
import { useEffect, useRef, useState } from 'react';

export function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  useEffect(() => {
    if (!running) return;
    setLeft(seconds);
    const start = Date.now();
    const t = setInterval(() => {
      const l = Math.max(0, seconds - Math.floor((Date.now() - start) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(t);
        endRef.current();
      }
    }, 200);
    return () => clearInterval(t);
  }, [seconds, running]);
  return left;
}
