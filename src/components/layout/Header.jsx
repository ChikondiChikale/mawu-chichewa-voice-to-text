function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#171717] bg-[#050505]/90 backdrop-blur-xl">

      <div className="mx-auto flex h-[68px] max-w-4xl items-center justify-between px-4 sm:px-6">

        {/* Logo */}
        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4C430] text-[#050505] shadow-[0_0_20px_rgba(244,196,48,0.12)]">
            <i className="fa-solid fa-microphone text-base"></i>
          </div>

          <div>
            <div className="flex items-center gap-2">

              <h1 className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                MAWU
              </h1>

              <span className="rounded-full border border-[#292929] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#666]">
                Beta
              </span>

            </div>

            <p className="text-[10px] text-[#666]">
              Chichewa Voice to Text
            </p>
          </div>

        </div>

        {/* Language */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-[#242424] bg-[#101010] px-3 py-2 text-xs font-semibold text-[#B5B5B5] transition hover:border-[#F4C430] hover:text-[#F4C430]"
        >
          <i className="fa-solid fa-language text-[#F4C430]"></i>

          <span>Chichewa</span>

          <i className="fa-solid fa-chevron-down text-[9px] text-[#555]"></i>
        </button>

      </div>

    </header>
  );
}

export default Header;