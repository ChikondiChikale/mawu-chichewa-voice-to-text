function BottomNavigation({ onHomeClick, onHistoryClick, activeTab }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[560px] px-3 pb-[max(10px,env(safe-area-inset-bottom))]">
      <div className="rounded-[20px] border border-[#dfe8e9] bg-white/90 px-2 py-2 shadow-[0_-10px_25px_rgba(24,48,58,0.08)] backdrop-blur-xl">
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={onHomeClick}
            className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 transition ${
              activeTab === "home"
                ? "bg-[#eaf1ff] text-[#146bfa] shadow-sm"
                : "text-[#829399] hover:bg-[#f3f7f8] hover:text-[#146bfa]"
            }`}
          >
            <i className="fa-solid fa-house text-base"></i>
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          <button
            type="button"
            onClick={onHistoryClick}
            className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 transition ${
              activeTab === "history"
                ? "bg-[#eaf1ff] text-[#146bfa] shadow-sm"
                : "text-[#829399] hover:bg-[#f3f7f8] hover:text-[#146bfa]"
            }`}
          >
            <i className="fa-solid fa-clock-rotate-left text-base"></i>
            <span className="text-[10px] font-semibold">History</span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[#829399] transition hover:bg-[#f3f7f8] hover:text-[#146bfa]"
          >
            <i className="fa-regular fa-star text-base"></i>
            <span className="text-[10px] font-semibold">Favorites</span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[#829399] transition hover:bg-[#f3f7f8] hover:text-[#146bfa]"
          >
            <i className="fa-solid fa-gear text-base"></i>
            <span className="text-[10px] font-semibold">Settings</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default BottomNavigation;