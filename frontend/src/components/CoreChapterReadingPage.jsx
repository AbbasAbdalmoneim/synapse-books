import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, API_BASE } from '../lib/api';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { autocompletion } from '@codemirror/autocomplete';
import useTts from '../hooks/useTts';
import { ArrowLeft, Bookmark, Sparkles, StickyNote, Volume2, Play, Pause, X, Bot, Code2, ThumbsUp, Copy, Send, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Maximize2, Minimize2, Eye, EyeOff, List, Terminal, Loader2, AlertCircle, CheckCircle, Info, Venus, Mars, Columns2, Search, Trash2 } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { resolveBookFile, saveBookBytes, serverFile, PDF_OPTIONS } from '../lib/pdfSource';
import { getCachedBook, fetchBook } from '../lib/bookCache';

// Ship the PDF worker with the site instead of downloading it from unpkg
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

import QuizGenerator from './QuizGenerator';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';

// "Just now", "5 min ago", "Yesterday", or a date
const formatNoteTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  if (hours < 48) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
};

// A grey page with shimmering lines, shown while the PDF or a page loads
const PdfPageSkeleton = ({ progress, width = 640 }) => (
  <div className="flex flex-col items-center gap-3 py-2" aria-busy="true" aria-label="Loading book">
    <div
      className="bg-white rounded-sm shadow-sm overflow-hidden relative"
      style={{ width, maxWidth: '100%', aspectRatio: '1 / 1.3' }}
    >
      <div className="absolute inset-0 p-[8%] flex flex-col gap-3">
        <div className="h-5 w-2/3 rounded bg-slate-200 animate-pulse" />
        <div className="h-3 w-1/3 rounded bg-slate-200 animate-pulse mb-4" />
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="h-2.5 rounded bg-slate-200/80 animate-pulse"
            style={{ width: `${[96, 92, 99, 88, 95, 70][i % 6]}%`, animationDelay: `${(i % 5) * 120}ms` }}
          />
        ))}
      </div>
    </div>
    {progress > 0 && progress < 100 && (
      <div className="w-48 flex items-center gap-2 text-xs text-text2">
        <div className="h-1 flex-1 rounded-full bg-border overflow-hidden">
          <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="tabular-nums w-8 text-right">{progress}%</span>
      </div>
    )}
  </div>
);

const CoreChapterReadingPage = ({ bookId, onBack }) => {
  const { user } = useAuth();
  const [showTutor, setShowTutor] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const [showTTS, setShowTTS] = useState(true);
  const [showBookmarksSidebar, setShowBookmarksSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState('Samir');
  const [spreadMode, setSpreadMode] = useState(false);
  // Show cached details (title, chapters) at once; fresh ones load in the background
  const [book, setBook] = useState(() => getCachedBook(bookId)?.book || null);
  const [isLoading, setIsLoading] = useState(() => !getCachedBook(bookId));
  const [pdfFile, setPdfFile] = useState(null);       // what <Document> loads
  const [pdfProgress, setPdfProgress] = useState(0);  // 0-100 while downloading
  const [pdfReady, setPdfReady] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);  
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);
  const [sidebarWidth, setSidebarWidth] = useState(25);
  const [isResizing, setIsResizing] = useState(false);
  const [containerWidth, setContainerWidth] = useState(null);
  const pdfWrapperRef = useRef(null);

  // Measure the reading area so pages fit the screen. This must re-run after the
  // loading screen goes away: on the first render the reading area doesn't exist
  // yet, and pages were drawn at full size (cut off on phones).
  useEffect(() => {
    if (!pdfWrapperRef.current) return;
    const observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        setContainerWidth(entry.contentRect.width);
        if (entry.contentRect.width < 768) {
          setSpreadMode(false);
        }
      }
    });
    observer.observe(pdfWrapperRef.current);
    return () => observer.disconnect();
  }, [isLoading, book]);

  const touchStartX = useRef(null);
  const initialPinchDistance = useRef(null);
  const lastPinchRatio = useRef(1);

  const handleTouchStart = (e) => { 
    if (e.touches.length === 2) {
      initialPinchDistance.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      lastPinchRatio.current = 1;
      touchStartX.current = null;
    } else if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX; 
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && initialPinchDistance.current) {
      const currentDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      lastPinchRatio.current = currentDistance / initialPinchDistance.current;
      if (pdfViewerRef.current) {
        pdfViewerRef.current.style.transform = `scale(${lastPinchRatio.current})`;
        pdfViewerRef.current.style.transformOrigin = 'center center';
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (initialPinchDistance.current) {
      if (e.touches.length < 2) {
        setScale(s => Math.min(Math.max(0.5, s * lastPinchRatio.current), 4));
        if (pdfViewerRef.current) {
          pdfViewerRef.current.style.transform = 'none';
        }
        initialPinchDistance.current = null;
        lastPinchRatio.current = 1;
      }
      return;
    }
    if (touchStartX.current !== null && e.changedTouches.length === 1) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (diff > 50) changePage(1);
      else if (diff < -50) changePage(-1);
      touchStartX.current = null;
    }
  };

  React.useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const newWidth = ((window.innerWidth - e.clientX) / window.innerWidth) * 100;
      if (newWidth < 20) {
        setSidebarWidth(20);
      } else if (newWidth > 35) {
        setSidebarWidth(35);
      } else {
        setSidebarWidth(newWidth);
      }
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);
  
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [editingZoom, setEditingZoom] = useState(false);

  const [bookmarks, setBookmarks] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatHistoryLoaded, setChatHistoryLoaded] = useState(false);

  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const loadingTimerRef = useRef(null);
  const [notes, setNotes] = useState('[]');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const noteEditor = useCreateBlockNote();

  const loadingMessages = ['Thinking...', 'Analyzing textbooks...', 'Formulating response...', 'Almost there...'];
  
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeContent, setCodeContent] = useState('print("Hello Synapse")');
  const [codeOutput, setCodeOutput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [codeStdin, setCodeStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionTime, setExecutionTime] = useState(null);
  const codeOutputRef = useRef(null);
  const codeEditorRef = useRef(null);
  const messagesEndRef = React.useRef(null);
  const latestPageRef = React.useRef(pageNumber);
  const ttsPdfDocRef = React.useRef(null);
  const [selectionPopup, setSelectionPopup] = useState(null);

  const {
    state: ttsState,
    progress: ttsProgress,
    voice: ttsVoice,
    setVoice: setTtsVoice,
    rate: ttsRate,
    setRate: setTtsRate,
    play: aiPlay,
    pause: aiPause,
    stop: aiStop,
    speakSelection: aiSpeakSelection,
    frequencies: ttsFrequencies,
    seek: seekTTS,
  } = useTts();

  React.useEffect(() => {
    latestPageRef.current = pageNumber;
    if (ttsState !== 'idle') stopTTS();
  }, [pageNumber]);

  React.useEffect(() => {
    const dismissPopup = (e) => {
      if (selectionPopup && !e.target.closest('[data-selection-popup]')) {
        setSelectionPopup(null);
      }
    };
    document.addEventListener('mousedown', dismissPopup);
    return () => document.removeEventListener('mousedown', dismissPopup);
  }, [selectionPopup]);

  // Pick the fastest place to load this book's PDF from (memory, device, Cloudflare, server)
  React.useEffect(() => {
    if (!bookId) return;
    let cancelled = false;
    setPdfFile(null);
    setPdfReady(false);
    setPdfProgress(0);
    ttsPdfDocRef.current = null;
    resolveBookFile(bookId).then(({ file }) => {
      if (!cancelled) setPdfFile(file);
    });
    return () => { cancelled = true; };
  }, [bookId]);

  // Immersive Mode States
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [readerTheme, setReaderTheme] = useState(localStorage.getItem('reader-theme') === 'dark' ? 'dark' : 'light');
  const [isHoveringContent, setIsHoveringContent] = useState(false);
  const readerContainerRef = React.useRef(null);
  const pdfViewerRef = React.useRef(null);

  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
    if (!isFocusMode) {
      setShowTutor(false);
    } else {
      setReaderTheme('light');
      localStorage.setItem('reader-theme', 'light');
    }
  };

  const handleThemeChange = (theme) => {
    setReaderTheme(theme);
    if (!isFocusMode) {
      localStorage.setItem('reader-theme', theme);
    }
  };

  const progressPercentage = numPages ? Math.round((pageNumber / numPages) * 100) : 0;

  const templates = {
    python: 'print("Hello Synapse")',
    javascript: 'console.log("Hello Synapse");',
    typescript: 'const greeting: string = "Hello Synapse";\nconsole.log(greeting);',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello Synapse");\n    }\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello Synapse" << std::endl;\n    return 0;\n}'
  };

  // Built once per language. Rebuilding these on every keystroke made the
  // editor reconfigure itself constantly (lag, jumping cursor on phones).
  const codeExtensions = React.useMemo(() => {
    const lang = {
      python: () => python(),
      javascript: () => javascript({ typescript: false }),
      typescript: () => javascript({ typescript: true }),
      java: () => java(),
      cpp: () => cpp(),
    }[codeLanguage] || (() => python());
    return [lang(), autocompletion()];
  }, [codeLanguage]);

  React.useEffect(() => {
    if (!codeContent.trim() || Object.values(templates).includes(codeContent)) {
      setCodeContent(templates[codeLanguage]);
    }
    setCodeOutput('');
    setCodeError('');
    setExecutionTime(null);
  }, [codeLanguage]);

  React.useEffect(() => {
    if (codeOutput && codeOutputRef.current) {
      codeOutputRef.current.scrollTop = codeOutputRef.current.scrollHeight;
    }
  }, [codeOutput]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      readerContainerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const spans = document.querySelectorAll('.react-pdf__Page__textContent span');
      spans.forEach(span => {
        if (!span.dataset.originalText) {
          span.dataset.originalText = span.textContent;
        }
        const text = span.dataset.originalText;
        if (!searchText.trim() || !showSearchInput) {
          span.innerHTML = text; // Restore original
          return;
        }
        const lowerText = text.toLowerCase();
        const lowerQuery = searchText.trim().toLowerCase();
        
        if (lowerText.includes(lowerQuery)) {
          const regex = new RegExp(`(${searchText.trim()})`, 'gi');
          span.innerHTML = text.replace(regex, `<mark class="bg-cyan-500/40 text-transparent px-0.5 rounded shadow-[0_0_4px_rgba(6,182,212,0.6)]">$1</mark>`);
        } else {
          span.innerHTML = text;
        }
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [searchText, pageNumber, scale, showSearchInput]);

  React.useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!searchText.trim() || !showSearchInput) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    
    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      const doc = ttsPdfDocRef.current;
      if (!doc || !numPages) {
        setIsSearching(false);
        return;
      }
      
      const query = searchText.toLowerCase();
      const results = [];
      
      try {
        for (let i = 1; i <= numPages; i++) {
          const page = await doc.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          
          if (pageText.toLowerCase().includes(query)) {
            const idx = pageText.toLowerCase().indexOf(query);
            const start = Math.max(0, idx - 40);
            const end = Math.min(pageText.length, idx + query.length + 40);
            let snippet = pageText.substring(start, end).replace(/\s+/g, ' ');
            if (start > 0) snippet = '...' + snippet;
            if (end < pageText.length) snippet = snippet + '...';
            
            results.push({ page: i, snippet });
          }
          if (results.length >= 20) break; // Limit results
        }
        setSearchResults(results);
      } catch (err) {
        console.error("Search error", err);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  }, [searchText, numPages, showSearchInput]);

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      if (active) {
        setShowTutor(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Load chat history on mount
  React.useEffect(() => {
    if (!bookId || chatHistoryLoaded) return;
    const token = localStorage.getItem('synapse_token');
    if (!token) return;
    apiFetch(`/api/chat/history/${bookId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.messages && data.messages.length > 0) {
          setChatMessages(data.messages.map(m => ({
            role: m.role === 'assistant' ? 'ai' : 'user',
            content: m.content
          })));
        }
        setChatHistoryLoaded(true);
      })
      .catch(err => {
        console.error('Failed to load chat history:', err);
        setChatHistoryLoaded(true);
      });
  }, [bookId]);

  // Cycle loading messages while waiting
  useEffect(() => {
    if (isChatLoading) {
      loadingTimerRef.current = setInterval(() => {
        setLoadingMessageIndex(prev => (prev + 1) % loadingMessages.length);
      }, 3000);
    }
    return () => {
      if (loadingTimerRef.current) clearInterval(loadingTimerRef.current);
    };
  }, [isChatLoading]);

  const handleClearHistory = async () => {
    const token = localStorage.getItem('synapse_token');
    if (!token || !bookId) return;
    try {
      await apiFetch(`/api/chat/history/${bookId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setChatMessages([]);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    let currentChapter = book?.chapters?.find(ch => pageNumber >= ch.page_start && pageNumber <= ch.page_end) || null;
    if (!currentChapter && book?.chapters?.length > 0) {
      currentChapter = [...book.chapters].reverse().find(ch => pageNumber >= ch.page_start) || book.chapters[0];
    }
    const chapterId = currentChapter ? currentChapter.id : null;
    const bookTitle = book ? book.title : null;
    const chapterTitle = currentChapter ? currentChapter.title : null;
    const token = localStorage.getItem('synapse_token');

    const res = await apiFetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMsg, bookId, chapterId, bookTitle, chapterTitle, stream: true })
    });

    let providerSwitched = false;
    let fullAnswer = '';

    setChatMessages(prev => [...prev, { role: 'ai', content: '' }]);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = JSON.parse(line.slice(6));

        switch (payload.type) {
          case 'provider_switched':
            providerSwitched = true;
            setChatMessages(prev => {
              const updated = [...prev];
              if (updated.length > 0) updated[updated.length - 1].providerSwitched = true;
              return updated;
            });
            break;
          case 'token':
            fullAnswer += payload.content;
            setChatMessages(prev => {
              const updated = [...prev];
              if (updated.length > 0) updated[updated.length - 1].content = fullAnswer;
              return updated;
            });
            break;
          case 'error':
            setChatMessages(prev => {
              const updated = [...prev];
              if (updated.length > 0) updated[updated.length - 1].content = payload.message || 'Something went wrong.';
              return updated;
            });
            break;
          case 'done':
            break;
        }
      }
    }
    if (!fullAnswer) {
      setChatMessages(prev => {
        const updated = [...prev];
        if (updated.length > 0) updated[updated.length - 1].content = 'Sorry, I encountered an error.';
        return updated;
      });
    }
    setIsChatLoading(false);
  };

  const handleRunCode = async () => {
    if (!codeContent.trim() || isExecuting) return;
    setIsExecuting(true);
    setCodeOutput('');
    setCodeError('');
    setExecutionTime(null);
    const start = performance.now();
    try {
      const res = await apiFetch('/api/code/run', {
        method: 'POST',
        body: JSON.stringify({ language: codeLanguage, code: codeContent, stdin: codeStdin })
      });
      const data = await res.json().catch(() => ({ error: `The code runner returned an error (${res.status}).` }));
      setExecutionTime(((performance.now() - start) / 1000).toFixed(2));
      setCodeOutput(data.output || '');
      setCodeError(data.error || '');
      if (!data.output && !data.error) setCodeOutput('(no output)');
    } catch (err) {
      setExecutionTime(((performance.now() - start) / 1000).toFixed(2));
      setCodeError(`Could not run the code: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCodeKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunCode();
    }
  };

  React.useEffect(() => {
    if (activeTab === 'Code' && codeEditorRef.current) {
      const textarea = codeEditorRef.current.querySelector('textarea');
      textarea?.focus();
    }
  }, [activeTab]);

  // The same loaded document serves the viewer, read-aloud and search,
  // so the PDF is downloaded once instead of twice.
  function onDocumentLoadSuccess(pdf) {
    setNumPages(pdf.numPages);
    ttsPdfDocRef.current = pdf;
    setPdfReady(true);
    setPdfProgress(100);
    if (pdfFile?.url) {
      // When the rest has arrived in the background, keep a copy on the device
      const id = bookId;
      pdf.getData()
        .then((bytes) => saveBookBytes(id, bytes))
        .catch(() => {});
    }
  }

  function onDocumentLoadProgress({ loaded, total }) {
    if (total) setPdfProgress(Math.min(99, Math.round((loaded / total) * 100)));
  }

  function onDocumentLoadError() {
    // A direct Cloudflare link failed: fall back to the server for good
    if (pdfFile?.url && !pdfFile.url.startsWith(API_BASE)) {
      localStorage.setItem('synapse_r2_direct', '0');
      setPdfFile(serverFile(bookId));
    }
  }

  const playTTS = async (voiceOverride) => {
    stopTTS();

    let pdfDoc = ttsPdfDocRef.current;
    if (!pdfDoc) {
      const start = Date.now();
      while (!pdfDoc && Date.now() - start < 8000) {
        await new Promise(r => setTimeout(r, 100));
        pdfDoc = ttsPdfDocRef.current;
      }
    }
    if (!pdfDoc) return;

    try {
      const page = await pdfDoc.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const text = textContent.items.map(item => item.str).join(' ').trim();
      if (!text) return;

      await aiPlay(text, typeof voiceOverride === 'string' ? voiceOverride : undefined);
    } catch (err) {
      console.error('TTS error:', err);
    }
  };

  const pauseTTS = aiPause;

  const stopTTS = aiStop;

  const playTTSRef = React.useRef(playTTS);
  React.useEffect(() => { playTTSRef.current = playTTS; });

  // Switch voice and, if it was reading, restart the page in the new voice right away
  const handleVoiceChange = (newVoice) => {
    const wasActive = ttsState !== 'idle';
    setTtsVoice(newVoice);
    if (wasActive) playTTS(newVoice);
  };

  const TTS_RATES = [0.75, 1, 1.25, 1.5];
  const cycleTtsRate = () => {
    const i = TTS_RATES.indexOf(ttsRate);
    setTtsRate(TTS_RATES[(i + 1) % TTS_RATES.length]);
  };

  const speakSelection = (text) => {
    aiSpeakSelection(text);
    setSelectionPopup(null);
    window.getSelection().removeAllRanges();
  };

  const handleTextSelection = () => {
    const sel = window.getSelection();
    const text = sel.toString().trim();
    if (!text || text.length < 3) { setSelectionPopup(null); return; }

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const viewerEl = pdfViewerRef.current;
    if (!viewerEl || !viewerEl.contains(range.commonAncestorContainer)) {
      setSelectionPopup(null);
      return;
    }

    setSelectionPopup({
      text,
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
  };

  const askAIAboutSelection = () => {
    if (!selectionPopup) return;
    setChatInput(selectionPopup.text);
    setActiveTab('Samir');
    setSelectionPopup(null);
    window.getSelection().removeAllRanges();
  };

  // Keyboard Navigation
  const changePage = React.useCallback((offset) => {
    const step = spreadMode ? offset * 2 : offset;
    if (pdfViewerRef.current) {
      pdfViewerRef.current.style.minHeight = `${pdfViewerRef.current.offsetHeight}px`;
    }
    setPageNumber(prev => {
      let next = prev + step;
      if (spreadMode) {
        next = Math.min(Math.max(1, next), Math.max(1, (numPages || 1) - 1));
      } else {
        next = Math.min(Math.max(1, next), numPages || 1);
      }
      return next;
    });
  }, [numPages, spreadMode]);

  const toggleSpread = () => {
    if (!spreadMode && pageNumber === numPages && numPages > 1) {
      setPageNumber(numPages - 1);
    }
    setSpreadMode(s => !s);
  };

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in chat, notes, or any input
      const activeElement = document.activeElement;
      const isTyping = activeElement.tagName === 'INPUT' || 
                       activeElement.tagName === 'TEXTAREA' || 
                       activeElement.isContentEditable ||
                       activeElement.closest('.bn-editor'); // BlockNote editor
      
      if (isTyping) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        changePage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        changePage(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changePage]);

  const fetchBookmarks = async () => {
    try {
      const token = localStorage.getItem('synapse_token');
      if (!token) return;
      const res = await apiFetch(`/api/books/${bookId}/bookmarks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.bookmarks) {
        setBookmarks(data.bookmarks.map(b => b.page_number));
      }
    } catch (err) {
      console.error('Failed to fetch bookmarks', err);
    }
  };

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('synapse_token');
      if (!token) return;
      const res = await apiFetch(`/api/progress`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.progress) {
        const bookProgress = data.progress.find(p => p.books.id === bookId);
        if (bookProgress && bookProgress.current_page > 1) {
          setPageNumber(bookProgress.current_page);
        }
      }
    } catch (err) {
      console.error('Failed to fetch progress', err);
    }
  };

  const toggleBookmark = async () => {
    const isBookmarked = bookmarks.includes(pageNumber);
    const token = localStorage.getItem('synapse_token');
    if (!token) return;
    try {
      if (isBookmarked) {
        await apiFetch(`/api/books/${bookId}/bookmarks/${pageNumber}`, { 
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setBookmarks(prev => prev.filter(p => p !== pageNumber));
      } else {
        await apiFetch(`/api/books/${bookId}/bookmarks`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ page_number: pageNumber })
        });
        setBookmarks(prev => [...prev, pageNumber]);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark', err);
    }
  };

  React.useEffect(() => {
    if (!bookId) {
      setIsLoading(false);
      return;
    }
    const token = localStorage.getItem('synapse_token');
    fetchBook(bookId)
      .then(data => {
        if (data.book) {
          setBook(data.book);
        }
        setIsLoading(false);
        fetchBookmarks();
        fetchProgress();
      })
      .catch(err => {
        console.error('Error fetching book:', err);
        setIsLoading(false);
      });

    return () => {
      if (token && bookId) {
        apiFetch(`/api/progress/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ book_id: bookId, current_page: latestPageRef.current }),
          keepalive: true
        }).catch(err => console.error('Failed to save progress', err));
      }
    };
  }, [bookId]);

  const [bookNotes, setBookNotes] = React.useState([]);
  const [currentNoteId, setCurrentNoteId] = React.useState(null);
  const [isEditingNote, setIsEditingNote] = React.useState(false);

  const currentNoteIdRef = React.useRef(currentNoteId);
  React.useEffect(() => {
    currentNoteIdRef.current = currentNoteId;
  }, [currentNoteId]);

  const isSavingNoteRef = React.useRef(false);
  const noteSaveTimerRef = React.useRef(null);

  // Fetch notes for the current book
  React.useEffect(() => {
    if (!bookId) return;
    const token = localStorage.getItem('synapse_token');
    if (!token) return;
    
    apiFetch(`/api/notes/${bookId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setBookNotes(data.notes || []);
    })
    .catch(err => console.error('Error fetching note', err));
  }, [bookId]);

  const saveNote = React.useCallback(async (title, body) => {
    const activeNoteId = currentNoteIdRef.current;
    if (!activeNoteId) return;

    if (isSavingNoteRef.current) {
      if (noteSaveTimerRef.current) clearTimeout(noteSaveTimerRef.current);
      noteSaveTimerRef.current = setTimeout(() => saveNote(title, body), 200);
      return;
    }

    isSavingNoteRef.current = true;
    setIsSavingNote(true);
    const token = localStorage.getItem('synapse_token');
    if (!token) {
        isSavingNoteRef.current = false;
        setIsSavingNote(false);
        return;
    }
    const content = JSON.stringify({ title, body });
    const isTemp = activeNoteId.startsWith('temp_');
    try {
      const res = await apiFetch(`/api/notes`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          ...(isTemp ? {} : { noteId: activeNoteId }),
          bookId, 
          bookTitle: book?.title,
          content 
        })
      });
      if (isTemp) {
        const data = await res.json();
        if (data.note) {
          setBookNotes(prev => prev.map(n => n.id === activeNoteId ? data.note : n));
          setCurrentNoteId(data.note.id);
        }
      } else {
        setBookNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, content, updated_at: new Date() } : n));
      }
    } catch (err) {
      console.error('Error saving note', err);
    } finally {
      isSavingNoteRef.current = false;
      setIsSavingNote(false);
    }
  }, [bookId, book?.title]);

  const handleBackToNotes = () => {
    const isTemp = currentNoteId?.startsWith('temp_');
    const isBodyEmpty = typeof noteBody === 'string' ? !noteBody.trim() : (Array.isArray(noteBody) ? noteBody.length === 0 || (noteBody.length === 1 && (!noteBody[0].content || (Array.isArray(noteBody[0].content) && noteBody[0].content.length === 0))) : !noteBody);
    const isEmpty = !noteTitle.trim() && isBodyEmpty;
    if (isTemp && isEmpty) {
      setBookNotes(prev => prev.filter(n => n.id !== currentNoteId));
    }
    setIsEditingNote(false);
  };

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setNoteTitle(val);
    if (noteSaveTimerRef.current) clearTimeout(noteSaveTimerRef.current);
    noteSaveTimerRef.current = setTimeout(() => saveNote(val, noteEditor.document), 800);
  };

  const handleCreateNewNote = async () => {
    const tempId = 'temp_' + Date.now();
    const tempNote = { id: tempId, content: JSON.stringify({ title: '', body: '' }), updated_at: new Date() };

    setBookNotes(prev => [tempNote, ...prev]);
    setCurrentNoteId(tempId);
    setNoteTitle('');
    setNoteBody('');
    setTimeout(() => { noteEditor.replaceBlocks(noteEditor.document, [{ type: "paragraph", content: "" }]); }, 0);
    setIsEditingNote(true);
  };

  const handleDeleteNote = async (noteId, e) => {
    e.stopPropagation();
    const token = localStorage.getItem('synapse_token');
    try {
      const res = await apiFetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setBookNotes(prev => prev.filter(n => n.id !== noteId));
        if (currentNoteId === noteId) {
          setCurrentNoteId(null);
          setIsEditingNote(false);
        }
      }
    } catch (err) {
      console.error('Error deleting note', err);
    }
  };

  const handleOpenNote = (note) => {
    setCurrentNoteId(note.id);
    try {
      const parsed = typeof note.content === 'string' ? JSON.parse(note.content) : note.content;
      if (Array.isArray(parsed)) {
        const text = parsed.map(b => (b.content || []).map(c => c.text).join('')).join('\n');
        setNoteTitle(text.split('\n')[0] || '');
        setNoteBody(parsed);
        setTimeout(() => { noteEditor.replaceBlocks(noteEditor.document, parsed); }, 0);
      } else {
        setNoteTitle(parsed.title || '');
        setNoteBody(parsed.body || '');
        if (Array.isArray(parsed.body)) {
          setTimeout(() => { noteEditor.replaceBlocks(noteEditor.document, parsed.body); }, 0);
        } else {
          setTimeout(() => { noteEditor.replaceBlocks(noteEditor.document, [{ type: "paragraph", content: String(parsed.body || '') }]); }, 0);
        }
      }
    } catch {
      setNoteTitle('');
      setNoteBody(typeof note.content === 'string' ? note.content : '');
      setTimeout(() => { noteEditor.replaceBlocks(noteEditor.document, [{ type: "paragraph", content: String(note.content || '') }]); }, 0);
    }
    setIsEditingNote(true);
  };

  if (isLoading) {
    // Same layout as the reader, with placeholders, so nothing jumps when it loads
    return (
      <div className="flex flex-col h-screen bg-bg" aria-busy="true">
        <div className="h-14 border-b border-border flex items-center gap-3 px-4">
          <div className="h-8 w-8 rounded-lg bg-border animate-pulse" />
          <div className="h-4 w-48 max-w-[50%] rounded bg-border animate-pulse" />
          <div className="ml-auto flex gap-2">
            {[0, 1, 2].map(i => <div key={i} className="h-8 w-8 rounded-lg bg-border animate-pulse" />)}
          </div>
        </div>
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex justify-center items-start overflow-hidden p-4 bg-bg2/40">
            <PdfPageSkeleton width={Math.min(800, (typeof window !== 'undefined' ? window.innerWidth : 800) - 32)} />
          </div>
          <div className="hidden lg:flex w-[25%] border-l border-border flex-col gap-3 p-4">
            <div className="h-9 rounded-xl bg-border animate-pulse" />
            {[0, 1, 2, 3].map(i => <div key={i} className="h-14 rounded-xl bg-border/70 animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!book && bookId) {
    return (
      <div className="flex h-screen bg-bg items-center justify-center text-text2">
        <p>Book not found.</p>
      </div>
    );
  }

  const getSkeletonWidth = () => {
    const width = containerWidth || (typeof window !== 'undefined' ? window.innerWidth - 32 : 800);
    return Math.round((width > 800 ? 800 : width - 32) * scale);
  };

  const getExpectedWidth = () => {
    const width = containerWidth || (typeof window !== 'undefined' ? window.innerWidth - 32 : 800);
    if (spreadMode) {
      const singlePageWidth = Math.min((width - 48) / 2, 550);
      const hasNextPage = !numPages || pageNumber < numPages;
      const totalWidth = hasNextPage ? (singlePageWidth * 2 + 17) : singlePageWidth;
      return `${totalWidth * scale}px`;
    } else {
      const pageWidth = width > 800 ? 800 : width - 32;
      return `${pageWidth * scale}px`;
    }
  };

  return (
    <div 
      ref={readerContainerRef}
      className={`flex h-screen overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300 ${readerTheme} ${isFullscreen ? 'fixed inset-0 z-[100]' : ''}`}
    >
      
      {/* Left Sidebar: Bookmarks */}
      <div className={`absolute lg:static z-50 h-full flex flex-col bg-bg border-r border-border transition-all duration-300 shrink-0 ${showBookmarksSidebar ? 'w-64 translate-x-0 opacity-100 shadow-2xl lg:shadow-none' : 'w-64 lg:w-0 -translate-x-full lg:translate-x-0 opacity-0 lg:border-none overflow-hidden pointer-events-none lg:pointer-events-auto'}`}>
        <div className="p-6 border-b border-border flex items-center justify-between shrink-0">
          <h2 className="font-bold text-text flex items-center gap-2"><Bookmark className="w-5 h-5 text-accent" /> Bookmarks</h2>
          <button onClick={() => setShowBookmarksSidebar(false)} className="text-text3 hover:text-text"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin">
          {bookmarks.length === 0 ? (
            <p className="text-sm text-text3 text-center mt-4">No bookmarks yet</p>
          ) : (
            [...bookmarks].sort((a,b) => a - b).map(page => (
              <button
                key={page}
                onClick={() => setPageNumber(page)}
                className={`w-full text-left p-3 rounded-xl transition-all ${pageNumber === page ? 'bg-accent/10 text-accent font-bold' : 'hover:bg-bg2 text-text2'}`}
              >
                <div className="flex items-center justify-between">
                  <span>Page {page}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Left Section: Reading Canvas */}
      <div 
        style={{ direction: 'rtl' }}
        className={`w-full flex-1 flex flex-col bg-bg2 overflow-y-auto border-r border-border relative ${!isResizing ? 'transition-all duration-500' : ''}`}
        onMouseEnter={() => setIsHoveringContent(true)}
        onMouseLeave={() => setIsHoveringContent(false)}
      >
        
        {/* Top Navigation Bar - Hidden in Focus Mode */}
        <div style={{ direction: 'ltr' }} className={`sticky top-0 z-40 bg-bg2/80 backdrop-blur-md border-b border-border px-4 lg:px-12 py-3 lg:py-4 shadow-sm transition-all duration-500 ${isFocusMode ? '-translate-y-full opacity-0 pointer-events-none absolute w-full' : 'translate-y-0 opacity-100'}`}>
          <div className="flex flex-wrap items-center justify-between mb-2 lg:mb-4 gap-2">
            <div className="flex items-center gap-2 lg:gap-6">
              <button onClick={onBack} className="flex items-center gap-1 lg:gap-2 text-text2 hover:text-cyan-500 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium text-sm hidden sm:inline">Back</span>
              </button>
              <div className="w-px h-5 bg-border/50 hidden sm:block" />
              <button onClick={() => setShowBookmarksSidebar(!showBookmarksSidebar)} className={`flex items-center gap-1 lg:gap-2 p-2 sm:p-0 rounded-lg sm:rounded-none hover:bg-bg3 sm:hover:bg-transparent transition-colors ${showBookmarksSidebar ? 'text-accent' : 'text-text2 hover:text-accent'}`}>
                <List className="w-4 h-4" />
                <span className="font-medium text-sm hidden sm:inline">Bookmarks</span>
              </button>
              <div className="w-px h-5 bg-border/50 hidden sm:block" />
              <div className="relative">
                <div className={`flex items-center transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] rounded-full ${showSearchInput ? 'bg-bg3/60 shadow-inner px-2 py-1 gap-2 border border-border/60' : ''}`}>
                  <button 
                    onClick={() => setShowSearchInput(!showSearchInput)}
                    className={`flex items-center gap-1 lg:gap-2 p-2 sm:p-0 rounded-lg sm:rounded-none hover:bg-bg3 sm:hover:bg-transparent transition-colors ${showSearchInput || searchText ? 'text-accent' : 'text-text2 hover:text-accent'}`}
                    title="Search text"
                  >
                    <Search className="w-4 h-4" />
                    {!showSearchInput && <span className="font-medium text-sm hidden sm:inline">Search</span>}
                  </button>
                  
                  <input 
                    type="text" 
                    placeholder="Search book..." 
                    className={`bg-transparent text-sm text-text outline-none transition-all duration-300 ease-out placeholder:text-text3 ${showSearchInput ? 'w-32 lg:w-48 opacity-100' : 'w-0 opacity-0 pointer-events-none'}`}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    autoFocus={showSearchInput}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setShowSearchInput(false);
                        setSearchText('');
                      }
                    }}
                  />
                  {showSearchInput && (
                    <button 
                      onClick={() => { setSearchText(''); setShowSearchInput(false); }} 
                      className="p-1 hover:bg-bg2/80 rounded-full text-text3 hover:text-text transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {showSearchInput && searchText && (
                  <div className="absolute top-full left-0 mt-2 w-64 max-h-80 overflow-y-auto scrollbar-thin bg-bg border border-border rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                    {isSearching ? (
                      <div className="flex items-center justify-center p-4 text-text3 text-sm gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Searching book...
                      </div>
                    ) : searchResults.length > 0 ? (
                      searchResults.map((res, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setPageNumber(res.page);
                            setShowSearchInput(false);
                          }}
                          className="flex flex-col text-left p-2 hover:bg-bg2 rounded-lg transition-colors group"
                        >
                          <span className="text-xs font-semibold text-accent mb-1">Page {res.page}</span>
                          <span className="text-sm text-text2 line-clamp-2 group-hover:text-text">{res.snippet}</span>
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-text3 text-sm">No matches found.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 lg:gap-4">
              <button 
                onClick={() => setShowTutor(!showTutor)}
                className={`lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-sm font-bold shadow-sm ${showTutor ? 'bg-accent text-white border-accent' : 'bg-bg text-text border-border'}`}
              >
                <Terminal className="w-4 h-4" />
                <span className="hidden sm:inline">Tools</span>
                <span className="sm:hidden">Tools</span>
              </button>
              <button 
                onClick={toggleBookmark}
                className={`group flex items-center p-2 rounded-xl bg-bg border transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden w-8 h-8 lg:w-10 lg:h-10 hover:w-[155px] lg:hover:w-[165px] hover:shadow-sm shrink-0 ${
                  bookmarks.includes(pageNumber) 
                    ? 'border-accent/50 bg-accent-soft/30 text-accent' 
                    : 'border-border text-text2 hover:text-accent hover:border-accent/30'
                }`}
                title={bookmarks.includes(pageNumber) ? "Remove Bookmark" : "Bookmark this page"}
              >
                <Bookmark className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" fill={bookmarks.includes(pageNumber) ? 'currentColor' : 'none'} />
                <span className="ml-2 text-[10px] lg:text-[11px] font-bold uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                  Bookmark page
                </span>
              </button>
              <button 
                onClick={toggleFocusMode}
                className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-bg flex items-center justify-center transition-all border border-border text-text2 hover:text-accent hover:border-accent/30 ${isFocusMode ? 'text-accent border-accent/50 bg-accent-soft/30' : ''}`}
                title="Immersive Mode"
              >
                <Eye className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <button 
                onClick={toggleFullscreen}
                className="hidden sm:flex w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-bg items-center justify-center text-text2 hover:text-cyan-500 transition-all border border-border hover:border-cyan-500/30"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4 lg:w-5 lg:h-5" /> : <Maximize2 className="w-4 h-4 lg:w-5 lg:h-5" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="lg:flex-1 lg:text-left">
              <h1 className="font-display text-xl lg:text-2xl font-bold text-text truncate">{book ? book.title : 'Book Title'}</h1>
              <p className="text-text2 text-xs lg:text-sm mt-0.5 lg:mt-1 truncate">{book ? book.author : 'Author'}</p>
            </div>
            
            {/* PDF Zoom Controls */}
            <div className="flex flex-wrap sm:flex-nowrap items-center lg:justify-center gap-2 bg-bg rounded-xl border border-border p-1">
              <button 
                onClick={() => setScale(s => Math.max(0.5, s - 0.2))}
                className="p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              {editingZoom ? (
                <input
                  autoFocus
                  type="number"
                  defaultValue={Math.round(scale * 100)}
                  min={50}
                  max={300}
                  className="w-14 text-center bg-bg border border-accent rounded text-xs font-bold text-text outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 50 && val <= 300) setScale(val / 100);
                      setEditingZoom(false);
                    } else if (e.key === 'Escape') {
                      setEditingZoom(false);
                    }
                  }}
                  onBlur={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 50 && val <= 300) setScale(val / 100);
                    setEditingZoom(false);
                  }}
                />
              ) : (
                <span
                  className="text-xs font-bold text-text3 min-w-[3rem] text-center cursor-pointer hover:text-text transition-colors"
                  onClick={() => setEditingZoom(true)}
                >
                  {Math.round(scale * 100)}%
                </span>
              )}
              <button 
                onClick={() => setScale(s => Math.min(3, s + 0.2))}
                className="p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 w-full lg:w-auto lg:flex-1 lg:justify-end min-w-[200px] lg:min-w-[280px]">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] lg:text-xs font-medium text-text2 uppercase tracking-wider">Progress</span>
                  <span className="text-xs lg:text-sm font-bold text-accent">{progressPercentage}%</span>
                </div>
                <div className="w-full bg-bg3 rounded-full h-1.5 lg:h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-accent h-full rounded-full shadow-sm transition-all duration-300" style={{ width: `${progressPercentage}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reading Content Area */}
        <div ref={pdfWrapperRef} style={{ direction: 'rtl' }} className={`flex-1 overflow-x-auto overflow-y-auto bg-bg transition-all duration-500 pb-16 ${isFocusMode ? 'pt-0' : 'pt-8'} styled-scrollbar`}>
          <div style={{ direction: 'ltr' }} className="flex flex-col items-center min-h-full w-full">
            <div
              ref={pdfViewerRef}
              onMouseUp={handleTextSelection}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className={`transition-shadow duration-500 relative ${isFocusMode ? 'shadow-none border-none' : 'shadow-2xl border border-border'} bg-white`} 
              style={{ 
                width: getExpectedWidth(),
                minWidth: 'min-content',
                filter: readerTheme === 'dark' ? 'invert(0.9) hue-rotate(180deg)' : 'none'
              }}
            >
              {selectionPopup && (
                <div data-selection-popup
                  className="fixed z-50 flex items-center gap-2 bg-bg2 border border-border rounded-2xl shadow-2xl px-4 py-3 animate-in fade-in zoom-in-75 duration-150"
                  style={{ left: selectionPopup.x - 100, top: selectionPopup.y - 60 }}
                >
                  <button onClick={askAIAboutSelection} className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-soft text-accent rounded-xl text-xs font-bold hover:bg-accent hover:text-white transition-all">
                    <Bot className="w-3.5 h-3.5" />
                    Ask AI
                  </button>
                  <button onClick={() => speakSelection(selectionPopup.text)} className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/10 text-cyan-600 rounded-xl text-xs font-bold hover:bg-cyan-500 hover:text-white transition-all">
                    <Volume2 className="w-3.5 h-3.5" />
                    Read Aloud
                  </button>
                </div>
              )}
              {book && (
                <Document
                  file={pdfFile}
                  options={PDF_OPTIONS}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadProgress={onDocumentLoadProgress}
                  onLoadError={onDocumentLoadError}
                  loading={<PdfPageSkeleton progress={pdfProgress} width={getSkeletonWidth()} />}
                  noData={<PdfPageSkeleton progress={0} width={getSkeletonWidth()} />}
                >
                  {spreadMode ? (
                    <div key={`spread-${pageNumber}`} className="flex gap-0 justify-center animate-fade-slide-up">
                      <Page
                        pageNumber={pageNumber}
                        scale={scale}
                        width={containerWidth ? Math.min((containerWidth - 48) / 2, 550) : undefined}
                        onLoadSuccess={() => {
                          if (pdfViewerRef.current) pdfViewerRef.current.style.minHeight = 'auto';
                        }}
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                      />
                      {pageNumber < numPages && (
                        <>
                          <div className="w-px bg-text3/20 mx-2 shrink-0" />
                          <Page
                            pageNumber={pageNumber + 1}
                            scale={scale}
                            width={containerWidth ? Math.min((containerWidth - 48) / 2, 550) : undefined}
                            onLoadSuccess={() => {
                              if (pdfViewerRef.current) pdfViewerRef.current.style.minHeight = 'auto';
                            }}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                          />
                        </>
                      )}
                    </div>
                  ) : (
                    <div key={`single-${pageNumber}`} className="flex justify-center animate-fade-slide-up">
                      <Page 
                        pageNumber={pageNumber} 
                        scale={scale}
                        width={containerWidth ? (containerWidth > 800 ? 800 : containerWidth - 32) : undefined}
                        onLoadSuccess={() => {
                          if (pdfViewerRef.current) pdfViewerRef.current.style.minHeight = 'auto';
                        }}
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                        className="bg-white"
                        loading={<PdfPageSkeleton width={getSkeletonWidth()} />}
                      />
                    </div>
                  )}
                </Document>
              )}
              {!book && (
                <div className="flex items-center justify-center p-24 text-text2 h-full">
                  No book loaded.
                </div>
              )}
            </div>

            {/* Pagination Controls (Inline Below PDF) */}
            <div className="flex items-center justify-center gap-6 mt-8 mb-16 z-10 w-full transition-all duration-500">
              <div className="flex items-center gap-2 bg-bg2 border border-border p-2 rounded-2xl shadow-sm">
                <button
                  type="button"
                  onClick={() => changePage(-1)}
                  disabled={pageNumber <= 1}
                  className="w-12 h-12 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-accent disabled:opacity-30 transition-all border border-border hover:shadow-md active:scale-95"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <button
                  onClick={toggleSpread}
                  disabled={!numPages || numPages <= 1}
                  className={`hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-all border ${
                    spreadMode
                      ? 'bg-accent text-white border-accent shadow-sm'
                      : 'bg-bg text-text2 hover:text-accent border-border hover:shadow-md'
                  } active:scale-95 disabled:opacity-30`}
                  title={spreadMode ? 'Single Page' : 'Two-Page Spread'}
                >
                  <Columns2 className="w-4 h-4" />
                </button>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  const target = parseInt(e.target.elements.pageInput.value, 10);
                  const max = spreadMode ? Math.max(1, (numPages || 1) - 1) : (numPages || 1);
                  if (!isNaN(target) && target >= 1 && target <= max) {
                    setPageNumber(target);
                  } else {
                    e.target.elements.pageInput.value = pageNumber;
                  }
                }} className="flex flex-col items-center min-w-[80px]">
                  <span className="text-[10px] font-bold text-text3 uppercase tracking-widest mb-0.5">Page</span>
                  <div className="flex items-center gap-1 text-sm font-black text-text font-mono tracking-tighter">
                    {spreadMode ? (
                      <>
                        <input 
                          name="pageInput"
                          key={pageNumber}
                          defaultValue={pageNumber}
                          className="w-8 text-center bg-transparent border-b border-transparent focus:border-accent outline-none"
                        />
                        <span className="text-text3">-{Math.min(pageNumber + 1, numPages)}</span>
                        <span className="text-text3">/ {numPages || '-'}</span>
                      </>
                    ) : (
                      <>
                        <input 
                          name="pageInput"
                          key={pageNumber}
                          defaultValue={pageNumber}
                          className="w-8 text-center bg-transparent border-b border-transparent focus:border-accent outline-none"
                        />
                        <span className="text-text3">/ {numPages || '-'}</span>
                      </>
                    )}
                  </div>
                </form>

                <button
                  type="button"
                  onClick={() => changePage(1)}
                  disabled={spreadMode ? pageNumber >= (numPages || 1) - 1 : pageNumber >= numPages}
                  className="w-12 h-12 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-accent disabled:opacity-30 transition-all border border-border hover:shadow-md active:scale-95"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Floating Controls for Immersive Mode */}
        {isFocusMode && (
          <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 transition-all duration-500 ${isHoveringContent || editingZoom ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="flex items-center gap-1 bg-bg2/80 backdrop-blur-xl border border-border p-1.5 rounded-2xl shadow-2xl">
              <button 
                onClick={() => handleThemeChange('light')}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${readerTheme === 'light' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text3 hover:bg-bg'}`}
              >
                <div className="w-4 h-4 rounded-full bg-white border border-border"></div>
              </button>
              <button 
                onClick={() => handleThemeChange('dark')}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${readerTheme === 'dark' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text3 hover:bg-bg'}`}
              >
                <div className="w-4 h-4 rounded-full bg-[#0a0a0f] border border-white/20"></div>
              </button>
              <div className="w-px h-6 bg-border mx-1"></div>
              <button 
                onClick={() => setScale(s => Math.max(0.5, s - 0.2))}
                className="p-2 text-text3 hover:text-text hover:bg-bg rounded-lg transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              {editingZoom ? (
                <input
                  autoFocus
                  type="number"
                  defaultValue={Math.round(scale * 100)}
                  min={50}
                  max={300}
                  className="w-12 text-center bg-bg border border-accent rounded text-[11px] font-bold text-text outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 50 && val <= 300) setScale(val / 100);
                      setEditingZoom(false);
                    } else if (e.key === 'Escape') {
                      setEditingZoom(false);
                    }
                  }}
                  onBlur={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 50 && val <= 300) setScale(val / 100);
                    setEditingZoom(false);
                  }}
                />
              ) : (
                <span
                  className="text-[11px] font-bold text-text3 min-w-[2.5rem] text-center cursor-pointer hover:text-text transition-colors"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setEditingZoom(true);
                  }}
                >
                  {Math.round(scale * 100)}%
                </span>
              )}
              <button 
                onClick={() => setScale(s => Math.min(3, s + 0.2))}
                className="p-2 text-text3 hover:text-text hover:bg-bg rounded-lg transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-border mx-1"></div>
              <button 
                onClick={toggleFocusMode}
                className="p-2 text-accent hover:bg-accent-soft rounded-lg transition-colors"
                title="Exit Immersive Mode"
              >
                <EyeOff className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        <style>{`
          .styled-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
          .styled-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .styled-scrollbar::-webkit-scrollbar-thumb { background: rgba(128,128,128,0.25); border-radius: 3px; }
          .styled-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(128,128,128,0.4); }
          .styled-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(128,128,128,0.25) transparent; }
        `}</style>

        {/* Desktop toggle slider between PDF and sidebar */}
        <button
          onClick={() => {
            setShowTutor(s => !s);
            if (isFocusMode) setIsFocusMode(false);
          }}
          className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-50 items-center justify-center w-6 h-24 bg-bg2 border border-border rounded-l-md shadow-lg hover:bg-accent/10 transition-all group cursor-pointer"
        >
          <ChevronLeft className={`w-4 h-4 text-text2 group-hover:text-accent transition-transform duration-300 ${showTutor ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* Right Section: Interactive Panel */}
      <div 
        className={`flex flex-col bg-bg2 shadow-2xl overflow-visible absolute lg:static right-0 top-0 bottom-0 z-50 ${!isResizing ? 'transition-all duration-500' : ''} ${showTutor && !isFocusMode ? 'translate-x-0 opacity-100 border-l border-border w-full lg:w-[var(--desktop-width)]' : 'translate-x-full lg:translate-x-0 w-full lg:w-[var(--desktop-width)] opacity-0 border-none pointer-events-none lg:pointer-events-auto'}`}
        style={{ '--desktop-width': showTutor && !isFocusMode ? `${sidebarWidth}vw` : '0px', flexShrink: 0 }}
      >
        <div 
          className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent/50 z-50 transition-colors hidden lg:block"
          onMouseDown={() => setIsResizing(true)}
        />
        <div className="flex lg:hidden items-center justify-between p-4 border-b border-border">
          <h2 className="font-bold text-text">Tools</h2>
          <button onClick={() => setShowTutor(false)} className="p-2 bg-bg hover:bg-bg3 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        
        {/* Audio Player */}
        {showTTS ? (
          <div className="p-4 border-b border-border bg-accent-soft/30 transition-colors duration-300">
            <div className="bg-bg2/80 backdrop-blur rounded-2xl p-4 border border-accent/10 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center text-accent">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text leading-tight">Text-to-Speech</p>
                    <p className="text-[11px] text-text3 leading-tight">
                      {ttsState === 'loading' ? 'Preparing audio…' : `${ttsVoice === 'female' ? 'Ava' : 'Andrew'} · listen while you learn`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={cycleTtsRate}
                    className="h-7 min-w-[2.75rem] px-2 rounded-lg border border-border bg-bg text-[11px] font-bold text-text2 hover:text-accent hover:border-accent/40 tabular-nums transition-colors"
                    title="Reading speed"
                    aria-label={`Reading speed ${ttsRate}x`}
                  >
                    {ttsRate}x
                  </button>
                  <button
                    onClick={() => handleVoiceChange(ttsVoice === 'female' ? 'male' : 'female')}
                    aria-label={`Voice: ${ttsVoice === 'female' ? 'woman' : 'man'}. Switch voice`}
                    className={`relative w-9 h-9 rounded-full p-[2.5px] transition-all duration-500 hover:scale-110 active:scale-95 ${
                      ttsVoice === 'female'
                        ? 'bg-gradient-to-br from-accent to-pink-500'
                        : 'bg-gradient-to-br from-accent to-cyan-500'
                    } ${ttsState === 'playing' ? 'animate-aura-breathe' : ''}`}
                    style={{
                      boxShadow: ttsVoice === 'female'
                        ? '0 0 14px rgba(244, 114, 182, 0.25)'
                        : '0 0 14px rgba(34, 211, 238, 0.25)',
                    }}
                    title={`Switch to ${ttsVoice === 'female' ? 'male' : 'female'} voice`}
                  >
                    <div className="w-full h-full rounded-full bg-bg2 flex items-center justify-center">
                      <div className="relative w-4 h-4">
                        <Venus className={`absolute inset-0 w-4 h-4 transition-all duration-300 ${
                          ttsVoice === 'female'
                            ? 'opacity-100 scale-100 rotate-0'
                            : 'opacity-0 scale-50 rotate-180'
                        } ${ttsVoice === 'female' ? 'text-pink-500' : 'text-transparent'}`} />
                        <Mars className={`absolute inset-0 w-4 h-4 transition-all duration-300 ${
                          ttsVoice === 'male'
                            ? 'opacity-100 scale-100 rotate-0'
                            : 'opacity-0 scale-50 -rotate-180'
                        } ${ttsVoice === 'male' ? 'text-cyan-500' : 'text-transparent'}`} />
                      </div>
                    </div>
                  </button>
                  <button onClick={() => setShowTTS(false)} className="w-7 h-7 rounded-lg hover:bg-bg3 flex items-center justify-center text-text3 hover:text-text transition-all">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-3">
                <button
                  onClick={() => (ttsState === 'idle' ? playTTS() : ttsState === 'loading' ? stopTTS() : pauseTTS())}
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0 transition-all duration-300 ${
                    ttsState === 'playing'
                      ? 'bg-gradient-to-r from-accent to-cyan-500 animate-pulse-glow'
                      : 'bg-gradient-to-r from-accent to-cyan-500 hover:shadow-lg hover:scale-105 active:scale-95'
                  }`}
                  title={ttsState === 'idle' ? 'Play' : ttsState === 'loading' ? 'Cancel' : ttsState === 'paused' ? 'Resume' : 'Pause'}
                >
                  {ttsState === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : ttsState === 'playing' ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                <div className="flex-1 flex items-end justify-evenly h-12">
                  {ttsFrequencies.map((freq, i) => (
                    <div
                      key={i}
                      className={`w-2 rounded-full transition-all duration-75 ${
                        ttsVoice === 'female'
                          ? 'bg-gradient-to-t from-pink-400 to-accent'
                          : 'bg-gradient-to-t from-accent to-cyan-400'
                      }`}
                      style={{
                        height: ttsState === 'idle' ? '4px' : `${Math.max(4, (freq / 255) * 48)}px`,
                        opacity: ttsState === 'idle' ? 0.15 : ttsState === 'paused' ? 0.45 : 1,
                        transformOrigin: 'bottom',
                      }}
                    />
                  ))}
                </div>

                {ttsState !== 'idle' && (
                  <button
                    onClick={stopTTS}
                    className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 hover:bg-red-500/20 hover:scale-105 active:scale-95 transition-all shrink-0"
                    title="Stop"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

              </div>

              <div
                className="h-1.5 bg-bg3/60 rounded-full overflow-hidden cursor-pointer group relative"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const pct = ((e.clientX - rect.left) / rect.width) * 100
                  seekTTS(Math.max(0, Math.min(100, pct)))
                }}
              >
                <div
                  className="h-full rounded-full transition-all duration-200 relative"
                  style={{
                    width: `${ttsProgress}%`,
                    background: 'linear-gradient(to right, #7c6dfa, #22d3ee)',
                  }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-accent shadow-md opacity-0 group-hover:opacity-100 transition-all scale-0 group-hover:scale-100" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowTTS(true)} className="w-full flex items-center gap-2 px-4 py-2.5 border-b border-border hover:bg-bg3 transition-colors cursor-pointer group">
            <div className="w-7 h-7 rounded-lg bg-accent-soft flex items-center justify-center text-accent">
              <Volume2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-text3 group-hover:text-text transition-colors">Text-to-Speech</span>
            <ChevronDown className="w-3.5 h-3.5 text-text3 ml-auto" />
          </button>
        )}

        {/* Tab Navigation */}
        <div className="px-4 pt-4 border-b border-border transition-colors duration-300">
          <div className="flex gap-2 p-1 bg-bg rounded-2xl border border-border overflow-x-auto scrollbar-none">
            {[
              { id: 'Samir', icon: Sparkles },
              { id: 'Notes', icon: StickyNote },
              { id: 'Code', icon: Code2 },
              { id: 'Quiz', icon: Sparkles }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 min-w-[80px] flex-1 flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-bg2 text-accent shadow-sm border border-accent/10' : 'text-text3 hover:text-text'}`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.id}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Panel Content */}
        <div className="flex-1 flex flex-col overflow-hidden transition-colors duration-300">
          {activeTab === 'Quiz' && <QuizGenerator bookId={bookId} />}
          {activeTab === 'Samir' && (
            <>
              {chatMessages.length > 0 && (
                <div className="px-6 pt-4 pb-0 flex items-center justify-between shrink-0">
                  <button 
                    onClick={handleClearHistory}
                    className="group flex items-center p-2 rounded-full bg-bg border border-border text-text3 hover:bg-red-500 hover:text-white hover:border-red-500/20 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden w-8 h-8 hover:w-[145px] hover:shadow-sm"
                    title="Wipe Chat Memory"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span className="ml-2 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                      Clear History
                    </span>
                  </button>
                </div>
              )}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 [scrollbar-gutter:stable]">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full mx-auto mb-4 overflow-hidden shadow-lg border border-accent/10 bg-white dark:bg-white/90 p-1">
                      <img src="/brand/samir.webp" alt="Samir" className="w-full h-full object-contain" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-text mb-1">Samir Ready</h3>
                    <p className="text-text3 text-sm max-w-[240px] mx-auto leading-relaxed">Ask me anything about this chapter or highlight text for explanations.</p>
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full shrink-0 shadow-sm overflow-hidden ${msg.role === 'user' ? 'bg-bg3 text-text flex items-center justify-center' : 'bg-white p-0.5'}`}>
                        {msg.role === 'user'
                          ? user?.avatar_url
                            ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                            : <div className="text-xs font-bold">U</div>
                          : <img src="/brand/samir.webp" alt="Samir" className="w-full h-full object-contain" />}
                      </div>
                      <div className={`space-y-3 ${msg.role === 'user' ? 'text-right' : ''}`}>
                        <div className={`border border-border rounded-2xl p-5 shadow-sm ${msg.role === 'user' ? 'bg-bg3 text-text rounded-tr-none' : 'bg-bg text-text rounded-tl-none'}`}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        {msg.role === 'ai' && (
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-bold text-text3 uppercase tracking-tighter">Samir</span>
                            <div className="flex gap-2">
                              <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-accent transition-all"><ThumbsUp className="w-3.5 h-3.5" /></button>
                              <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-cyan-500 transition-all"><Copy className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                
                {isChatLoading && (
                  <div className="flex gap-3 max-w-[90%]">
                    <div className="w-8 h-8 rounded-full shrink-0 shadow-sm overflow-hidden bg-white p-0.5">
                      <img src="/brand/samir.webp" alt="Samir" className="w-full h-full object-contain" />
                    </div>
                    <div className="bg-bg border border-border rounded-2xl rounded-tl-none p-5 shadow-sm flex items-center gap-2">
                      <span className="text-sm text-text3 font-medium transition-all duration-300">{loadingMessages[loadingMessageIndex]}</span>
                      <span className="flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-6 border-t border-border bg-bg2 transition-colors duration-300">
                <div className="flex gap-3 mb-4">
                  <div className="flex-1 relative">
                    <textarea 
                      placeholder="Ask a question..." 
                      rows="1" 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      className="w-full bg-bg border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-accent/30 focus:ring-4 focus:ring-accent/5 transition-all resize-none max-h-32 text-text"
                    />
                  </div>
                  <button 
                    onClick={handleSendMessage}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-accent/20 hover:shadow-accent/40 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5 opacity-40">
                    <Sparkles className="w-3 h-3 text-accent" />
                    <span className="text-[10px] font-bold text-text3 uppercase tracking-[0.2em]">Synapse</span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {activeTab === 'Notes' && (
            <div className={`flex-1 flex flex-col h-full min-h-0 relative ${isEditingNote ? 'bg-bg2' : 'bg-bg'}`}>
              {isEditingNote ? (
                <>
                  {/* Editor header: back, save status */}
                  <div className="flex items-center justify-between gap-2 px-4 h-12 border-b border-border shrink-0">
                    <button
                      onClick={handleBackToNotes}
                      className="flex items-center gap-1 -ml-2 px-2 py-1.5 rounded-lg text-sm font-medium text-text2 hover:text-text hover:bg-bg2 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" /> All notes
                    </button>
                    <span className="text-xs text-text3 flex items-center gap-1.5" aria-live="polite">
                      {isSavingNote ? (
                        <><Loader2 className="w-3 h-3 animate-spin" /> Saving…</>
                      ) : currentNoteId ? (
                        <><CheckCircle className="w-3 h-3 text-emerald-500" /> Saved</>
                      ) : null}
                    </span>
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto">
                    <div className="px-5 sm:px-6 pt-5">
                      <div className="flex items-center gap-2 mb-2 text-[11px] font-semibold uppercase tracking-wider text-text3">
                        <StickyNote className="w-3.5 h-3.5 text-accent" />
                        <span className="truncate">{book?.title}</span>
                        <span aria-hidden>·</span>
                        <span>p. {pageNumber}</span>
                      </div>
                      <input
                        value={noteTitle}
                        onChange={handleTitleChange}
                        placeholder="Note title"
                        className="w-full text-2xl font-bold font-display text-text placeholder:text-text3/60 bg-transparent border-none focus:outline-none focus:ring-0 p-0"
                      />
                      <p className="text-xs text-text3 mt-1 mb-3">Type <kbd className="px-1 rounded border border-border bg-bg2 font-mono">/</kbd> for headings, lists, quotes and code</p>
                    </div>
                    <BlockNoteView
                      editor={noteEditor}
                      theme={document.documentElement.classList.contains('dark') ? 'dark' : 'light'}
                      onChange={() => {
                        const doc = noteEditor.document;
                        setNoteBody(doc);
                        if (noteSaveTimerRef.current) clearTimeout(noteSaveTimerRef.current);
                        noteSaveTimerRef.current = setTimeout(() => saveNote(noteTitle, doc), 800);
                      }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-5 h-14 border-b border-border shrink-0">
                    <div>
                      <h3 className="font-display text-base font-bold text-text leading-tight">Notes</h3>
                      <p className="text-[11px] text-text3 leading-tight">{bookNotes.length ? `${bookNotes.length} for this book` : 'Capture ideas as you read'}</p>
                    </div>
                    <button
                      onClick={handleCreateNewNote}
                      className="flex items-center gap-1.5 px-3 h-9 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 active:scale-[0.98] transition-all"
                    >
                      <StickyNote className="w-4 h-4" /> New note
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-2.5">
                    {bookNotes.length === 0 ? (
                      <div className="flex flex-col items-center text-center py-14 px-6">
                        <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                          <StickyNote className="w-6 h-6" />
                        </div>
                        <p className="font-semibold text-text">No notes yet</p>
                        <p className="text-sm text-text3 mt-1 max-w-[240px]">Write down key ideas, questions and summaries while you read. They save automatically.</p>
                        <button onClick={handleCreateNewNote} className="mt-5 px-4 h-10 rounded-xl border border-border bg-bg2 text-sm font-semibold text-text hover:border-accent/50 transition-colors">
                          Write your first note
                        </button>
                      </div>
                    ) : (
                      bookNotes.map(n => {
                        let title = '';
                        let body = '';
                        try {
                          const parsed = typeof n.content === 'string' ? JSON.parse(n.content) : n.content;
                          if (Array.isArray(parsed)) {
                            const text = parsed.map(b => (b.content || []).map(c => c.text).join('')).join('\n');
                            title = text.split('\n')[0] || '';
                            body = text.split('\n').slice(1).join('\n');
                          } else if (parsed && typeof parsed === 'object') {
                            title = parsed.title || '';
                            body = parsed.body || '';
                            if (Array.isArray(body)) {
                              body = body.map(b => (b.content && Array.isArray(b.content) ? b.content.map(c => c.text || '').join('') : '')).join(' ').trim();
                            }
                          } else {
                            body = String(n.content);
                          }
                        } catch { body = String(n.content); }

                        return (
                          <div
                            key={n.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleOpenNote(n)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleOpenNote(n); }}
                            className="group relative p-4 pl-5 bg-bg2 border border-border rounded-2xl cursor-pointer hover:border-accent/40 hover:shadow-sm transition-all overflow-hidden"
                          >
                            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-accent to-cyan-400 opacity-70" aria-hidden />
                            <div className="flex items-start gap-3">
                              <div className="flex-1 min-w-0">
                                <h4 className={`text-sm font-semibold truncate ${title ? 'text-text' : 'text-text3 italic'}`}>{title || 'Untitled note'}</h4>
                                {body ? (
                                  <p className="text-[13px] text-text2 mt-1 line-clamp-2 leading-snug">{body}</p>
                                ) : !title && (
                                  <p className="text-[13px] text-text3 mt-1">Empty note</p>
                                )}
                                <p className="text-[11px] text-text3 mt-2">{formatNoteTime(n.updated_at)}</p>
                              </div>
                              <button
                                onClick={(e) => handleDeleteNote(n.id, e)}
                                className="shrink-0 w-8 h-8 -mr-1 rounded-lg flex items-center justify-center text-text3 hover:text-red-500 hover:bg-red-500/10 transition-all lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100"
                                aria-label="Delete note"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'Code' && (
            <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] mt-4 rounded-t-3xl border border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#3c3c3c] bg-[#252526] shrink-0">
                <select 
                  value={codeLanguage} 
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  className="bg-[#1e1e1e] text-[#cccccc] font-mono text-xs border border-[#3c3c3c] outline-none rounded-md px-2 py-1.5 cursor-pointer"
                >
                  <option value="python">🐍 Python</option>
                  <option value="javascript">📜 JavaScript</option>
                  <option value="typescript">🔷 TypeScript</option>
                  <option value="java">☕ Java</option>
                  <option value="cpp">⚡ C++</option>
                </select>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCodeContent(templates[codeLanguage])}
                    className="text-[#858585] hover:text-[#cccccc] text-[10px] font-medium uppercase tracking-wider transition-all px-2 py-1 rounded-md hover:bg-[#2d2d2d]"
                  >
                    Reset
                  </button>
                  <button 
                    onClick={handleRunCode}
                    disabled={isExecuting}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0e639c] hover:bg-[#1177bb] text-white text-xs font-semibold transition-all disabled:opacity-40 active:scale-[0.98]"
                  >
                    {isExecuting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                    {isExecuting ? 'Running...' : 'Run'}
                  </button>
                </div>
              </div>
              <div ref={codeEditorRef} className="flex-1 overflow-hidden" onKeyDown={handleCodeKeyDown}>
                <CodeMirror
                  value={codeContent}
                  extensions={codeExtensions}
                  onChange={(val) => setCodeContent(val)}
                  theme="dark"
                  height="100%"
                  basicSetup={{
                    lineNumbers: true,
                    highlightActiveLineGutter: true,
                    highlightActiveLine: true,
                    bracketMatching: true,
                    closeBrackets: true,
                    autocompletion: true,
                    indentOnInput: true,
                    tabSize: 4,
                  }}
                  style={{
                    fontSize: typeof window !== 'undefined' && window.innerWidth < 640 ? 13 : 14,
                    fontFamily: "'Fira Code', 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace",
                    height: '100%',
                  }}
                />
              </div>
              {showStdin && (
                <div className="shrink-0 border-t border-[#3c3c3c] bg-[#1e1e1e]">
                  <div className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[#858585]">Input (stdin)</div>
                  <textarea
                    value={codeStdin}
                    onChange={(e) => setCodeStdin(e.target.value)}
                    rows={3}
                    spellCheck={false}
                    placeholder="Text your program reads with input() / cin / Scanner"
                    className="w-full bg-transparent text-[#d4d4d4] font-mono text-xs px-3 py-2 outline-none resize-none placeholder:text-[#5a5a5a]"
                  />
                </div>
              )}
              <div className={`shrink-0 flex flex-col bg-[#1e1e1e] border-t border-[#3c3c3c] transition-all duration-200 ease-in-out overflow-hidden ${codeOutput || codeError || isExecuting ? 'h-[38%] min-h-[140px]' : 'h-9'}`}>
                <div className="flex items-center justify-between px-3 h-9 bg-[#252526] border-b border-[#3c3c3c] shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-[#cccccc]">
                      <Terminal className="w-3.5 h-3.5" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Output</span>
                    </div>
                    {executionTime && !isExecuting && (
                      <span className="text-[10px] text-[#6a6a6a] font-mono">{executionTime}s</span>
                    )}
                    {!isExecuting && (codeOutput || codeError) && (
                      codeError
                        ? <AlertCircle className="w-3.5 h-3.5 text-red-400" aria-label="Finished with errors" />
                        : <CheckCircle className="w-3.5 h-3.5 text-green-500" aria-label="Finished" />
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowStdin(v => !v)}
                      className={`text-[10px] font-medium uppercase tracking-wider px-2 py-1 rounded-md transition-colors ${showStdin ? 'text-cyan-300 bg-[#2d2d2d]' : 'text-[#858585] hover:text-[#cccccc] hover:bg-[#2d2d2d]'}`}
                    >
                      Input
                    </button>
                    {(codeOutput || codeError) && (
                      <button
                        onClick={() => { setCodeOutput(''); setCodeError(''); setExecutionTime(null); }}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-[#858585] hover:text-[#cccccc] hover:bg-[#2d2d2d] transition-colors"
                        aria-label="Clear output"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div ref={codeOutputRef} className="flex-1 overflow-y-auto">
                  {isExecuting ? (
                    <div className="flex items-center gap-2 px-3 py-2.5 text-xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span className="text-[#858585] font-mono">Running…</span>
                    </div>
                  ) : codeOutput || codeError ? (
                    <div className="p-3 text-[13px] leading-relaxed font-mono">
                      {codeOutput && <pre className="whitespace-pre-wrap break-words text-[#d4d4d4] m-0">{codeOutput}</pre>}
                      {codeError && <pre className={`whitespace-pre-wrap break-words text-red-400 m-0 ${codeOutput ? 'mt-2 pt-2 border-t border-[#3c3c3c]' : ''}`}>{codeError}</pre>}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2.5 text-[11px] text-[#5a5a5a] font-mono">
                      <Info className="w-3 h-3" />
                      <span className="hidden sm:inline">Press <kbd className="px-1 py-0.5 rounded bg-[#2d2d2d] border border-[#3c3c3c]">Ctrl</kbd>+<kbd className="px-1 py-0.5 rounded bg-[#2d2d2d] border border-[#3c3c3c]">Enter</kbd> to run</span>
                      <span className="sm:hidden">Tap Run to see the output here</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoreChapterReadingPage;

