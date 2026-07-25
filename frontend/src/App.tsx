import { useEffect, useState } from 'react';
import { usePollStore } from './store/usePollStore';
import PollList from './components/PollList';
import DetailsModal from './components/DetailsModal';
import ToastContainer from './components/Toast';
import { Film, Search, SlidersHorizontal } from 'lucide-react';

function App() {
  const filters = usePollStore((state) => state.filters);
  const setFilters = usePollStore((state) => state.setFilters);
  const pollUpdates = usePollStore((state) => state.pollUpdates);
  const polls = usePollStore((state) => state.polls);

  const [searchQuery, setSearchQuery] = useState(filters.search);
  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);

  // Find the selected poll in the store to keep details reactive (e.g., updates during polling)
  const selectedPoll = polls.find(p => p.id === selectedPollId) || null;

  // Debounce search input for 300ms
  useEffect(() => {
    if (searchQuery === filters.search) return;

    const delayDebounceFn = setTimeout(() => {
      setFilters({ search: searchQuery });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, filters.search, setFilters]);

  // Sync state if filters reset from elsewhere
  useEffect(() => {
    setSearchQuery(filters.search);
  }, [filters.search]);

  // Set up background short-polling (every 8 seconds) with Page Visibility API
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (!document.hidden) {
          pollUpdates();
        }
      }, 8000);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      } else {
        // Trigger a background update instantly when user comes back, then resume interval
        pollUpdates();
        startPolling();
      }
    };

    startPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerId) clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pollUpdates]);

  return (
    <div className="app-container">
      {/* Navbar with Search and Filter tools */}
      <nav className="navbar" role="navigation" aria-label="Main Navigation">
        <div className="logo" aria-label="CinePoll Platform">
          <Film size={28} />
          <span>CinePoll</span>
        </div>

        <div className="search-filter-bar">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              id="search-input-field"
              type="text"
              className="search-input"
              placeholder="Search movie polls..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search movie polls by title"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={18} color="var(--text-secondary)" aria-hidden="true" />
            
            <label htmlFor="genre-filter" className="screen-reader-only">Filter by Genre</label>
            <select
              id="genre-filter"
              className="filter-dropdown"
              value={filters.genre}
              onChange={(e) => setFilters({ genre: e.target.value })}
            >
              <option value="">All Genres</option>
              <option value="Action">Action</option>
              <option value="Comedy">Comedy</option>
              <option value="Drama">Drama</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Horror">Horror</option>
              <option value="Romance">Romance</option>
              <option value="Thriller">Thriller</option>
              <option value="Animation">Animation</option>
            </select>

            <label htmlFor="status-filter" className="screen-reader-only">Filter by Status</label>
            <select
              id="status-filter"
              className="filter-dropdown"
              value={filters.status}
              onChange={(e) => setFilters({ status: e.target.value })}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </nav>

      {/* Main page content containing movies list */}
      <main className="main-content">
        <h1 className="screen-reader-only">Movie Polling Dashboard</h1>
        <PollList onOpenDetails={(poll) => setSelectedPollId(poll.id)} />
      </main>

      {/* Pop-up results modal */}
      <DetailsModal 
        poll={selectedPoll} 
        onClose={() => setSelectedPollId(null)} 
      />

      {/* Screen notifications */}
      <ToastContainer />
    </div>
  );
}

export default App;
