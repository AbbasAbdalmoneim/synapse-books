import React, { useState } from 'react';
import { apiFetch } from '../lib/api';
import { 
  ArrowLeft, 
  Bookmark, 
  MoreVertical, 
  Sparkles, 
  StickyNote, 
  Volume2, 
  Play, 
  Pause, 
  X, 
  Bot, 
  Code2, 
  ThumbsUp, 
  Copy, 
  Mic, 
  Image as ImageIcon, 
  Send,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  List
} from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";

import QuizGenerator from './QuizGenerator';

const CoreChapterReadingPage = ({ bookId, onBack }) => {
  const [showTutor, setShowTutor] = useState(true);
  const [showBookmarksSidebar, setShowBookmarksSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState('AI Tutor');
  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [sidebarWidth, setSidebarWidth] = useState(25);
  const [isResizing, setIsResizing] = useState(false);

  React.useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const newWidth = ((window.innerWidth - e.clientX) / window.innerWidth) * 100;
      if (newWidth < 15) {
        setSidebarWidth(15);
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
  const [scale, setScale] = useState(1.2);
  const [bookmarks, setBookmarks] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatHistoryLoaded, setChatHistoryLoaded] = useState(false);
  const [notes, setNotes] = useState('[]');
  const [isSavingNote, setIsSavingNote] = useState(false);
  
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeContent, setCodeContent] = useState('print("Hello Synapse")');
  const [codeOutput, setCodeOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const messagesEndRef = React.useRef(null);
  const noteSaveTimerRef = React.useRef(null);
  const latestPageRef = React.useRef(pageNumber);

  React.useEffect(() => {
    latestPageRef.current = pageNumber;
  }, [pageNumber]);

  // Immersive Mode States
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [readerTheme, setReaderTheme] = useState(localStorage.getItem('reader-theme') || 'light');
  const [isHoveringContent, setIsHoveringContent] = useState(false);
  const readerContainerRef = React.useRef(null);

  const editor = useCreateBlockNote();

  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
    if (!isFocusMode) {
      setShowTutor(false);
    }
  };

  const handleThemeChange = (theme) => {
    setReaderTheme(theme);
    localStorage.setItem('reader-theme', theme);
  };

  const progressPercentage = numPages ? Math.round((pageNumber / numPages) * 100) : 0;

  const templates = {
    python: 'print("Hello Synapse")',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello Synapse");\n    }\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello Synapse" << std::endl;\n    return 0;\n}'
  };

  React.useEffect(() => {
    if (!codeContent.trim() || Object.values(templates).includes(codeContent)) {
      setCodeContent(templates[codeLanguage]);
    }
  }, [codeLanguage]);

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

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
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
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ message: userMsg, bookId, chapterId, bookTitle, chapterTitle })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setChatMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'ai', content: data.message || 'Sorry, I encountered an error.' }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: 'ai', content: 'Failed to connect to the server.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunCode = async () => {
    if (!codeContent.trim() || isExecuting) return;
    setIsExecuting(true);
    setCodeOutput('Running...');
    try {
      const res = await apiFetch('/api/code/run', {
        method: 'POST',
        body: JSON.stringify({ language: codeLanguage, code: codeContent })
      });
      const data = await res.json();
      if (data.error && !data.output) {
        setCodeOutput(`Error:\n${data.error}`);
      } else {
        setCodeOutput(data.output + (data.error ? `\nError:\n${data.error}` : ''));
      }
    } catch (err) {
      setCodeOutput(`Failed to execute code: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  // Keyboard Navigation
  const changePage = React.useCallback((offset) => {
    setPageNumber(prev => Math.min(Math.max(1, prev + offset), numPages || 1));
  }, [numPages]);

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
    apiFetch(`/api/books/${bookId}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    })
      .then(res => res.json())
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

  // Fetch note for the current book
  React.useEffect(() => {
    if (!bookId) return;
    const token = localStorage.getItem('synapse_token');
    if (!token) return;
    
    apiFetch(`/api/notes/${bookId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (data.note && data.note.content) {
        editor.replaceBlocks(editor.document, data.note.content);
      } else {
        editor.replaceBlocks(editor.document, [{ type: "paragraph", content: "" }]);
      }
    })
    .catch(err => console.error('Error fetching note', err));
  }, [bookId, editor]);

  const handleNotesChange = () => {
    if (noteSaveTimerRef.current) {
      clearTimeout(noteSaveTimerRef.current);
    }

    noteSaveTimerRef.current = setTimeout(async () => {
      const content = editor.document;
      setIsSavingNote(true);
      const token = localStorage.getItem('synapse_token');
      if (!token) {
          setIsSavingNote(false);
          return;
      }

      let currentChapter = book?.chapters?.find(ch => pageNumber >= ch.page_start && pageNumber <= ch.page_end) || null;
      if (!currentChapter && book?.chapters?.length > 0) {
        currentChapter = [...book.chapters].reverse().find(ch => pageNumber >= ch.page_start) || book.chapters[0];
      }
      const chapterId = currentChapter ? currentChapter.id : null;
      const chapterTitle = currentChapter ? currentChapter.title : null;
      const bookTitle = book ? book.title : null;

      try {
        await apiFetch(`/api/notes`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ 
            bookId, 
            bookTitle,
            chapterId,
            chapterTitle,
            content 
          })
        });
      } catch (err) {
        console.error('Error saving note', err);
      } finally {
        setIsSavingNote(false);
      }
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-bg items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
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

  return (
    <div 
      ref={readerContainerRef}
      className={`flex h-screen overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300 ${readerTheme} ${isFullscreen ? 'fixed inset-0 z-[100]' : ''}`}
    >
      
      {/* Left Sidebar: Bookmarks */}
      <div className={`flex flex-col bg-bg border-r border-border transition-all duration-300 shrink-0 fixed inset-y-0 left-0 z-[60] lg:relative lg:translate-x-0 ${showBookmarksSidebar ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:w-0'}`}>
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
                onClick={() => { setPageNumber(page); if(window.innerWidth < 1024) setShowBookmarksSidebar(false); }}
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

      {/* Sidebar Overlay for Mobile */}
      {(showBookmarksSidebar || (showTutor && window.innerWidth < 1024)) && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[55]"
          onClick={() => { setShowBookmarksSidebar(false); if(window.innerWidth < 1024) setShowTutor(false); }}
        />
      )}

      {/* Left Section: Reading Canvas */}
      <div 
        className={`w-full flex-1 flex flex-col bg-bg2 overflow-y-auto border-r border-border ${!isResizing ? 'transition-all duration-500' : ''}`}
        onMouseEnter={() => setIsHoveringContent(true)}
        onMouseLeave={() => setIsHoveringContent(false)}
      >
        
        {/* Top Navigation Bar - Hidden in Focus Mode */}
        <div className={`sticky top-0 z-40 bg-bg2/80 backdrop-blur-md border-b border-border px-4 md:px-6 lg:px-12 py-3 md:py-4 shadow-sm transition-all duration-500 ${isFocusMode ? '-translate-y-full opacity-0 pointer-events-none absolute w-full' : 'translate-y-0 opacity-100'}`}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="flex items-center gap-3 md:gap-6">
              <button onClick={onBack} className="flex items-center gap-2 text-text2 hover:text-cyan-500 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium text-xs md:text-sm">Back</span>
              </button>
              <button onClick={() => setShowBookmarksSidebar(!showBookmarksSidebar)} className={`flex items-center gap-2 transition-colors ${showBookmarksSidebar ? 'text-accent' : 'text-text2 hover:text-accent'}`}>
                <List className="w-4 h-4" />
                <span className="font-medium text-xs md:text-sm hidden sm:inline">Bookmarks</span>
              </button>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <button 
                onClick={() => setShowTutor(!showTutor)}
                className="lg:hidden w-9 h-9 rounded-xl bg-bg flex items-center justify-center border border-border text-text2 hover:text-accent"
                title="AI Tutor & Tools"
              >
                <Bot className="w-4.5 h-4.5" />
              </button>
              <button 
                onClick={toggleFocusMode}
                className={`w-9 h-9 md:w-10 md:h-10 rounded-xl bg-bg flex items-center justify-center transition-all border border-border text-text2 hover:text-accent ${isFocusMode ? 'text-accent border-accent/50 bg-accent-soft/30' : ''}`}
                title="Immersive Mode"
              >
                <Eye className="w-4.5 h-4.5 md:w-5 md:h-5" />
              </button>
              <button 
                onClick={toggleFullscreen}
                className="hidden sm:flex w-10 h-10 rounded-xl bg-bg items-center justify-center text-text2 hover:text-cyan-500 transition-all border border-border"
              >
                {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              </button>
              <button 
                onClick={toggleBookmark}
                className={`w-9 h-9 md:w-10 md:h-10 rounded-xl bg-bg flex items-center justify-center transition-all border ${bookmarks.includes(pageNumber) ? 'text-accent border-accent/50' : 'text-text2 hover:text-accent border-border hover:border-accent/30'}`}
              >
                <Bookmark className="w-4.5 h-4.5 md:w-5 md:h-5" fill={bookmarks.includes(pageNumber) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 md:gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-lg md:text-2xl font-bold text-text truncate">{book ? book.title : 'Book Title'}</h1>
              <p className="text-text2 text-[10px] md:text-sm mt-0.5 truncate">{book ? book.author : 'Author'}</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 md:gap-4">
              {/* PDF Controls */}
              <div className="flex items-center gap-1 md:gap-2 bg-bg rounded-xl border border-border p-1">
                <button 
                  onClick={() => setScale(s => Math.max(0.5, s - 0.2))}
                  className="p-1.5 md:p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </button>
                <span className="text-[10px] md:text-xs font-bold text-text3 min-w-[2.5rem] md:min-w-[3rem] text-center">{Math.round(scale * 100)}%</span>
                <button 
                  onClick={() => setScale(s => Math.min(3, s + 0.2))}
                  className="p-1.5 md:p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </button>
                
                <div className="w-px h-5 md:h-6 bg-border mx-1 md:mx-2"></div>
                
                <button 
                  onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                  disabled={pageNumber <= 1}
                  className="p-1.5 md:p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </button>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const target = parseInt(e.target.elements.pageInput.value, 10);
                  if (!isNaN(target) && target >= 1 && (!numPages || target <= numPages)) {
                    setPageNumber(target);
                  } else {
                    e.target.elements.pageInput.value = pageNumber;
                  }
                }} className="flex items-center gap-0.5 md:gap-1 min-w-[4rem] md:min-w-[5rem] justify-center">
                  <input 
                    name="pageInput"
                    key={pageNumber}
                    defaultValue={pageNumber}
                    className="w-8 md:w-10 text-center bg-transparent border-b border-transparent focus:border-accent outline-none text-[10px] md:text-xs font-bold text-text transition-colors"
                  />
                  <span className="text-[10px] md:text-xs font-bold text-text3">/ {numPages || '-'}</span>
                </form>
                <button 
                  onClick={() => setPageNumber(p => Math.min(numPages || p, p + 1))}
                  disabled={pageNumber >= numPages}
                  className="p-1.5 md:p-2 text-text3 hover:text-text hover:bg-bg2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </button>
              </div>

              <div className="hidden md:flex items-center gap-4 min-w-[200px] lg:min-w-[280px] flex-1">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-medium text-text2 uppercase tracking-wider">Progress</span>
                    <span className="text-xs font-bold text-accent">{progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-bg3 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-500 to-accent h-1.5 rounded-full shadow-sm transition-all duration-300" style={{ width: `${progressPercentage}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Controls for Immersive Mode */}
        {isFocusMode && (
          <div className={`fixed top-4 right-4 md:top-6 md:right-6 z-50 flex items-center gap-2 md:gap-3 transition-all duration-500 ${isHoveringContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="flex items-center gap-0.5 md:gap-1 bg-bg2/80 backdrop-blur-xl border border-border p-1 md:p-1.5 rounded-xl md:rounded-2xl shadow-2xl">
              <button 
                onClick={() => handleThemeChange('light')}
                className={`w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${readerTheme === 'light' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text3 hover:bg-bg'}`}
              >
                <div className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-white border border-border"></div>
              </button>
              <button 
                onClick={() => handleThemeChange('sepia')}
                className={`w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${readerTheme === 'sepia' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text3 hover:bg-bg'}`}
              >
                <div className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-[#f4ecd8] border border-[#d3c6aa]"></div>
              </button>
              <button 
                onClick={() => handleThemeChange('dark')}
                className={`w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${readerTheme === 'dark' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text3 hover:bg-bg'}`}
              >
                <div className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-[#0a0a0f] border border-white/20"></div>
              </button>
              <div className="w-px h-5 md:h-6 bg-border mx-1"></div>
              <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} className="p-1.5 md:p-2 text-text3 hover:text-text rounded-lg transition-colors">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-1.5 md:p-2 text-text3 hover:text-text rounded-lg transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-5 md:h-6 bg-border mx-1"></div>
              <button 
                onClick={toggleFocusMode}
                className="p-1.5 md:p-2 text-accent hover:bg-accent-soft rounded-lg transition-colors"
                title="Exit Immersive Mode"
              >
                <EyeOff className="w-4.5 h-4.5 md:w-5 md:h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Floating Navigation for Immersive Mode */}
        {isFocusMode && (
          <div className={`fixed bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 md:gap-6 transition-all duration-500 ${isHoveringContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center gap-3 md:gap-4 bg-bg2/80 backdrop-blur-xl border border-border p-1.5 md:p-2 rounded-xl md:rounded-2xl shadow-2xl">
              <button 
                onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
                className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-accent disabled:opacity-30 transition-all border border-border"
              >
                <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              
              <div className="flex flex-col items-center min-w-[80px] md:min-w-[100px]">
                <span className="text-[8px] md:text-[10px] font-bold text-text3 uppercase tracking-widest mb-0.5">Page</span>
                <span className="text-xs md:text-sm font-black text-text font-mono tracking-tighter">
                  {pageNumber} <span className="text-text3 mx-0.5">/</span> {numPages || '-'}
                </span>
              </div>

              <button 
                onClick={() => setPageNumber(p => Math.min(numPages || p, p + 1))}
                disabled={pageNumber >= numPages}
                className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-accent disabled:opacity-30 transition-all border border-border"
              >
                <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
          </div>
        )}

        {/* Reading Content Area */}
        <div className={`flex-1 overflow-y-auto bg-bg flex justify-center transition-all duration-500 ${isFocusMode ? 'py-0' : 'py-4 md:py-8'}`}>
          <div 
            className={`transition-all duration-500 ${isFocusMode ? 'shadow-none border-none' : 'shadow-2xl border border-border'} bg-white max-w-full overflow-x-auto`} 
            style={{ 
              minWidth: 'min-content',
              filter: readerTheme === 'dark' ? 'invert(0.9) hue-rotate(180deg)' : readerTheme === 'sepia' ? 'sepia(0.3) contrast(1.1) brightness(0.95)' : 'none'
            }}
          >
            {book && (
              <Document
                file={`http://localhost:4000/api/books/${book.id}/pdf`}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                  <div className="flex flex-col items-center justify-center p-12 md:p-24 text-text2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mb-4"></div>
                    <p className="text-sm font-medium">Loading PDF...</p>
                  </div>
                }
              >
                <Page 
                  pageNumber={pageNumber} 
                  scale={scale} 
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  className="bg-white"
                />
              </Document>
            )}
            {!book && (
              <div className="flex items-center justify-center p-12 md:p-24 text-text2 h-full">
                No book loaded.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Section: Interactive Panel */}
      <div 
        className={`flex flex-col bg-bg2 shadow-2xl overflow-hidden fixed inset-y-0 right-0 z-[70] lg:relative lg:translate-x-0 transition-all duration-500 ease-in-out ${showTutor && !isFocusMode ? 'translate-x-0 opacity-100 border-l border-border' : 'translate-x-full opacity-0 lg:w-0 border-none'}`}
        style={{ width: showTutor && !isFocusMode ? (window.innerWidth < 1024 ? '85vw' : `${sidebarWidth}vw`) : '0px', flexShrink: 0 }}
      >
        <div 
          className="hidden lg:block absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent/50 z-50 transition-colors"
          onMouseDown={() => setIsResizing(true)}
        />
        
        {/* Audio Player */}
        <div className="p-4 md:p-6 border-b border-border bg-accent-soft/30 transition-colors duration-300">
          <div className="bg-bg2/80 backdrop-blur rounded-2xl p-4 md:p-5 border border-accent/10 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent shrink-0">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm font-bold text-text truncate">Text-to-Speech</p>
                  <p className="text-[10px] md:text-xs text-text3 truncate">Listen while you learn</p>
                </div>
              </div>
              <button onClick={() => setShowTutor(false)} className="w-8 h-8 rounded-lg hover:bg-bg3 flex items-center justify-center text-text3 transition-all">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 md:gap-4 mb-4">
              <button className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-accent to-cyan-500 flex items-center justify-center text-white hover:shadow-lg transition-all active:scale-95 shrink-0">
                <Play className="w-4 h-4 md:w-5 md:h-5 fill-current ml-0.5" />
              </button>
              <button className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-bg flex items-center justify-center text-text2 hover:bg-bg2 transition-all border border-border shrink-0">
                <Pause className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <div className="flex-1 h-1 md:h-1.5 bg-bg3 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-accent to-cyan-500 h-full" style={{ width: '35%' }}></div>
              </div>
              <span className="text-[10px] md:text-xs font-bold text-text3">1.0x</span>
            </div>

            <button 
              onClick={() => setActiveTab('Quiz')}
              className="w-full bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl py-2.5 md:py-3 text-white font-bold text-xs md:text-sm flex items-center justify-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4" />
              Generate Quiz
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-4 md:px-6 pt-4 md:pt-6 border-b border-border transition-colors duration-300">
          <div className="flex gap-1 md:gap-2 p-1 bg-bg rounded-2xl border border-border overflow-x-auto scrollbar-none">
            {[
              { id: 'AI Tutor', icon: Sparkles },
              { id: 'Notes', icon: StickyNote },
              { id: 'Code', icon: Code2 },
              { id: 'Quiz', icon: Sparkles }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 md:gap-2 py-2 md:py-3 px-2 rounded-xl text-[10px] md:text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-bg2 text-accent shadow-sm border border-accent/10' : 'text-text3 hover:text-text'}`}
              >
                <tab.icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                <span className="hidden sm:inline">{tab.id}</span>
                <span className="sm:hidden">{tab.id.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Panel Content */}
        <div className="flex-1 flex flex-col overflow-hidden transition-colors duration-300">
          {activeTab === 'Quiz' && <QuizGenerator bookId={bookId} />}
          {activeTab === 'AI Tutor' && (
            <>
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 scrollbar-thin">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-6 md:py-8">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl md:rounded-3xl mx-auto mb-4 bg-accent-soft flex items-center justify-center shadow-lg border border-accent/10">
                      <Bot className="w-7 h-7 md:w-8 md:h-8 text-accent" />
                    </div>
                    <h3 className="font-display text-base md:text-lg font-bold text-text mb-1">AI Tutor Ready</h3>
                    <p className="text-text3 text-xs md:text-sm max-w-[240px] mx-auto leading-relaxed">Ask me anything about this chapter.</p>
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-2 md:gap-3 max-w-[95%] md:max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-bg3 text-text' : 'bg-gradient-to-br from-accent to-cyan-500'}`}>
                        {msg.role === 'user' ? <div className="text-[10px] font-bold">U</div> : <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />}
                      </div>
                      <div className={`space-y-2 md:space-y-3 min-w-0 ${msg.role === 'user' ? 'text-right' : ''}`}>
                        <div className={`border border-border rounded-xl md:rounded-2xl p-4 md:p-5 shadow-sm ${msg.role === 'user' ? 'bg-bg3 text-text rounded-tr-none' : 'bg-bg text-text rounded-tl-none'}`}>
                          <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                        </div>
                        {msg.role === 'ai' && (
                          <div className="flex items-center gap-3 md:gap-4">
                            <span className="text-[9px] font-bold text-text3 uppercase tracking-tighter">AI Tutor</span>
                            <div className="flex gap-2">
                              <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-accent transition-all"><ThumbsUp className="w-3 h-3 md:w-3.5 md:h-3.5" /></button>
                              <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-cyan-500 transition-all"><Copy className="w-3 h-3 md:w-3.5 md:h-3.5" /></button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                
                {isChatLoading && (
                  <div className="flex gap-3 max-w-[90%]">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-bg border border-border rounded-2xl rounded-tl-none p-4 md:p-5 shadow-sm flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-text3 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 md:p-6 border-t border-border bg-bg2 transition-colors duration-300">
                <div className="flex gap-2 md:gap-3 mb-3 md:mb-4">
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
                      className="w-full bg-bg border border-border rounded-xl md:rounded-2xl px-4 py-3 md:px-5 md:py-4 text-xs md:text-sm focus:outline-none focus:border-accent/30 focus:ring-4 focus:ring-accent/5 transition-all resize-none max-h-24 md:max-h-32 text-text"
                    />
                  </div>
                  <button 
                    onClick={handleSendMessage}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="w-11 h-11 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-gradient-to-br from-accent to-cyan-500 text-white flex items-center justify-center shadow-lg disabled:opacity-50 shrink-0"
                  >
                    <Send className="w-4.5 h-4.5 md:w-5 md:h-5" />
                  </button>
                </div>
                <div className="flex items-center justify-center gap-1.5 opacity-40">
                  <Sparkles className="w-2.5 h-2.5 text-accent" />
                  <span className="text-[8px] md:text-[10px] font-bold text-text3 uppercase tracking-[0.2em]">Synapse AI</span>
                </div>
              </div>
            </>
          )}
          
          {activeTab === 'Notes' && (
            <div className="flex-1 p-4 md:p-6 flex flex-col h-full bg-bg relative">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base md:text-lg font-bold text-text">Your Notes</h3>
                {isSavingNote && <span className="text-[10px] md:text-xs text-text3 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div> Saving...</span>}
              </div>
              <div className="flex-1 overflow-y-auto bg-bg border border-border rounded-xl md:rounded-2xl p-1.5 md:p-2 shadow-inner">
                <BlockNoteView 
                  editor={editor} 
                  onChange={handleNotesChange}
                  theme="light"
                  className="min-h-full"
                />
              </div>
            </div>
          )}

          {activeTab === 'Code' && (
            <div className="flex-1 p-3 md:p-4 flex flex-col h-full bg-[#1e1e1e] mt-2 md:mt-4 rounded-t-2xl md:rounded-t-3xl border border-gray-800">
              <div className="flex items-center justify-between mb-2 border-b border-gray-700 pb-2">
                <select 
                  value={codeLanguage} 
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  className="bg-gray-800 text-gray-300 font-mono text-[10px] md:text-sm border-none outline-none rounded px-1.5 py-0.5"
                >
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <button 
                  onClick={handleRunCode}
                  disabled={isExecuting}
                  className="text-cyan-400 text-[10px] md:text-xs font-bold hover:text-cyan-300 disabled:opacity-50"
                >
                  {isExecuting ? 'RUNNING...' : 'RUN'}
                </button>
              </div>
              <textarea 
                className="flex-1 w-full bg-transparent text-gray-300 font-mono text-[11px] md:text-sm focus:outline-none resize-none mb-2"
                placeholder="Write your code here..."
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                spellCheck="false"
              ></textarea>
              <div className="h-1/3 bg-black rounded border border-gray-700 p-2 overflow-y-auto">
                <div className="text-gray-500 text-[9px] md:text-xs mb-1 font-mono uppercase tracking-wider">Output</div>
                <pre className="text-green-400 font-mono text-[10px] md:text-xs whitespace-pre-wrap">{codeOutput}</pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expand Panel Tab */}
      <button 
        onClick={() => setShowTutor(true)}
        className={`fixed top-1/2 right-0 -translate-y-1/2 w-8 h-24 rounded-l-2xl bg-bg2 border border-r-0 border-border shadow-[-5px_0_20px_rgba(0,0,0,0.1)] flex items-center justify-center text-text2 hover:text-cyan-500 hover:w-10 z-[50] transition-all duration-500 ease-in-out ${showTutor ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'} lg:flex`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
    </div>
  );
};

export default CoreChapterReadingPage;
