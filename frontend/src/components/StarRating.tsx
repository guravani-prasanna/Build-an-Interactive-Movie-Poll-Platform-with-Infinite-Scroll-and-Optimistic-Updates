import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { usePollStore } from '../store/usePollStore';

interface StarRatingProps {
  pollId: string;
  initialRating: number | null;
  disabled: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({ pollId, initialRating, disabled }) => {
  const userRating = usePollStore((state) => state.userRatings[pollId]);
  const castRate = usePollStore((state) => state.castRate);

  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [kbFocusedRating, setKbFocusedRating] = useState<number | null>(null);

  // Active rating is userRating (if they voted), or hovered rating (if mouse is over), 
  // or keyboard focused rating (if keyboard navigating), or the movie's averageRating.
  const displayRating = hoveredRating !== null 
    ? hoveredRating 
    : kbFocusedRating !== null
      ? kbFocusedRating
      : userRating !== undefined 
        ? userRating 
        : initialRating !== null 
          ? Math.round(initialRating) 
          : 0;

  const handleRate = async (value: number) => {
    if (disabled || userRating !== undefined) return;
    await castRate(pollId, value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || userRating !== undefined) return;

    // Use current displayRating or start at 0
    let currentTemp = kbFocusedRating !== null ? kbFocusedRating : (userRating || Math.round(initialRating || 0) || 0);

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(5, currentTemp + 1 || 1);
      setKbFocusedRating(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = Math.max(1, currentTemp - 1);
      setKbFocusedRating(prev);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (kbFocusedRating !== null) {
        handleRate(kbFocusedRating);
      }
    } else if (e.key === 'Escape') {
      setKbFocusedRating(null);
    }
  };

  const handleBlur = () => {
    setKbFocusedRating(null);
  };

  return (
    <div className="star-rating-container">
      <div 
        className="stars-row"
        role="slider"
        aria-valuenow={userRating || Math.round(initialRating || 0) || undefined}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-label={userRating ? `Rated ${userRating} stars` : `Rate this movie (average: ${initialRating || 'no ratings'})`}
        tabIndex={disabled || userRating !== undefined ? -1 : 0}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star-button ${star <= displayRating ? 'active' : ''} ${hoveredRating && star <= hoveredRating ? 'hovered' : ''}`}
            onClick={() => handleRate(star)}
            onMouseEnter={() => !disabled && userRating === undefined && setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(null)}
            disabled={disabled || userRating !== undefined}
            tabIndex={-1} // Handled by slider keyboard events
            aria-hidden="true" // Hidden from accessibility to avoid button confusion since outer container acts as slider
          >
            <Star 
              size={18} 
              fill={star <= displayRating ? "currentColor" : "none"} 
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <div className="rating-text">
        {userRating ? (
          <span style={{ color: 'var(--success-color)' }}>You rated: {userRating}★</span>
        ) : initialRating ? (
          <span>{initialRating}★ Avg</span>
        ) : (
          <span>No ratings</span>
        )}
      </div>
    </div>
  );
};

export default StarRating;
