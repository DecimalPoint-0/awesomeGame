"use client";

import { useState } from "react";
import { PlusCircle, Trash2, Play } from "lucide-react";
import styles from "./Game.module.css";

export default function CreateGame({ onStart }) {
  const [question, setQuestion] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [options, setOptions] = useState([
    { id: "1", text: "", isCorrect: true },
    { id: "2", text: "", isCorrect: false },
  ]);

  const addOption = () => {
    setOptions([
      ...options,
      { id: Date.now().toString(), text: "", isCorrect: false },
    ]);
  };

  const removeOption = (id) => {
    if (options.length <= 2) return;
    const newOptions = options.filter((opt) => opt.id !== id);
    // If we removed the correct option, make the first one correct
    if (options.find((opt) => opt.id === id)?.isCorrect) {
      newOptions[0].isCorrect = true;
    }
    setOptions(newOptions);
  };

  const updateOptionText = (id, text) => {
    setOptions(
      options.map((opt) => (opt.id === id ? { ...opt, text } : opt))
    );
  };

  const setCorrectOption = (id) => {
    setOptions(
      options.map((opt) => ({
        ...opt,
        isCorrect: opt.id === id,
      }))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) {
      alert("Please enter a question");
      return;
    }
    if (options.some((opt) => !opt.text.trim())) {
      alert("Please fill in all options");
      return;
    }
    
    onStart({ question, options, successMessage });
  };

  return (
    <div className={`glass-panel animate-fade-in ${styles.createContainer}`}>
      <h2 className="gradient-text" style={{ fontSize: "2rem", marginBottom: "1.5rem", textAlign: "center" }}>
        Create Your Game
      </h2>
      
      <form onSubmit={handleSubmit} className={styles.formGroup}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>The Question</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Which JS framework is the best?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Success Message (Optional)</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., You got it right!"
            value={successMessage}
            onChange={(e) => setSuccessMessage(e.target.value)}
          />
        </div>

        <div className={styles.optionsList}>
          <label className={styles.label}>The Options (Select the correct one)</label>
          {options.map((opt, index) => (
            <div key={opt.id} className={styles.optionRow}>
              <div className={styles.radioWrapper}>
                <input
                  type="radio"
                  name="correctOption"
                  checked={opt.isCorrect}
                  onChange={() => setCorrectOption(opt.id)}
                  className={styles.radio}
                  title="Mark as correct option"
                />
              </div>
              <input
                type="text"
                className="input-field"
                placeholder={`Option ${index + 1}`}
                value={opt.text}
                onChange={(e) => updateOptionText(opt.id, e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeOption(opt.id)}
                className={styles.iconBtn}
                disabled={options.length <= 2}
                title="Remove option"
              >
                <Trash2 size={20} color={options.length <= 2 ? "#475569" : "#ef4444"} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addOption}
          className={styles.addBtn}
        >
          <PlusCircle size={20} /> Add Another Option
        </button>

        <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "2rem" }}>
          <Play size={20} /> Start Game
        </button>
      </form>
    </div>
  );
}
