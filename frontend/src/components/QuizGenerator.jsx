import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { Sparkles, Brain, CheckCircle2, XCircle, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

const QuizGenerator = ({ bookId }) => {
  const [chapters, setChapters] = useState([]);
  const [isLoadingChapters, setIsLoadingChapters] = useState(true);
  
  // Setup State
  const [selectedChapter, setSelectedChapter] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [numQuestions, setNumQuestions] = useState(5);
  
  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [quiz, setQuiz] = useState(null);
  
  // Taking Quiz State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Results State
  const [results, setResults] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('synapse_token');
    if (!token) return;
    
    apiFetch(`/api/quizzes/books/${bookId}/chapters`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setChapters(data.chapters || []);
      if (data.chapters && data.chapters.length > 0) {
        setSelectedChapter(data.chapters[0].id);
      }
      setIsLoadingChapters(false);
    })
    .catch(err => {
      console.error(err);
      setIsLoadingChapters(false);
    });
  }, [bookId]);

  const handleGenerate = async () => {
    if (!selectedChapter) return;
    setIsGenerating(true);
    try {
      const token = localStorage.getItem('synapse_token');
      const res = await apiFetch('/api/quizzes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bookId,
          chapterId: selectedChapter,
          difficulty,
          numQuestions
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Request failed');
      if (data.error) throw new Error(data.error);
      
      setQuiz(data.quiz);
      setAnswers(new Array(data.quiz.questions.length).fill(null));
      setCurrentQuestionIndex(0);
      setResults(null);
    } catch (err) {
      console.error(err);
      alert('Failed to generate quiz: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (idx) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = idx;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmit = async () => {
    if (answers.includes(null)) {
      alert("Please answer all questions before submitting.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('synapse_token');
      const res = await apiFetch(`/api/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers })
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      alert('Failed to submit quiz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setQuiz(null);
    setResults(null);
  };

  if (isLoadingChapters) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  // 1. Setup Phase
  if (!quiz) {
    return (
      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
        <div className="mb-6 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-text">AI Quiz Generator</h2>
            <p className="text-sm text-text3">Test your knowledge on this book</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-text2 uppercase tracking-wider">Select Chapter</label>
            <select 
              value={selectedChapter} 
              onChange={e => setSelectedChapter(e.target.value)}
              className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text font-medium focus:border-cyan-500/50 outline-none"
            >
              {chapters.map(c => (
                <option key={c.id} value={c.id}>{c.title || `Chapter ${c.chapter_number}`}</option>
              ))}
              {chapters.length === 0 && <option value="">No chapters found</option>}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-text2 uppercase tracking-wider">Difficulty</label>
            <div className="grid grid-cols-3 gap-2">
              {['Beginner', 'Intermediate', 'Advanced'].map(diff => (
                <button
                  key={diff}
                  onClick={() => setDifficulty(diff)}
                  className={`py-3 rounded-xl font-bold text-sm border transition-all ${difficulty === diff ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500' : 'bg-bg border-border text-text3 hover:border-border/80'}`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-text2 uppercase tracking-wider">Number of Questions: {numQuestions}</label>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={numQuestions} 
              onChange={e => setNumQuestions(e.target.value)}
              className="w-full accent-cyan-500"
            />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !selectedChapter}
            className="w-full mt-4 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
            {isGenerating ? 'Generating...' : 'Generate Quiz'}
          </button>
        </div>
      </div>
    );
  }

  // 3. Results Phase
  if (results) {
    return (
      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin text-center">
        <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-xl" style={{ background: results.success ? 'linear-gradient(to bottom right, #22c55e, #16a34a)' : 'linear-gradient(to bottom right, #ef4444, #dc2626)' }}>
          {results.success ? <CheckCircle2 className="w-10 h-10 text-white" /> : <XCircle className="w-10 h-10 text-white" />}
        </div>
        
        <h2 className="text-3xl font-display font-bold text-text mb-2">
          {results.success ? 'Great Job!' : 'Keep Learning!'}
        </h2>
        <p className="text-text2 mb-8 text-lg">
          You scored <span className={`font-bold ${results.success ? 'text-green-500' : 'text-red-500'}`}>{Math.round(results.score * 100)}%</span> ({results.correctCount}/{results.total} correct)
        </p>

        <div className="space-y-4 text-left mb-8">
          {quiz.questions.map((q, idx) => {
            const isCorrect = answers[idx] === q.correctAnswer;
            return (
              <div key={idx} className={`p-4 rounded-xl border ${isCorrect ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
                <p className="font-bold text-text mb-2">{idx + 1}. {q.question}</p>
                <p className="text-sm text-text2 mb-1">Your answer: <span className={isCorrect ? 'text-green-500' : 'text-red-500'}>{q.options[answers[idx]]}</span></p>
                {!isCorrect && <p className="text-sm text-text2 mb-2">Correct answer: <span className="text-green-500">{q.options[q.correctAnswer]}</span></p>}
                <p className="text-xs text-text3 mt-2 pt-2 border-t border-border/50">{q.explanation}</p>
              </div>
            );
          })}
        </div>

        <button 
          onClick={resetQuiz}
          className="px-6 py-3 bg-bg2 border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all flex items-center justify-center gap-2 w-full"
        >
          <RefreshCw className="w-4 h-4" />
          Generate New Quiz
        </button>
      </div>
    );
  }

  // 2. Taking Quiz Phase
  const question = quiz.questions[currentQuestionIndex];
  
  return (
    <div className="flex-1 flex flex-col p-6 overflow-hidden">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-text">Question {currentQuestionIndex + 1} of {quiz.questions.length}</h2>
          <div className="w-full bg-bg3 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-cyan-500 h-full transition-all" style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pb-4">
        <h3 className="text-xl font-medium text-text mb-6 leading-relaxed">{question.question}</h3>
        
        <div className="space-y-3">
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${answers[currentQuestionIndex] === idx ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 font-medium' : 'bg-bg border-border text-text2 hover:border-cyan-500/50 hover:bg-bg2'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border mt-auto">
        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <button 
            onClick={handleNext}
            disabled={answers[currentQuestionIndex] === null}
            className="w-full py-4 bg-accent text-white font-bold rounded-xl disabled:opacity-50 hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center justify-center gap-2"
          >
            Next Question
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button 
            onClick={handleSubmit}
            disabled={answers[currentQuestionIndex] === null || isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl disabled:opacity-50 hover:shadow-lg hover:shadow-green-500/20 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizGenerator;
