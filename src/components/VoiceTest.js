
import React from "react";
import useVoiceRecognition from "../hooks/useVoiceRecognition";

function VoiceTest() {
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
  } = useVoiceRecognition((command) => {
    console.log("Recognized command:", command);
  });

  return (
    <div style={{ padding: "20px" }}>
      <h2>Voice Recognition Test</h2>

      <button onClick={startListening} disabled={isListening}>
        Start Listening
      </button>

      <button onClick={stopListening} disabled={!isListening}>
        Stop Listening
      </button>

      <p>
        Status: {isListening ? "Listening..." : "Not listening"}
      </p>

      <p>Recognized speech: {transcript}</p>
    </div>
  );
}

export default VoiceTest;
