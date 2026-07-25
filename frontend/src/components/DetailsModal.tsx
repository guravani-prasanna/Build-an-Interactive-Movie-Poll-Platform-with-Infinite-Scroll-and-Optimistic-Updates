import React, { useEffect, useRef } from 'react';
import { X, Film, BarChart2 } from 'lucide-react';
import type { Poll } from '../store/usePollStore';

interface DetailsModalProps {
  poll: Poll | null;
  onClose: () => void;
}

export const DetailsModal: React.FC<DetailsModalProps> = ({ poll, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (poll) {
      // 1. Store previous focused element to restore it on close
      previousFocusRef.current = document.activeElement as HTMLElement;

      // 2. Trapped Focus: Query focusable elements inside modal
      const focusableElementsString = 'button, [href], input, select, textarea, [tabindex="0"]';
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (!modalRef.current) return;
        
        const focusableElements = Array.from(
          modalRef.current.querySelectorAll(focusableElementsString)
        ) as HTMLElement[];
        
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.key === 'Tab') {
          if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstElement) {
              lastElement.focus();
              e.preventDefault();
            }
          } else {
            // Tab
            if (document.activeElement === lastElement) {
              firstElement.focus();
              e.preventDefault();
            }
          }
        } else if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);

      // 3. Shift focus to modal container or close button immediately
      setTimeout(() => {
        const closeBtn = modalRef.current?.querySelector('.modal-close-btn') as HTMLElement;
        if (closeBtn) {
          closeBtn.focus();
        } else {
          modalRef.current?.focus();
        }
      }, 50);

      // Cleanup event listener and restore focus
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        if (previousFocusRef.current) {
          previousFocusRef.current.focus();
        }
      };
    }
  }, [poll, onClose]);

  if (!poll) return null;

  const totalVotes = poll.options.reduce((acc, opt) => acc + opt.voteCount, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        ref={modalRef}
        className="modal-content" 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title-id"
        tabIndex={-1}
      >
        <button 
          className="modal-close-btn" 
          onClick={onClose}
          aria-label="Close details modal"
        >
          <X size={20} />
        </button>

        <header style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-color)' }}>
            <Film size={20} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Movie Statistics
            </span>
          </div>
          <h2 id="modal-title-id" className="modal-title">{poll.movieTitle}</h2>
        </header>

        <div className="modal-meta">
          <span className="badge badge-genre">{poll.genre}</span>
          <span className={`badge badge-status-${poll.status}`}>
            {poll.status}
          </span>
          {poll.averageRating && (
            <span className="badge" style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}>
              Rating: {poll.averageRating}★
            </span>
          )}
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart2 size={16} /> Vote Breakdown
          </h3>
          
          <div className="results-distribution">
            {poll.options.map((option) => {
              const percentage = totalVotes > 0 
                ? Math.round((option.voteCount / totalVotes) * 100) 
                : 0;

              return (
                <div key={option.id} className="result-bar-wrapper">
                  <div className="result-bar-header">
                    <span className="result-bar-option">{option.text}</span>
                    <span className="result-bar-percentage">{percentage}%</span>
                  </div>
                  
                  <div className="result-bar-track">
                    <div 
                      className="result-bar-fill" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  
                  <div className="result-bar-stats">
                    {option.voteCount} {option.voteCount === 1 ? 'vote' : 'votes'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="total-votes-label">
            <span>Total votes cast</span>
            <span className="total-votes-count">{totalVotes}</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DetailsModal;
