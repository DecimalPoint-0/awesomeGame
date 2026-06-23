"use client";

import { useState, useRef, useEffect } from "react";
import confetti from "canvas-confetti";
import { Trophy, ArrowLeft, Share2, Check } from "lucide-react";
import styles from "./Game.module.css";

export default function PlayGame({ gameData, onReset }) {
  const { question, options, successMessage } = gameData;
  const [hasWon, setHasWon] = useState(false);
  const [buttonOffsets, setButtonOffsets] = useState({});
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);
  const lastEvade = useRef({});

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleWin = () => {
    setHasWon(true);
    triggerConfetti();
  };

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
  };

  const handleEvade = (id) => {
    if (hasWon) return;
    
    const now = Date.now();
    if (lastEvade.current[id] && now - lastEvade.current[id] < 150) {
      return; // cooldown to prevent rapid jittering
    }
    lastEvade.current[id] = now;
    
    // Generate random offsets between -250 and +250 pixels
    const maxOffset = 250;
    const randomX = (Math.random() - 0.5) * 2 * maxOffset;
    const randomY = (Math.random() - 0.5) * 2 * maxOffset;

    setButtonOffsets(prev => ({
      ...prev,
      [id]: { x: randomX, y: randomY }
    }));
  };

  const handleMouseMove = (e) => {
    if (hasWon) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    options.forEach((opt) => {
      if (!opt.isCorrect) {
        const btnElement = document.getElementById(`btn-wrapper-${opt.id}`);
        if (btnElement) {
          const rect = btnElement.getBoundingClientRect();
          
          // distance from mouse to the closest edge of the button
          const dx = Math.max(rect.left - mouseX, 0, mouseX - rect.right);
          const dy = Math.max(rect.top - mouseY, 0, mouseY - rect.bottom);
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Force field radius: 60px
          if (distance < 60) {
            handleEvade(opt.id);
          }
        }
      }
    });
  };

  return (
    <div 
      className={`glass-panel animate-fade-in ${styles.playContainer}`} 
      ref={containerRef}
      onMouseMove={handleMouseMove}
    >
      <div className={styles.headerActions}>
        {!hasWon && (
          <button onClick={onReset} className={styles.backBtn}>
            <ArrowLeft size={18} /> Back to Editor
          </button>
        )}
        <button onClick={handleShare} className={styles.shareBtn}>
          {copied ? <Check size={18} color="#10b981" /> : <Share2 size={18} />}
          {copied ? "Copied!" : "Share Game"}
        </button>
      </div>

      <div className={styles.gameContent}>
        <h2 className={styles.questionTitle}>{question}</h2>

        <div className={styles.optionsGrid}>
          {options.map((opt) => {
            const isCorrect = opt.isCorrect;
            const offset = buttonOffsets[opt.id] || { x: 0, y: 0 };

            return (
              <div 
                key={opt.id} 
                id={`btn-wrapper-${opt.id}`}
                className={styles.buttonWrapper}
                style={!isCorrect ? {
                  transform: `translate(${offset.x}px, ${offset.y}px)`,
                  transition: 'transform 0.1s ease-out', // Super fast transition
                  zIndex: 50 // ensure it stays on top while moving
                } : {}}
              >
                <button
                  className={`${styles.gameBtn} ${hasWon && isCorrect ? styles.correctBtn : ''} ${!isCorrect ? styles.unselectable : ''}`}
                  onClick={(e) => {
                    if (isCorrect) handleWin();
                    else {
                      e.preventDefault();
                      handleEvade(opt.id);
                    }
                  }}
                  onPointerOver={() => !isCorrect && handleEvade(opt.id)}
                  onTouchStart={(e) => {
                    if (!isCorrect) {
                      e.preventDefault();
                      handleEvade(opt.id);
                    }
                  }}
                  tabIndex={isCorrect ? 0 : -1}
                  disabled={hasWon && !isCorrect}
                >
                  {opt.text}
                </button>
              </div>
            );
          })}
        </div>

        {hasWon && (
          <div className={`animate-fade-in ${styles.winMessage}`}>
            <Trophy size={64} color="#f59e0b" className={styles.trophyIcon} />
            <h3 className="gradient-text">Congratulations!</h3>
            <p>{successMessage ? successMessage : "You caught the right answer!"}</p>
            <button onClick={onReset} className="btn-primary" style={{ marginTop: "1.5rem" }}>
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
