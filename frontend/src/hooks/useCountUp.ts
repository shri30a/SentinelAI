import { useEffect, useState } from "react";

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    setValue(0);

    if (!target) return;

    const steps = 30;
    const increment = target / steps;
    const intervalTime = duration / steps;
    let current = 0;

    const interval = setInterval(() => {
      current += increment;

      if (current >= target) {
        setValue(target);
        clearInterval(interval);
      } else {
        setValue(Math.round(current));
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [target, duration]);

  return value;
}

export default useCountUp;