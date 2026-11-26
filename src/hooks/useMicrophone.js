import { useEffect, useRef, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

function formatFinishedTranscript(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([.!?,;:])(?=\S)/g, "$1 ")
    .trim();
}

function useMicrophone() {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState("");

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] =
    useState("");
  const [isUpdatingTranscript, setIsUpdatingTranscript] = useState(false);

  const [transcript, setTranscript] = useState("");
  const [history, setHistory] = useState(() => {
    if (typeof window === "undefined") return [];

    try {
      return JSON.parse(localStorage.getItem("mawu-history") || "[]");
    } catch (error) {
      console.error("Failed to load transcript history:", error);
      return [];
    }
  });

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const recognitionSupportedRef = useRef(false);
  const isRecordingRef = useRef(false);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const pendingTranscriptionRef = useRef(null);
  const transcriptionWorkerRef = useRef(null);
  const finalTranscriptionRef = useRef(false);

  const processTranscriptionQueue = async () => {
    if (transcriptionWorkerRef.current) {
      return transcriptionWorkerRef.current;
    }

    transcriptionWorkerRef.current = (async () => {
      while (pendingTranscriptionRef.current) {
        const job = pendingTranscriptionRef.current;
        pendingTranscriptionRef.current = null;
        await sendAudioToBackend(job.blob, job.isFinal);
      }
    })();

    try {
      await transcriptionWorkerRef.current;
    } finally {
      transcriptionWorkerRef.current = null;
      if (pendingTranscriptionRef.current) {
        processTranscriptionQueue();
      }
    }
  };

  const queueTranscription = (blob, isFinal = false) => {
    pendingTranscriptionRef.current = { blob, isFinal };
    if (isFinal) finalTranscriptionRef.current = true;
    return processTranscriptionQueue();
  };

  const saveTranscriptToHistory = (text) => {
    const normalizedText = text?.trim();

    if (!normalizedText) {
      return;
    }

    setHistory((current) => {
      const previous = current[0]?.text === normalizedText ? current : current;

      if (previous[0]?.text === normalizedText) {
        return previous;
      }

      return [
        {
          id: Date.now() + Math.random(),
          text: normalizedText,
          createdAt: new Date().toISOString(),
        },
        ...previous,
      ].slice(0, 6);
    });
  };

  const updateHistoryEntry = (id, text) => {
    setHistory((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, text } : entry
      )
    );
  };

  const deleteHistoryEntry = (id) => {
    setHistory((current) => current.filter((entry) => entry.id !== id));
  };

  const startRecording = async () => {
    if (isTranscribing) {
      return;
    }

    try {
      setError("");
      setTranscriptionError("");
      setTranscript("");
      finalTranscriptionRef.current = false;
      pendingTranscriptionRef.current = null;

      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Your browser does not support microphone access."
        );
        return;
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      streamRef.current = stream;
      audioChunksRef.current = [];

      let mimeType = "";

      if (
        MediaRecorder.isTypeSupported(
          "audio/webm;codecs=opus"
        )
      ) {
        mimeType = "audio/webm;codecs=opus";
      } else if (
        MediaRecorder.isTypeSupported("audio/webm")
      ) {
        mimeType = "audio/webm";
      } else if (
        MediaRecorder.isTypeSupported("audio/mp4")
      ) {
        mimeType = "audio/mp4";
      }

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);

          if (
            recorder.state === "recording" &&
            !recognitionSupportedRef.current
          ) {
            const liveBlob = new Blob(audioChunksRef.current, {
              type: recorder.mimeType || "audio/webm",
            });
            queueTranscription(liveBlob);
          }
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(
          audioChunksRef.current,
          {
            type:
              recorder.mimeType ||
              "audio/webm",
          }
        );

        if (streamRef.current) {
          streamRef.current
            .getTracks()
            .forEach((track) => track.stop());

          streamRef.current = null;
        }

        if (!recognitionSupportedRef.current) {
          await queueTranscription(blob, true);
        }
      };

      recorder.onerror = (event) => {
        console.error(
          "MediaRecorder error:",
          event.error
        );

        setError(
          "There was a problem while recording."
        );

        setIsRecording(false);
      };

      recorder.start(4000);

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "ny-MW";

        recognition.onresult = (event) => {
          let finalText = "";
          let interimText = "";

          for (let index = 0; index < event.results.length; index += 1) {
            const result = event.results[index];

            if (result.isFinal) {
              finalText += result[0].transcript;
            } else {
              interimText += result[0].transcript;
            }
          }

          setTranscript(formatFinishedTranscript(`${finalText} ${interimText}`));
          setTranscriptionError("");
        };

        recognition.onerror = (event) => {
          if (event.error !== "aborted" && event.error !== "no-speech") {
            console.error("Live speech recognition error:", event.error);
          }
        };

        recognition.onend = () => {
          if (isRecordingRef.current) {
            try {
              recognition.start();
            } catch {
              // The recognition session may already be restarting.
            }
          }
        };

        recognitionRef.current = recognition;
        recognitionSupportedRef.current = true;
        recognition.start();
      }

      isRecordingRef.current = true;
      setIsRecording(true);

    } catch (err) {
      console.error(
        "Microphone error:",
        err
      );

      if (err.name === "NotAllowedError") {
        setError(
          "Microphone permission was denied. Please allow microphone access."
        );
      } else if (err.name === "NotFoundError") {
        setError(
          "No microphone was found on this device."
        );
      } else if (
        err.name === "NotReadableError"
      ) {
        setError(
          "Your microphone is being used by another application."
        );
      } else {
        setError(
          "Unable to access the microphone."
        );
      }

      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    isRecordingRef.current = false;

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    const recorder =
      mediaRecorderRef.current;

    if (
      recorder &&
      recorder.state !== "inactive"
    ) {
      recorder.stop();
    }

    setIsRecording(false);
  };

  const sendAudioToBackend = async (blob, isFinal) => {
    try {
      if (isFinal) {
        setIsTranscribing(true);
        setTranscriptionError("");
      } else {
        setIsUpdatingTranscript(true);
      }

      const formData = new FormData();

      formData.append(
        "audio",
        blob,
        "mawu-recording.webm"
      );

      console.log(
        "Sending audio to MAWU backend..."
      );

      const response = await fetch(
        `${API_URL}/api/transcribe`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const requestError = new Error(`Server returned ${response.status}`);
        requestError.status = response.status;
        throw requestError;
      }

      const data =
        await response.json();

      const completedTranscript =
        typeof data.transcript === "string"
          ? formatFinishedTranscript(data.transcript)
          : "";

      if (data.success && completedTranscript && !finalTranscriptionRef.current) {
        setTranscript(completedTranscript);
      } else if (isFinal && !completedTranscript) {
        setTranscriptionError(
          "No speech was recognized. Try recording again in a quieter place."
        );
      }

      return data.transcript || "";

    } catch (err) {
      console.error(
        "Transcription request failed:",
        err
      );

      if (isFinal) {
        if (err instanceof TypeError || [502, 503, 504].includes(err.status)) {
          setTranscriptionError(
            "Transcription service is unavailable. Check your connection and try again."
          );
        } else if ([401, 403].includes(err.status)) {
          setTranscriptionError(
            "Transcription service credentials were rejected. Please try again later."
          );
        } else {
          setTranscriptionError(
            "Transcription failed. Check the backend logs and try again."
          );
        }
      }

      return "";

    } finally {
      if (isFinal) {
        setIsTranscribing(false);
      } else {
        setIsUpdatingTranscript(false);
      }
    }
  };

  const toggleRecording = () => {
    if (isTranscribing) {
      return;
    }

    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("mawu-history", JSON.stringify(history));
      } catch (error) {
        console.error("Failed to save transcript history:", error);
      }
    }
  }, [history]);

  useEffect(() => {
    return () => {
      isRecordingRef.current = false;

      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !==
          "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) =>
            track.stop()
          );
      }
    };
  }, []);

  return {
    isRecording,
    error,
    isTranscribing,
    transcriptionError,
    isUpdatingTranscript,
    transcript,
    history,
    setTranscript,
    saveTranscript: saveTranscriptToHistory,
    updateHistoryEntry,
    deleteHistoryEntry,
    startRecording,
    stopRecording,
    toggleRecording,
  };
}

export default useMicrophone;