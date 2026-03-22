import { useEffect } from 'react'

export default function Toast({ msg, onDone }) {
  useEffect(()=>{ const t=setTimeout(onDone,2500); return()=>clearTimeout(t); },[onDone]);
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#00377F] text-white text-sm font-semibold px-6 py-3 rounded-full shadow-2xl z-[300]"
      style={{animation:"fadeUp 0.3s ease"}}>
      ✓ {msg}
    </div>
  );
}