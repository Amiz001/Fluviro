import { Ico } from './Icons'

export default function LogoutModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200]">
      <div className="bg-white rounded-2xl p-8 w-80 shadow-2xl text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 text-red-500">
          <Ico n="logout" size={22}/>
        </div>
        <h3 className="text-lg font-bold text-[#1C1C1C] mb-2">Sign Out?</h3>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">You'll be signed out of Aqua. Unsaved changes may be lost.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors">Sign Out</button>
        </div>
      </div>
    </div>
  );
}