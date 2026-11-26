function TranscriptBox({
  transcript,
  setTranscript,
  onCopy,
  onClear,
  onShare,
  isTranscribing,
  statusMessage,
}) {
  const hasText = transcript.trim().length > 0;

  return (
    <div className="overflow-hidden rounded-[22px] border border-[#dfe8e9] bg-white shadow-[0_12px_35px_rgba(28,63,71,0.06)]">
      <div className="flex items-center justify-between border-b border-[#edf1f2] px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf1ff] text-[#146bfa]">
            <i className="fa-solid fa-file-lines"></i>
          </div>

          <div>
            <h2 className="font-display text-base font-semibold text-[#18303a]">Transcription</h2>
            <p className="mt-0.5 text-[11px] text-[#72858c]">Your Chichewa text</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-[#dce7e9] bg-[#f7f9fa] px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-[#587078] sm:block">
            CHICHEWA
          </span>
          <i className="fa-solid fa-ellipsis text-[#91a1a6]"></i>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {statusMessage && (
          <div className={`mb-3 rounded-lg border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] ${statusMessage === "Ready" ? "border-[#dce7e9] bg-[#f7f9fa] text-[#71868c]" : statusMessage === "Recording" ? "border-[#9be7cf] bg-[#e9faf4] text-[#087d5b]" : "border-[#dce7e9] bg-[#f3f7ff] text-[#146bfa]"}`}>
            {statusMessage}
          </div>
        )}

        <div className="min-h-[190px] rounded-[14px] border border-[#e5edef] bg-[#fbfcfc] p-4">
          <textarea
            value={transcript}
            onChange={(event) => setTranscript(event.target.value)}
            placeholder={isTranscribing ? "Transcribing your audio..." : "Mawu anu adzawonekera apa..."}
            rows="5"
            className={`w-full resize-none bg-transparent text-sm leading-7 outline-none ${
              hasText ? "text-[#18303a]" : "text-[#96a5aa]"
            }`}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasText}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#72858c] transition hover:bg-[#f1f5f6] hover:text-[#18303a] disabled:opacity-35"
          >
            <i className="fa-solid fa-trash-can"></i>
            Clear
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCopy}
              disabled={!hasText}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfe8e9] bg-white text-[#587078] transition hover:border-[#146bfa] hover:text-[#146bfa] disabled:opacity-35"
              aria-label="Copy transcript"
            >
              <i className="fa-regular fa-copy"></i>
            </button>

            <button
              type="button"
              onClick={onShare}
              disabled={!hasText}
              className="flex h-10 items-center gap-2 rounded-xl bg-[#146bfa] px-4 text-xs font-semibold text-white transition hover:bg-[#0759df] disabled:opacity-35"
            >
              <i className="fa-solid fa-share-nodes"></i>
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TranscriptBox;