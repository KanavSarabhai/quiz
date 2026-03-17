import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:9000/api';

function App() {
  const [userName, setUserName] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentStep, setCurrentStep] = useState('login'); // login, quiz, result
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [cheatingAttempts, setCheatingAttempts] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    // Anti-cheating: detect tab switching
    const handleVisibilityChange = () => {
      if (document.hidden && currentStep === 'quiz') {
        setCheatingAttempts(prev => prev + 1);
        alert('Warning: Tab switching is monitored. This attempt has been logged.');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [currentStep]);

  const startQuiz = async () => {
    if (!userName.trim()) return alert('Please enter your name');
    try {
      const res = await axios.get(`${API_URL}/questions`);
      setQuestions(res.data);
      setCurrentStep('quiz');
    } catch (err) {
      alert('Failed to fetch questions. Is the backend running?');
    }
  };

  const handleNext = () => {
    if (!selectedOption) return alert('Please select an option');
    
    // In a real app, correct answers would be checked server-side
    // For this migration, we're focusing on UI/UX and basic logic
    if (selectedOption === 'B') setScore(prev => prev + 1); // Mock logic

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    try {
      await axios.post(`${API_URL}/results`, {
        user_name: userName,
        score: score,
        cheating_attempts: cheatingAttempts
      });
      setCurrentStep('result');
    } catch (err) {
      alert('Failed to save results');
    }
  };

  if (currentStep === 'login') {
    return (
      <div className="card">
        <h1>Anti-Cheat Quiz</h1>
        <input 
          type="text" 
          placeholder="Enter your name" 
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          className="btn btn-option"
          style={{ marginBottom: '1rem', background: '#0f172a', padding: '0.75rem' }}
        />
        <button className="btn" onClick={startQuiz}>Start Quiz</button>
      </div>
    );
  }

  if (currentStep === 'quiz') {
    const q = questions[currentIndex];
    return (
      <div className="card">
        <h1>Question {currentIndex + 1}</h1>
        <p style={{ marginBottom: '1.5rem' }}>{q.question_text}</p>
        
        {['A', 'B', 'C', 'D'].map(opt => (
          <button 
            key={opt}
            className={`btn btn-option ${selectedOption === opt ? 'btn-selected' : ''}`}
            onClick={() => setSelectedOption(opt)}
          >
            {opt}) {q[`option_${opt.toLowerCase()}`]}
          </button>
        ))}

        <button className="btn" onClick={handleNext}>
          {currentIndex + 1 === questions.length ? 'Finish' : 'Next'}
        </button>
        
        <p className="warning">Violations: {cheatingAttempts}</p>
      </div>
    );
  }

  if (currentStep === 'result') {
    return (
      <div className="card">
        <h1>Quiz Result</h1>
        <p style={{ textAlign: 'center', fontSize: '1.25rem', marginBottom: '1rem' }}>
          Well done, {userName}!
        </p>
        <div className="stats">
          <p>Final Score: {score} / {questions.length}</p>
          <p>Total Violations: {cheatingAttempts}</p>
        </div>
        <button className="btn" onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return null;
}

export default App;
