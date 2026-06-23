"use client";

import { useState, useEffect } from "react";
import CreateGame from "../components/CreateGame";
import PlayGame from "../components/PlayGame";

export default function Home() {
  const [gameState, setGameState] = useState({
    phase: "create", // "create" | "play"
    data: null,
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check URL for shared game data
    const params = new URLSearchParams(window.location.search);
    const encodedData = params.get("g");
    
    if (encodedData) {
      try {
        const decodedString = decodeURIComponent(atob(encodedData));
        const parsedData = JSON.parse(decodedString);
        if (parsedData && parsedData.question && parsedData.options) {
          setGameState({
            phase: "play",
            data: parsedData,
          });
        }
      } catch (err) {
        console.error("Failed to parse game data from URL", err);
      }
    }
    setIsLoaded(true);
  }, []);

  const handleStartGame = (data) => {
    // Encode data and update URL for sharing
    const encodedData = btoa(encodeURIComponent(JSON.stringify(data)));
    const newUrl = `${window.location.pathname}?g=${encodedData}`;
    window.history.pushState({ path: newUrl }, '', newUrl);

    setGameState({
      phase: "play",
      data,
    });
  };

  const handleResetGame = () => {
    // Clear URL
    window.history.pushState({ path: window.location.pathname }, '', window.location.pathname);
    
    setGameState({
      phase: "create",
      data: null,
    });
  };

  if (!isLoaded) return null; // Avoid hydration mismatch

  return (
    <main style={{ 
      flex: 1, 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center",
      padding: "2rem"
    }}>
      {gameState.phase === "create" ? (
        <CreateGame onStart={handleStartGame} />
      ) : (
        <PlayGame gameData={gameState.data} onReset={handleResetGame} />
      )}
    </main>
  );
}
