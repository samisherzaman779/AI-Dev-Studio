'use client';

import { useEffect, useState } from 'react';

export function StudioClock() {
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'UTC',
        }).format(new Date()),
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="mono" suppressHydrationWarning>
      <span className="live-dot" style={{ marginRight: 10, verticalAlign: 'middle' }} aria-hidden="true" />
      STUDIO CLOCK · {time} UTC
    </span>
  );
}
