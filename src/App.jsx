import { useState, useCallback, useRef, useEffect } from "react";
import { removeBackground } from "@imgly/background-removal";
import "./index.css";

/* ─── helpers ──────────────────────────────────────────────── */
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

/* ─── sub-components ─────────────────────────────────────────── */

function ProgressBar({ value, label }) {
  return (
    <div style={{ width: "100%" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 8,
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        color: "var(--text-muted)",
        letterSpacing: "0.05em"
      }}>
        <span style={{ color: "var(--accent)", textTransform: "uppercase" }}>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div style={{
        height: 2,
        background: "var(--border)",
        borderRadius: 1,
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          width: `${value}%`,
          background: "var(--accent)",
          transition: "width 0.3s ease",
          boxShadow: "0 0 8px var(--accent)",
        }} />
      </div>
    </div>
  );
}

function CompareSlider({ original, result }) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return;
      handleMove(e.touches ? e.touches[0].clientX : e.clientX);
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [handleMove]);

  return (
    <div style={{ width: "100%", position: "relative" }}>
      {/* Labels */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        {["ORIGINAL", "RESULT"].map((lbl, i) => (
          <span key={lbl} style={{
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.15em",
            color: i === 1 ? "var(--accent)" : "var(--text-muted)",
          }}>{lbl}</span>
        ))}
      </div>

      {/* Compare area */}
      <div
        ref={containerRef}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1/1",
          maxHeight: 480,
          overflow: "hidden",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border)",
          cursor: "col-resize",
          userSelect: "none",
        }}
        onMouseDown={(e) => { dragging.current = true; handleMove(e.clientX); }}
        onTouchStart={(e) => { dragging.current = true; handleMove(e.touches[0].clientX); }}
      >
        {/* Result (right) — checkerboard */}
        <div className="checkerboard" style={{ position: "absolute", inset: 0 }}>
          <img src={result} alt="result" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
        </div>

        {/* Original (left) — clipped */}
        <div style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
          background: "var(--surface-2)",
        }}>
          <img src={original} alt="original" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
        </div>

        {/* Divider handle */}
        <div style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${sliderPos}%`,
          transform: "translateX(-50%)",
          width: 2,
          background: "var(--accent)",
          boxShadow: "0 0 12px var(--accent)",
          pointerEvents: "none",
        }}>
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 20px var(--accent)",
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M5 4L1 8L5 12M11 4L15 8L11 12" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function DropZone({ onFile, disabled }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const processFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile]);

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        position: "relative",
        border: `1px dashed ${dragging ? "var(--accent)" : "var(--border-bright)"}`,
        borderRadius: "var(--radius-lg)",
        padding: "64px 32px",
        textAlign: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "border-color 0.2s, background 0.2s",
        background: dragging ? "var(--accent-glow)" : "transparent",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => processFile(e.target.files[0])}
        disabled={disabled}
      />

      {/* Icon */}
      <div style={{
        width: 56,
        height: 56,
        margin: "0 auto 20px",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-bright)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface-2)",
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
        </svg>
      </div>

      <p style={{ fontFamily: "var(--font-display)", fontSize: 15, letterSpacing: "0.05em", marginBottom: 8 }}>
        DROP IMAGE HERE
      </p>
      <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em" }}>
        OR CLICK TO BROWSE · PNG, JPG, WEBP
      </p>
    </div>
  );
}

/* ─── main app ──────────────────────────────────────────────── */
export default function App() {
  const [state, setState] = useState("idle"); // idle | loading | done | error
  const [original, setOriginal] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState({ value: 0, label: "Initialising" });
  const [fileInfo, setFileInfo] = useState(null);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    setError(null);
    setResult(null);
    setProgress({ value: 0, label: "Loading model" });
    setState("loading");
    setFileInfo({ name: file.name, size: formatBytes(file.size), type: file.type });

    const originalUrl = URL.createObjectURL(file);
    setOriginal(originalUrl);

    try {
      const blob = await removeBackground(file, {
        progress: (key, current, total) => {
          const pct = total > 0 ? (current / total) * 100 : 0;
          const labels = {
            "fetch:bundle": "Downloading model",
            "fetch:inference": "Downloading inference",
            "compute:inference": "Processing image",
          };
          setProgress({ value: pct, label: labels[key] || key });
        },
        output: { format: "image/png", quality: 1 },
      });

      const resultUrl = URL.createObjectURL(blob);
      setResult(resultUrl);
      setState("done");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to remove background");
      setState("error");
    }
  }, []);

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result;
    a.download = fileInfo?.name
      ? fileInfo.name.replace(/\.[^.]+$/, "") + "_cutout.png"
      : "cutout.png";
    a.click();
  };

  const handleReset = () => {
    if (original) URL.revokeObjectURL(original);
    if (result) URL.revokeObjectURL(result);
    setOriginal(null);
    setResult(null);
    setFileInfo(null);
    setError(null);
    setState("idle");
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      background: "var(--bg)",
    }}>

      {/* ── Header ── */}
      <header style={{
        padding: "20px 32px",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            letterSpacing: "0.08em",
            color: "var(--accent)",
          }}>CUTOUT</span>
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
          }}>CLIENT-SIDE · PRIVATE · FREE</span>
        </div>

        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "var(--text-muted)",
          letterSpacing: "0.08em",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <span style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--accent)",
            boxShadow: "0 0 6px var(--accent)",
          }} />
          RUNS IN YOUR BROWSER
        </div>
      </header>

      {/* ── Main ── */}
      <main style={{
        flex: 1,
        padding: "48px 32px",
        maxWidth: 960,
        margin: "0 auto",
        width: "100%",
      }}>

        {/* Hero text */}
        {state === "idle" && (
          <div style={{ marginBottom: 48 }}>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 6vw, 72px)",
              lineHeight: 1,
              letterSpacing: "-0.02em",
              marginBottom: 16,
            }}>
              REMOVE<br />
              <span style={{ color: "var(--text-dim)" }}>BACKGROUND</span>
            </h1>
            <p style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "var(--text-muted)",
              letterSpacing: "0.08em",
              maxWidth: 420,
            }}>
              YOUR IMAGE NEVER LEAVES YOUR DEVICE. AI RUNS ENTIRELY IN THE BROWSER USING WEBASSEMBLY + ONNX RUNTIME.
            </p>
          </div>
        )}

        {/* ── Upload zone ── */}
        {state === "idle" && (
          <DropZone onFile={handleFile} />
        )}

        {/* ── Loading ── */}
        {state === "loading" && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 32,
            alignItems: "start",
          }}>
            {/* Original preview */}
            <div>
              <div style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.15em",
                color: "var(--text-muted)",
                marginBottom: 12,
              }}>INPUT</div>
              <div style={{
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                overflow: "hidden",
                background: "var(--surface)",
                aspectRatio: "1/1",
              }}>
                {original && (
                  <img src={original} alt="original" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                )}
              </div>
            </div>

            {/* Progress */}
            <div style={{ paddingTop: 40 }}>
              <div style={{
                fontFamily: "var(--font-display)",
                fontSize: 24,
                letterSpacing: "0.05em",
                marginBottom: 32,
              }}>PROCESSING<span style={{ color: "var(--accent)", animation: "blink 1s infinite" }}>_</span></div>

              <ProgressBar value={progress.value} label={progress.label} />

              {fileInfo && (
                <div style={{
                  marginTop: 32,
                  padding: 16,
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>FILE</span><span style={{ color: "var(--text)" }}>{fileInfo.name}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>SIZE</span><span style={{ color: "var(--text)" }}>{fileInfo.size}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>TYPE</span><span style={{ color: "var(--text)" }}>{fileInfo.type}</span>
                  </div>
                </div>
              )}

              <p style={{
                marginTop: 24,
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--text-dim)",
                letterSpacing: "0.05em",
              }}>
                FIRST RUN DOWNLOADS ~70MB MODEL. SUBSEQUENT RUNS USE CACHE.
              </p>
            </div>
          </div>
        )}

        {/* ── Result ── */}
        {state === "done" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {/* Top bar */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}>
              <div style={{
                fontFamily: "var(--font-display)",
                fontSize: 20,
                letterSpacing: "0.05em",
              }}>
                DONE <span style={{ color: "var(--accent)" }}>✓</span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={handleReset}
                  style={{
                    padding: "10px 20px",
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    background: "transparent",
                    border: "1px solid var(--border-bright)",
                    color: "var(--text-muted)",
                    borderRadius: "var(--radius)",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => {
                    e.target.style.borderColor = "var(--text)";
                    e.target.style.color = "var(--text)";
                  }}
                  onMouseLeave={e => {
                    e.target.style.borderColor = "var(--border-bright)";
                    e.target.style.color = "var(--text-muted)";
                  }}
                >
                  NEW IMAGE
                </button>
                <button
                  onClick={handleDownload}
                  style={{
                    padding: "10px 24px",
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    background: "var(--accent)",
                    border: "1px solid var(--accent)",
                    color: "#000",
                    borderRadius: "var(--radius)",
                    cursor: "pointer",
                    fontWeight: 500,
                    boxShadow: "0 0 20px var(--accent-glow)",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = "var(--accent-dark)";
                    e.target.style.borderColor = "var(--accent-dark)";
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = "var(--accent)";
                    e.target.style.borderColor = "var(--accent)";
                  }}
                >
                  ↓ DOWNLOAD PNG
                </button>
              </div>
            </div>

            {/* Slider */}
            <CompareSlider original={original} result={result} />

            {/* Info row */}
            <div style={{
              padding: "12px 16px",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "var(--text-muted)",
              letterSpacing: "0.08em",
              display: "flex",
              gap: 24,
              flexWrap: "wrap",
            }}>
              <span>DRAG SLIDER TO COMPARE</span>
              <span style={{ color: "var(--border-bright)" }}>·</span>
              <span>OUTPUT FORMAT: PNG (TRANSPARENT)</span>
              <span style={{ color: "var(--border-bright)" }}>·</span>
              <span>PROCESSED LOCALLY</span>
            </div>
          </div>
        )}

        {/* ── Error ── */}
        {state === "error" && (
          <div style={{
            padding: 32,
            border: "1px solid var(--danger)",
            borderRadius: "var(--radius-lg)",
            textAlign: "center",
          }}>
            <div style={{
              fontFamily: "var(--font-display)",
              fontSize: 20,
              letterSpacing: "0.05em",
              color: "var(--danger)",
              marginBottom: 12,
            }}>ERROR</div>
            <p style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 24,
            }}>{error}</p>
            <button
              onClick={handleReset}
              style={{
                padding: "10px 24px",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.1em",
                background: "transparent",
                border: "1px solid var(--border-bright)",
                color: "var(--text)",
                borderRadius: "var(--radius)",
                cursor: "pointer",
              }}
            >
              TRY AGAIN
            </button>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        padding: "16px 32px",
        borderTop: "1px solid var(--border)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
      }}>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "var(--text-dim)",
          letterSpacing: "0.08em",
        }}>
          POWERED BY @IMGLY/BACKGROUND-REMOVAL + ONNX RUNTIME
        </span>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "var(--text-dim)",
          letterSpacing: "0.08em",
        }}>
          ZERO SERVER · ZERO UPLOAD
        </span>
      </footer>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
