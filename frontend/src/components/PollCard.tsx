import React from 'react';
import { usePollStore, type Poll } from '../store/usePollStore';
import StarRating from './StarRating';
import { Award, Clock } from 'lucide-react';

interface PollCardProps {
  poll: Poll;
  onOpenDetails: (poll: Poll) => void;
}

export const PollCard: React.FC<PollCardProps> = ({ poll, onOpenDetails }) => {
  const userVote = usePollStore((state) => state.userVotes[poll.id]);
  const mutatingPolls = usePollStore((state) => state.mutatingPolls);
  const castVote = usePollStore((state) => state.castVote);

  const hasVoted = userVote !== undefined;
  const isMutating = mutatingPolls[poll.id] === true;
  const isClosed = poll.status === 'closed';

  const handleVote = async (optionId: string) => {
    if (hasVoted || isClosed || isMutating) return;
    await castVote(poll.id, optionId);
  };

  return (
    <article className="poll-card" aria-labelledby={`poll-title-${poll.id}`}>
      <div className="poll-card-header">
        <h2 id={`poll-title-${poll.id}`} className="poll-card-title">
          {poll.movieTitle}
        </h2>
      </div>

      <div className="poll-badges">
        <span className="badge badge-genre">{poll.genre}</span>
        <span className={`badge badge-status-${poll.status}`}>
          {isClosed ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> Closed
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Award size={12} /> Active
            </span>
          )}
        </span>
      </div>

      <ul className="poll-options-list">
        {poll.options.map((option) => {
          const isSelected = userVote === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                className={`option-button ${isSelected ? 'voted-highlight' : ''}`}
                onClick={() => handleVote(option.id)}
                disabled={hasVoted || isClosed || isMutating}
                aria-pressed={isSelected}
              >
                <span className="option-text">{option.text}</span>
                <span className="option-votes">
                  {option.voteCount} {option.voteCount === 1 ? 'vote' : 'votes'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="poll-card-footer">
        <button
          type="button"
          className="btn-details"
          onClick={() => onOpenDetails(poll)}
          aria-label={`View details and vote results for ${poll.movieTitle}`}
        >
          View Details
        </button>

        <StarRating 
          pollId={poll.id} 
          initialRating={poll.averageRating}
          disabled={isMutating}
        />
      </div>
    </article>
  );
};

export default PollCard;
