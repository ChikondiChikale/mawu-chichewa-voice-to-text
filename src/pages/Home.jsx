import { useEffect, useState } from "react";
import MicrophoneButton from "../components/voice/MicrophoneButton";
import useMicrophone from "../hooks/useMicrophone";

function Home() {
  const {
    isRecording,
    error,
    isTranscribing,
    isUpdatingTranscript,
    transcriptionError,
    transcript,
    history,
    setTranscript,
    saveTranscript,
    updateHistoryEntry,
    deleteHistoryEntry,
    toggleRecording,
  } = useMicrophone();

  const [recordingTime, setRecordingTime] = useState(0);
  const [currentView, setCurrentView] = useState("home");
  const [historyIndex, setHistoryIndex] = useState(0);
  const [saveNotice, setSaveNotice] = useState("");

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setRecordingTime((previous) => previous + 1);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isRecording]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const displayedTranscript = transcript ?? "";
  const historyEntry = history[historyIndex];
  const activeTranscript =
    currentView === "history"
      ? historyEntry?.text ?? ""
      : displayedTranscript;
  const handleCopy = async () => {
    if (!activeTranscript.trim()) return;

    try {
      await navigator.clipboard.writeText(activeTranscript);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleClear = () => {
    if (currentView === "history" && historyEntry) {
      deleteHistoryEntry(historyEntry.id);
      setHistoryIndex((index) =>
        Math.max(0, Math.min(index, history.length - 2))
      );
    } else {
      setTranscript("");
    }
  };

  const handleSave = () => {
    if (!activeTranscript.trim()) return;

    saveTranscript(activeTranscript);
    if (currentView === "home") setTranscript("");
    setSaveNotice("Saved to history");
    window.setTimeout(() => setSaveNotice(""), 2500);
  };

  const handleStop = () => {
    if (isRecording) toggleRecording();
  };

  const handleToggleRecording = () => {
    if (!isRecording) setRecordingTime(0);
    toggleRecording();
  };

  const handleShare = async () => {
    if (!activeTranscript.trim()) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Chichewa Voice to Text",
          text: activeTranscript,
        });
      } catch {
        console.log("Share cancelled.");
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="voice-stage">
      <main className="voice-device" aria-label="Chichewa voice typing">
        <div className="voice-screen">
          <section className="voice-upper">
            <div className={`voice-heading${currentView === "history" ? " is-history" : ""}`}>
              {currentView === "history" && (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentView("home")}
                    className="history-back"
                    aria-label="Back to voice typing"
                  >
                    <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryIndex((index) => Math.min(index + 1, history.length - 1))}
                    disabled={historyIndex >= history.length - 1}
                    className="history-shortcut history-next"
                    aria-label="Next older transcript"
                    title="Next older transcript"
                  >
                    <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
                  </button>
                </>
              )}
              <h1>
                {currentView === "history"
                  ? `History${history.length ? ` ${historyIndex + 1}/${history.length}` : ""}`
                  : "MAWU"}
              </h1>
              {currentView === "history" ? (
                <button
                  type="button"
                  onClick={() => setHistoryIndex((index) => Math.max(index - 1, 0))}
                  disabled={historyIndex <= 0}
                  className="history-shortcut history-previous"
                  aria-label="Previous newer transcript"
                  title="Previous newer transcript"
                >
                  <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setHistoryIndex(0);
                    setCurrentView("history");
                  }}
                  className="history-shortcut"
                  aria-label="Open transcript history"
                  title="Transcript history"
                >
                  <i className="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
                </button>
              )}
            </div>

            <textarea
              value={activeTranscript}
              onChange={(event) => {
                if (currentView === "history" && historyEntry) {
                  updateHistoryEntry(historyEntry.id, event.target.value);
                } else {
                  setTranscript(event.target.value);
                }
              }}
              placeholder={currentView === "history"
                ? "No saved transcripts yet."
                : "Your words will appear automatically as you speak..."}
              aria-label="Transcript"
              className="voice-transcript"
            />
            {error && (
              <p className="voice-message" role="alert">
                {error}
              </p>
            )}
            {transcriptionError && (
              <p className="voice-message transcription-message" role="alert">
                {transcriptionError}
              </p>
            )}
          </section>

          {saveNotice && (
            <p className="save-notice" role="status" aria-live="polite">
              {saveNotice}
            </p>
          )}

          <section className="voice-lower">
            <div className="transcript-tools">
              <button
                type="button"
                onClick={handleSave}
                disabled={!activeTranscript.trim()}
                className="screen-action"
                aria-label="Save transcript to history"
                title="Save transcript to history"
              >
                <i className="fa-solid fa-bookmark" aria-hidden="true"></i>
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeTranscript.trim()}
                className="screen-action"
                aria-label="Copy transcript"
                title="Copy transcript"
              >
                <i className="fa-regular fa-copy" aria-hidden="true"></i>
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={!activeTranscript.trim()}
                className="screen-action"
                aria-label="Share transcript"
                title="Share transcript"
              >
                <i className="fa-solid fa-share-nodes" aria-hidden="true"></i>
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!activeTranscript.trim()}
                className="screen-action"
                aria-label="Clear transcript"
                title="Clear transcript"
              >
                <i className="fa-solid fa-eraser" aria-hidden="true"></i>
                <span>Clear</span>
              </button>
            </div>

            <div className="recording-controls">
              <button
                type="button"
                onClick={handleStop}
                disabled={!isRecording}
                className="round-control"
                aria-label="Stop recording"
                title="Stop recording"
              >
                <i className="fa-solid fa-stop" aria-hidden="true"></i>
              </button>
              <span className="recording-time" aria-live="polite">
                {isRecording ? formatTime(recordingTime) : ""}
              </span>
            </div>

            <MicrophoneButton
              isRecording={isRecording}
              isTranscribing={isTranscribing}
              onClick={handleToggleRecording}
            />
            <p className="speak-prompt">
              {currentView === "history"
                ? history.length
                  ? "Saved transcript"
                  : "No saved transcripts"
                : isRecording
                  ? isUpdatingTranscript
                    ? "Writing your words..."
                    : "Listening..."
                : isTranscribing
                  ? "Preparing text..."
                  : "Speak now"}
            </p>
            {isRecording && (
              <span className="sr-only">Recording in progress</span>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Home;