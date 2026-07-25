import React, { useEffect, useRef } from 'react';
import { usePollStore, type Poll } from '../store/usePollStore';
import PollCard from './PollCard';
import { Search } from 'lucide-react';

interface PollListProps {
  onOpenDetails: (poll: Poll) => void;
}

export const PollList: React.FC<PollListProps> = ({ onOpenDetails }) => {
  const polls = usePollStore((state) => state.polls);
  const isLoading = usePollStore((state) => state.isLoading);
  const hasMore = usePollStore((state) => state.hasMore);
  const fetchPolls = usePollStore((state) => state.fetchPolls);
  
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Initial fetch on mount
  useEffect(() => {
    fetchPolls(false); // Initial load, don't append
  }, [fetchPolls]);

  // IntersectionObserver for Infinite Scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !isLoading) {
          fetchPolls(true); // Fetch and append next page
        }
      },
      {
        root: null, // viewport
        rootMargin: '150px', // trigger slightly before to maintain fluid scroll
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.unobserve(sentinel);
      observer.disconnect();
    };
  }, [fetchPolls, hasMore, isLoading]);

  if (polls.length === 0 && !isLoading) {
    return (
      <div className="empty-state">
        <Search size={48} color="var(--text-muted)" />
        <h3 className="empty-state-title">No Movie Polls Found</h3>
        <p>Try adjusting your search terms or filter selections.</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      <div className="polls-grid">
        {polls.map((poll) => (
          <PollCard 
            key={poll.id} 
            poll={poll} 
            onOpenDetails={onOpenDetails}
          />
        ))}
      </div>

      {/* Sentinel Element for Infinite Scroll */}
      <div ref={sentinelRef} className="sentinel">
        {isLoading && (
          <div className="loading-spinner" aria-label="Loading more movie polls..." />
        )}
        {!hasMore && polls.length > 0 && (
          <span className="no-more-polls">You have caught up with all movie polls!</span>
        )}
      </div>
    </div>
  );
};

export default PollList;
