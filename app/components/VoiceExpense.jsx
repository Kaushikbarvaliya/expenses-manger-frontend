"use client";

import React, { useState, useEffect } from "react";
import "regenerator-runtime/runtime";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

const VoiceExpense = ({ onRefresh, showToast, setView }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  // Silence detection logic
  useEffect(() => {
    let timeout;
    if (listening) {
      timeout = setTimeout(() => {
        stopListening();
      }, 5000); // 5 seconds of silence
    }
    return () => clearTimeout(timeout);
  }, [transcript, listening]);

  // Pulse effect logic for aesthetics
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    let interval;
    if (listening) {
      interval = setInterval(() => setPulse(p => !p), 800);
    } else {
      setPulse(false);
    }
    return () => clearInterval(interval);
  }, [listening]);

  if (!browserSupportsSpeechRecognition) {
    return null;
  }

  const startListening = () => {
    resetTranscript();
    // Support English (India) and Hindi/Hinglish as much as browsers allow
    SpeechRecognition.startListening({
      continuous: true,
      language: 'en-IN'
    });
  };

  const stopListening = async () => {
    SpeechRecognition.stopListening();
    if (transcript) {
      handleVoiceCommand(transcript);
    }
  };

  const handleVoiceCommand = async (text) => {
    if (!text.trim()) return;

    setIsProcessing(true);
    try {
      const storedUser = window.localStorage.getItem("expense-tracker-user");
      const authUser = storedUser ? JSON.parse(storedUser) : null;
      const token = authUser?.token;

      if (!token) {
        showToast("Please login first", "error");
        return;
      }

      // Use the API URL from environment if available, otherwise fallback to local dev port
      const apiURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

      const response = await fetch(`${apiURL}/expenses/voice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ transcript: text }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.action === "navigate") {
          if (data.target === "AllExpenses") setView("expenses");
          showToast(data.message);
        } else if (data.action === "refresh") {
          if (onRefresh) onRefresh();
          showToast(data.message);
        } else if (data.action === "created") {
          if (onRefresh) onRefresh();
          showToast(data.message);
        }
      } else {
        showToast(data.message || "Failed to process voice command", "error");
      }
    } catch (err) {
      console.error("Voice Error:", err);
      showToast("Error connecting to server", "error");
    } finally {
      setIsProcessing(false);
      resetTranscript();
    }
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Premium Transcript Tooltip */}
      {listening && (
        <div style={{
          position: "absolute",
          bottom: "100%",
          right: 0,
          marginBottom: 16,
          padding: "12px 16px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          borderRadius: 16,
          border: "1px solid var(--border)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
          width: 260,
          zIndex: 500,
          animation: "floatUp 0.3s cubic-bezier(.4,0,.2,1)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#ef4444",
              boxShadow: "0 0 8px rgba(239, 68, 68, 0.5)",
              animation: "pulseRed 1s infinite"
            }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", letterSpacing: "0.5px", textTransform: "uppercase" }}>
              Live Recording
            </span>
          </div>
          <p style={{
            margin: 0,
            fontSize: 14,
            color: transcript ? "var(--text)" : "var(--text3)",
            fontStyle: transcript ? "normal" : "italic",
            lineHeight: 1.4,
            fontWeight: 500
          }}>
            {transcript ? `"${transcript}"` : "Say something like \"Add 500 for food\""}
          </p>
        </div>
      )}

      {/* Floating Mic Button */}
      <button
        onClick={listening ? stopListening : startListening}
        disabled={isProcessing}
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.3s cubic-bezier(.4,0,.2,1)",
          border: "none",
          cursor: "pointer",
          background: listening ? "var(--red)" : "#ffffff",
          boxShadow: listening ? "0 0 25px rgba(220, 38, 38, 0.4)" : "0 4px 15px rgba(0,0,0,0.08)",
          color: listening ? "white" : "var(--accent)",
          opacity: isProcessing ? 0.5 : 1,
          transform: pulse ? "scale(1.15)" : "scale(1)"
        }}
        className="voice-fab"
        title={listening ? "Stop Recording" : "Voice Assistant"}
      >
        {isProcessing ? (
          <div className="spinner-voice" />
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {listening ? (
              <rect x="6" y="6" width="12" height="12" rx="2" />
            ) : (
              <>
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </>
            )}
          </svg>
        )}
      </button>

      <style jsx>{`
        .spinner-voice {
          width: 20px; height: 20px; border: 2.5px solid rgba(0,0,0,0.1); border-radius: 50%;
          border-top-color: currentColor; animation: rotateVoice 0.6s linear infinite;
        }
        @keyframes rotateVoice { to { transform: rotate(360deg); } }
        @keyframes pulseRed { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes floatUp { 
          from { opacity: 0; transform: translateY(10px) scale(0.95); } 
          to { opacity: 1; transform: translateY(0) scale(1); } 
        }
      `}</style>
    </div>
  );
};

export default VoiceExpense;
