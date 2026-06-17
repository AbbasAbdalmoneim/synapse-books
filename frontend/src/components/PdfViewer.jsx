import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut,
  RotateCw,
  Info
} from 'lucide-react';

// CRITICAL: Required CSS for text selection and annotations
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

/**
 * PdfViewer - A premium, responsive PDF viewer for Synapse-Books.
 * 
 * @param {string} file - The URL or file path of the PDF.
 * @param {function} onPageChange - Callback when the page changes.
 * @param {string} className - Optional additional classes for the container.
 */
const PdfViewer = ({ file, onPageChange, className = "" }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  const containerRef = useRef(null);
  const observerRef = useRef(null);

  // Reset page number when file changes
  useEffect(() => {
    setPageNumber(1);
    setIsLoading(true);
  }, [file]);

  // Handle successful document load
  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };

  // Handle page navigation
  const changePage = useCallback((offset) => {
    setPageNumber(prevPageNumber => {
      const newPage = Math.min(Math.max(1, prevPageNumber + offset), numPages || 1);
      return newPage;
    });
  }, [numPages]);

  // Sync page changes to parent
  useEffect(() => {
    if (onPageChange) onPageChange(pageNumber);
  }, [pageNumber, onPageChange]);

  // Dynamic Scaling Implementation using ResizeObserver
  useEffect(() => {
    if (containerRef.current) {
      observerRef.current = new ResizeObserver((entries) => {
        const { width } = entries[0].contentRect;
        // Subtract padding/margins if necessary
        setContainerWidth(width);
      });
      observerRef.current.observe(containerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  // Keyboard Navigation Implementation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input or textarea
      const activeElement = document.activeElement;
      const isTyping = activeElement.tagName === 'INPUT' || 
                       activeElement.tagName === 'TEXTAREA' || 
                       activeElement.isContentEditable;
      
      if (isTyping) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault(); // Prevent scroll
        changePage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault(); // Prevent scroll
        changePage(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changePage]); // changePage is now stable via useCallback

  // Center and scale logic
  // We want the page to fit comfortably within the container, 
  // but also respect a maximum layout width for better readability.
  const maxWidth = 1024; // max-w-5xl equivalent
  const calculatedWidth = Math.min(containerWidth * 0.9, maxWidth) * scale;

  return (
    <div className={`flex flex-col h-full bg-zinc-900 overflow-hidden relative ${className}`}>
      
      {/* Top Toolbar - Floating glass effect */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 bg-zinc-800/80 backdrop-blur-md border border-white/10 p-2 rounded-2xl shadow-2xl transition-all duration-300 hover:bg-zinc-800/95">
        
        {/* Pagination Controls */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => changePage(-1)}
            disabled={pageNumber <= 1}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl disabled:opacity-20 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-3">
            <span className="text-sm font-bold text-white font-mono">
              {pageNumber}
            </span>
            <span className="text-zinc-500 text-xs">/</span>
            <span className="text-sm font-medium text-zinc-400 font-mono">
              {numPages || '--'}
            </span>
          </div>
          <button 
            onClick={() => changePage(1)}
            disabled={pageNumber >= numPages}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl disabled:opacity-20 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="w-px h-6 bg-white/10 mx-1"></div>

        {/* Zoom & Rotation Controls */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setScale(s => Math.max(0.5, s - 0.1))}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-bold text-zinc-500 min-w-[32px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button 
            onClick={() => setScale(s => Math.min(2, s + 0.1))}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setRotation(r => (r + 90) % 360)}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all ml-1"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Reading Canvas */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden flex justify-center p-8 pt-24 transition-all duration-300 scrollbar-hide"
      >
        <div className="relative group transition-all duration-500 ease-out">
          {/* Document container with premium styling */}
          <div className={`
            relative z-10 
            rounded-lg overflow-hidden 
            shadow-[0_20px_50px_rgba(0,0,0,0.5)] 
            border border-white/5 
            transition-all duration-500
            ${isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}
          `}>
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex flex-col items-center justify-center p-32 gap-4">
                  <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
                  <p className="text-zinc-500 font-medium text-sm animate-pulse">Processing document...</p>
                </div>
              }
              error={
                <div className="flex flex-col items-center justify-center p-20 gap-3 text-red-400">
                  <Info className="w-8 h-8" />
                  <p className="text-sm font-semibold">Failed to load PDF</p>
                </div>
              }
            >
              <Page 
                pageNumber={pageNumber} 
                width={calculatedWidth}
                rotate={rotation}
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="transition-all duration-300 ease-in-out"
              />
            </Document>
          </div>

          {/* Decorative glow behind the page */}
          <div className="absolute -inset-4 bg-cyan-500/5 blur-3xl rounded-full pointer-events-none transition-opacity duration-1000 group-hover:opacity-100 opacity-0"></div>
        </div>
      </div>

      {/* Bottom Progress Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-xs px-4">
        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
            style={{ width: `${(pageNumber / (numPages || 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* CSS for custom scrollbar and text alignment */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        /* Ensure text layer aligns perfectly */
        .react-pdf__Page__textContent {
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default PdfViewer;
