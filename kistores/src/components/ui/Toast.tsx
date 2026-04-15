// src/components/ui/Toast.tsx

import { useEffect, useState } from 'react';

interface Props {
  message: string;
  duration?: number;
  onDone?: () => void;
}

export function Toast({ message, duration = 2500, onDone }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, duration);
    return () => clearTimeout(t);
  }, [duration, onDone]);

  if (!visible) return null;
  return <div className="toast">{message}</div>;
}
