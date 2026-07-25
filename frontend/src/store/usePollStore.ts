import { create } from 'zustand';

export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
}

export interface Poll {
  id: string;
  movieTitle: string;
  genre: string;
  status: 'active' | 'closed';
  totalVotes: number;
  averageRating: number | null;
  options: PollOption[];
  createdAt: string;
}

export interface FilterState {
  search: string;
  genre: string;
  status: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface PollState {
  // Data
  polls: Poll[];
  page: number;
  limit: number;
  hasMore: boolean;
  isLoading: boolean;
  isPolling: boolean;
  error: string | null;
  
  // Filters
  filters: FilterState;
  
  // User interactions local cache
  userVotes: Record<string, string>; // pollId -> optionId
  userRatings: Record<string, number>; // pollId -> rating (1-5)
  mutatingPolls: Record<string, boolean>; // pollId -> isMutating
  
  // Toasts
  toasts: ToastMessage[];
  
  // Actions
  fetchPolls: (append?: boolean) => Promise<void>;
  setFilters: (filters: Partial<FilterState>) => void;
  castVote: (pollId: string, optionId: string) => Promise<void>;
  castRate: (pollId: string, rating: number) => Promise<void>;
  pollUpdates: () => Promise<void>;
  addToast: (message: string, type: 'success' | 'error') => void;
  removeToast: (id: string) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const usePollStore = create<PollState>((set, get) => ({
  polls: [],
  page: 1,
  limit: 10,
  hasMore: true,
  isLoading: false,
  isPolling: false,
  error: null,
  filters: {
    search: '',
    genre: '',
    status: '',
  },
  userVotes: {},
  userRatings: {},
  mutatingPolls: {},
  toasts: [],

  // Add toast notification
  addToast: (message, type) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },

  // Remove toast notification
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Fetch paginated and filtered polls from the server
  fetchPolls: async (append = false) => {
    const { page, limit, filters, isLoading, hasMore } = get();
    
    // If not appending, reset page to 1
    const targetPage = append ? page : 1;
    
    // Prevent fetching if already loading, or if appending and no more items
    if (isLoading || (append && !hasMore)) return;
    
    set({ isLoading: true, error: null });
    
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('page', targetPage.toString());
      queryParams.append('limit', limit.toString());
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.genre) queryParams.append('genre', filters.genre);
      if (filters.status) queryParams.append('status', filters.status);
      
      const response = await fetch(`${API_BASE_URL}/polls?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch polls');
      }
      
      const data: Poll[] = await response.json();
      
      set((state) => {
        const newPolls = append ? [...state.polls, ...data] : data;
        // Filter unique in case of duplicates from race conditions
        const uniquePolls = newPolls.filter((poll, index, self) =>
          self.findIndex((p) => p.id === poll.id) === index
        );
        
        return {
          polls: uniquePolls,
          page: append ? targetPage + 1 : 2, // set next page
          hasMore: data.length === limit,
          isLoading: false,
        };
      });
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'An error occurred' });
      get().addToast('Error fetching movie polls', 'error');
    }
  },

  // Change filters, clear entities cache and reset pagination
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      page: 1,
      hasMore: true,
      polls: [], // Clear cache on filter change
    }));
    get().fetchPolls(false);
  },

  // Cast optimistic vote and handle API request with rollback
  castVote: async (pollId, optionId) => {
    const { polls, userVotes, mutatingPolls } = get();
    
    // Safety check: already voted or currently mutating or poll closed
    const poll = polls.find(p => p.id === pollId);
    if (!poll || userVotes[pollId] || mutatingPolls[pollId] || poll.status === 'closed') {
      return;
    }
    
    // 1. Capture Previous State for rollback
    const originalPolls = JSON.parse(JSON.stringify(polls));
    const originalUserVotes = { ...userVotes };
    
    // 2. Mutate State Optimistically
    const updatedPolls = polls.map((p) => {
      if (p.id === pollId) {
        const updatedOptions = p.options.map((opt) => {
          if (opt.id === optionId) {
            return { ...opt, voteCount: opt.voteCount + 1 };
          }
          return opt;
        });
        return {
          ...p,
          totalVotes: p.totalVotes + 1,
          options: updatedOptions,
        };
      }
      return p;
    });
    
    set((state) => ({
      polls: updatedPolls,
      userVotes: { ...state.userVotes, [pollId]: optionId },
      mutatingPolls: { ...state.mutatingPolls, [pollId]: true } // Prevent background override
    }));
    
    // 3. Execute Network Request
    try {
      const response = await fetch(`${API_BASE_URL}/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      });
      
      if (!response.ok) {
        throw new Error('Server returned an error');
      }
      
      const updatedPollFromServer: Poll = await response.json();
      
      // 4. Handle Success
      set((state) => {
        const finalPolls = state.polls.map((p) => {
          if (p.id === pollId) {
            // Keep the server's exact data, but retain local userRatings/votes
            return {
              ...updatedPollFromServer,
              // Keep ratings in case server hasn't updated its rating cache or vice versa
              averageRating: updatedPollFromServer.averageRating !== null ? updatedPollFromServer.averageRating : p.averageRating
            };
          }
          return p;
        });
        
        const newMutating = { ...state.mutatingPolls };
        delete newMutating[pollId];
        
        return {
          polls: finalPolls,
          mutatingPolls: newMutating,
        };
      });
      
      get().addToast('Vote cast successfully!', 'success');
    } catch (err) {
      // 5. Handle Failure: Revert to previous state
      set((state) => {
        const newMutating = { ...state.mutatingPolls };
        delete newMutating[pollId];
        
        return {
          polls: originalPolls,
          userVotes: originalUserVotes,
          mutatingPolls: newMutating,
        };
      });
      
      get().addToast('Failed to cast vote. Retrying...', 'error');
    }
  },

  // Cast rating for a movie
  castRate: async (pollId, rating) => {
    const { polls, mutatingPolls } = get();
    const poll = polls.find(p => p.id === pollId);
    if (!poll || mutatingPolls[pollId]) return;
    
    // Mark as mutating
    set((state) => ({
      mutatingPolls: { ...state.mutatingPolls, [pollId]: true },
      userRatings: { ...state.userRatings, [pollId]: rating },
    }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/polls/${pollId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });
      
      if (!response.ok) {
        throw new Error('Rating server error');
      }
      
      const updatedPoll: Poll = await response.json();
      
      set((state) => {
        const updated = state.polls.map((p) => {
          if (p.id === pollId) {
            return {
              ...p,
              averageRating: updatedPoll.averageRating,
            };
          }
          return p;
        });
        const newMutating = { ...state.mutatingPolls };
        delete newMutating[pollId];
        
        return {
          polls: updated,
          mutatingPolls: newMutating,
        };
      });
      
      get().addToast('Rating submitted!', 'success');
    } catch (err) {
      set((state) => {
        const newMutating = { ...state.mutatingPolls };
        delete newMutating[pollId];
        return { mutatingPolls: newMutating };
      });
      get().addToast('Failed to submit rating.', 'error');
    }
  },

  // Background short-polling to keep counts updated silently
  pollUpdates: async () => {
    const { filters, isPolling, polls } = get();
    
    // Don't poll if already loading, already polling, or if no polls are loaded
    if (isPolling || polls.length === 0) return;
    
    set({ isPolling: true });
    
    try {
      // Calculate how many items are currently loaded
      const totalLoaded = polls.length;
      
      const queryParams = new URLSearchParams();
      queryParams.append('page', '1');
      // Fetch all items up to currently loaded limit
      queryParams.append('limit', totalLoaded.toString());
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.genre) queryParams.append('genre', filters.genre);
      if (filters.status) queryParams.append('status', filters.status);
      
      const response = await fetch(`${API_BASE_URL}/polls?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Polling failed');
      }
      
      const freshPolls: Poll[] = await response.json();
      
      set((state) => {
        const mergedPolls = state.polls.map((existingPoll) => {
          // If a poll is currently mutating (optimistic update in-flight), do not overwrite it
          if (state.mutatingPolls[existingPoll.id]) {
            return existingPoll;
          }
          
          const fresh = freshPolls.find((p) => p.id === existingPoll.id);
          if (fresh) {
            return {
              ...existingPoll,
              totalVotes: fresh.totalVotes,
              averageRating: fresh.averageRating,
              options: existingPoll.options.map((opt) => {
                const freshOpt = fresh.options.find((o) => o.id === opt.id);
                return freshOpt ? { ...opt, voteCount: freshOpt.voteCount } : opt;
              }),
            };
          }
          return existingPoll;
        });
        
        return {
          polls: mergedPolls,
          isPolling: false,
        };
      });
    } catch (err) {
      // Fail silently for background polling to not disrupt user experience
      set({ isPolling: false });
    }
  },
}));
