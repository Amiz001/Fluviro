import { useEffect } from 'react'

export default function Toast({ msg, duration = 2500, onDone }) {
  useEffect(() => {
    const t = setTimeout(() => {
      onDone?.();
    }, duration);

    return () => clearTimeout(t);
  }, [onDone, duration]);

  return (
    <div className="fixed bottom-0 right-5 bg-[#00377F] text-white text-sm font-semibold px-6 py-3 rounded-full shadow-2xl z-[300]">
      ✓ {msg}
    </div>
  );
}