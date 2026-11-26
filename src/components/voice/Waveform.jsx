function Waveform({ isRecording }) {
  const bars = [
    18, 26, 14, 34, 22, 42, 30, 48,
    25, 38, 55, 32, 62, 40, 72, 48,
    80, 55, 68, 44, 86, 58, 74, 42,
    64, 35, 52, 30, 44, 24, 36, 18,
    28, 14, 22, 12, 18, 10, 15, 8,
  ];

  return (
    <div className="relative">
      {isRecording && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-64 rounded-full bg-[#13a879]/10 blur-3xl" />
        </div>
      )}

      <div className="relative flex h-16 items-center justify-center gap-[4px] overflow-hidden rounded-[14px] border border-[#e5edef] bg-[#f7f9fa] px-5">
        {bars.map((height, index) => (
          <span
            key={index}
            className={`w-[4px] rounded-full transition-all duration-300 ${
              isRecording ? "animate-pulse bg-[#13a879]" : "bg-[#cad5d9]"
            }`}
            style={{
              height: isRecording ? `${height}%` : "8px",
              animationDelay: `${index * 35}ms`,
              opacity: isRecording ? 0.45 + (index % 5) * 0.12 : 0.7,
              boxShadow: isRecording ? "0 0 14px rgba(19,168,121,0.2)" : "none",
            }}
          />
        ))}

        <div className="pointer-events-none absolute inset-x-5 top-1/2 h-px bg-[#18303a]/[0.04]" />
      </div>
    </div>
  );
}

export default Waveform;