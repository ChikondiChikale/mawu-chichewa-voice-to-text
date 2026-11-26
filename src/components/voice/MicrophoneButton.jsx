function MicrophoneButton({ isRecording, isTranscribing, onClick }) {
  const disabled = isTranscribing;

  return (
    <div className={`voice-mic-wrap${isRecording ? " is-recording" : ""}`}>
      <span className="voice-mic-halo" aria-hidden="true" />
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
        className="voice-mic-button"
      >
        <i
          className={`fa-solid ${
            isRecording
              ? "fa-stop text-2xl"
              : disabled
                ? "fa-spinner fa-spin text-2xl"
                : "fa-microphone"
          }`}
        />
      </button>
    </div>
  );
}

export default MicrophoneButton;