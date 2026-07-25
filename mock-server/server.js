const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// In-memory Database of 32 movies
let polls = [
  {
    id: "1",
    movieTitle: "Inception",
    genre: "Sci-Fi",
    status: "active",
    totalVotes: 320,
    averageRating: 4.8,
    ratings: [5, 5, 4, 5, 5],
    options: [
      { id: "1-1", text: "Masterpiece", voteCount: 210 },
      { id: "1-2", text: "Great mind-bender", voteCount: 80 },
      { id: "1-3", text: "Overrated/Too complex", voteCount: 30 }
    ],
    createdAt: "2026-01-10T10:00:00Z"
  },
  {
    id: "2",
    movieTitle: "The Dark Knight",
    genre: "Action",
    status: "active",
    totalVotes: 450,
    averageRating: 4.9,
    ratings: [5, 5, 5, 4, 5],
    options: [
      { id: "2-1", text: "Best superhero movie", voteCount: 350 },
      { id: "2-2", text: "Great thriller", voteCount: 80 },
      { id: "2-3", text: "Decent action flick", voteCount: 20 }
    ],
    createdAt: "2026-01-11T12:00:00Z"
  },
  {
    id: "3",
    movieTitle: "Interstellar",
    genre: "Sci-Fi",
    status: "active",
    totalVotes: 280,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "3-1", text: "Visually stunning journey", voteCount: 190 },
      { id: "3-2", text: "Emotional family drama", voteCount: 70 },
      { id: "3-3", text: "Scientific nonsense", voteCount: 20 }
    ],
    createdAt: "2026-01-12T14:30:00Z"
  },
  {
    id: "4",
    movieTitle: "Pulp Fiction",
    genre: "Thriller",
    status: "active",
    totalVotes: 150,
    averageRating: 4.6,
    ratings: [4, 5, 5, 4, 5],
    options: [
      { id: "4-1", text: "Iconic dialogues & narrative", voteCount: 110 },
      { id: "4-2", text: "Violent but entertaining", voteCount: 30 },
      { id: "4-3", text: "Not my style", voteCount: 10 }
    ],
    createdAt: "2026-01-13T09:15:00Z"
  },
  {
    id: "5",
    movieTitle: "Spirited Away",
    genre: "Animation",
    status: "active",
    totalVotes: 210,
    averageRating: 4.9,
    ratings: [5, 5, 5, 5, 4],
    options: [
      { id: "5-1", text: "Breathtakingly magical", voteCount: 160 },
      { id: "5-2", text: "Charming family movie", voteCount: 40 },
      { id: "5-3", text: "Weird fantasy world", voteCount: 10 }
    ],
    createdAt: "2026-01-14T08:00:00Z"
  },
  {
    id: "6",
    movieTitle: "Parasite",
    genre: "Thriller",
    status: "active",
    totalVotes: 195,
    averageRating: 4.8,
    ratings: [5, 5, 4, 5, 5],
    options: [
      { id: "6-1", text: "Brilliant social commentary", voteCount: 145 },
      { id: "6-2", text: "Gripping suspense", voteCount: 40 },
      { id: "6-3", text: "Depressing ending", voteCount: 10 }
    ],
    createdAt: "2026-01-15T18:00:00Z"
  },
  {
    id: "7",
    movieTitle: "The Matrix",
    genre: "Sci-Fi",
    status: "active",
    totalVotes: 380,
    averageRating: 4.8,
    ratings: [5, 5, 5, 4, 5],
    options: [
      { id: "7-1", text: "Red Pill: Groundbreaking sci-fi", voteCount: 310 },
      { id: "7-2", text: "Blue Pill: Just standard action", voteCount: 50 },
      { id: "7-3", text: "Too confusing", voteCount: 20 }
    ],
    createdAt: "2026-01-16T11:00:00Z"
  },
  {
    id: "8",
    movieTitle: "Superbad",
    genre: "Comedy",
    status: "active",
    totalVotes: 130,
    averageRating: 4.3,
    ratings: [4, 4, 5, 4, 3],
    options: [
      { id: "8-1", text: "Hilarious teen comedy", voteCount: 95 },
      { id: "8-2", text: "McLovin is a legend", voteCount: 30 },
      { id: "8-3", text: "Immature humor", voteCount: 5 }
    ],
    createdAt: "2026-01-17T20:00:00Z"
  },
  {
    id: "9",
    movieTitle: "Gladiator",
    genre: "Action",
    status: "active",
    totalVotes: 240,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "9-1", text: "Are you not entertained?", voteCount: 180 },
      { id: "9-2", text: "Epic historical action", voteCount: 50 },
      { id: "9-3", text: "A bit melodramatic", voteCount: 10 }
    ],
    createdAt: "2026-01-18T15:00:00Z"
  },
  {
    id: "10",
    movieTitle: "Whiplash",
    genre: "Drama",
    status: "active",
    totalVotes: 175,
    averageRating: 4.8,
    ratings: [5, 5, 5, 4, 5],
    options: [
      { id: "10-1", text: "Intense musical thriller", voteCount: 130 },
      { id: "10-2", text: "Terrifyingly brilliant acting", voteCount: 35 },
      { id: "10-3", text: "Too stressful to watch", voteCount: 10 }
    ],
    createdAt: "2026-01-19T13:45:00Z"
  },
  {
    id: "11",
    movieTitle: "La La Land",
    genre: "Romance",
    status: "active",
    totalVotes: 160,
    averageRating: 4.5,
    ratings: [4, 5, 4, 5, 4],
    options: [
      { id: "11-1", text: "Beautiful bittersweet story", voteCount: 110 },
      { id: "11-2", text: "Great music & visuals", voteCount: 40 },
      { id: "11-3", text: "Overrated musical", voteCount: 10 }
    ],
    createdAt: "2026-01-20T17:15:00Z"
  },
  {
    id: "12",
    movieTitle: "The Conjuring",
    genre: "Horror",
    status: "active",
    totalVotes: 140,
    averageRating: 4.2,
    ratings: [4, 4, 4, 5, 3],
    options: [
      { id: "12-1", text: "Genuinely scary jump scares", voteCount: 95 },
      { id: "12-2", text: "Great atmospheric horror", voteCount: 35 },
      { id: "12-3", text: "Stereotypical haunted house", voteCount: 10 }
    ],
    createdAt: "2026-01-21T22:30:00Z"
  },
  {
    id: "13",
    movieTitle: "Get Out",
    genre: "Horror",
    status: "active",
    totalVotes: 185,
    averageRating: 4.7,
    ratings: [5, 5, 4, 5, 4],
    options: [
      { id: "13-1", text: "Masterful social thriller", voteCount: 140 },
      { id: "13-2", text: "Clever and unsettling", voteCount: 35 },
      { id: "13-3", text: "Slow burn with simple payoff", voteCount: 10 }
    ],
    createdAt: "2026-01-22T19:00:00Z"
  },
  {
    id: "14",
    movieTitle: "The Hangover",
    genre: "Comedy",
    status: "closed",
    totalVotes: 290,
    averageRating: 4.4,
    ratings: [4, 4, 5, 5, 3],
    options: [
      { id: "14-1", text: "Instant classic comedy", voteCount: 210 },
      { id: "14-2", text: "Crazy, hilarious bachelor party", voteCount: 65 },
      { id: "14-3", text: "Crude and offensive", voteCount: 15 }
    ],
    createdAt: "2026-01-23T11:00:00Z"
  },
  {
    id: "15",
    movieTitle: "Titanic",
    genre: "Romance",
    status: "closed",
    totalVotes: 510,
    averageRating: 4.6,
    ratings: [5, 4, 5, 4, 5],
    options: [
      { id: "15-1", text: "Timeless romantic epic", voteCount: 380 },
      { id: "15-2", text: "Visually spectacular tragedy", voteCount: 100 },
      { id: "15-3", text: "There was room on that door!", voteCount: 30 }
    ],
    createdAt: "2026-01-24T09:00:00Z"
  },
  {
    id: "16",
    movieTitle: "Spider-Man: Into the Spider-Verse",
    genre: "Animation",
    status: "active",
    totalVotes: 340,
    averageRating: 4.9,
    ratings: [5, 5, 5, 5, 5],
    options: [
      { id: "16-1", text: "Visually groundbreaking masterpiece", voteCount: 280 },
      { id: "16-2", text: "Best Spider-Man story", voteCount: 50 },
      { id: "16-3", text: "Just a good cartoon", voteCount: 10 }
    ],
    createdAt: "2026-01-25T14:00:00Z"
  },
  {
    id: "17",
    movieTitle: "The Grand Budapest Hotel",
    genre: "Comedy",
    status: "active",
    totalVotes: 165,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "17-1", text: "Visually delicious aesthetics", voteCount: 125 },
      { id: "17-2", text: "Quirky, charming storytelling", voteCount: 30 },
      { id: "17-3", text: "Too stylized for me", voteCount: 10 }
    ],
    createdAt: "2026-01-26T10:30:00Z"
  },
  {
    id: "18",
    movieTitle: "The Shawshank Redemption",
    genre: "Drama",
    status: "active",
    totalVotes: 480,
    averageRating: 4.9,
    ratings: [5, 5, 5, 5, 5],
    options: [
      { id: "18-1", text: "Best movie of all time", voteCount: 410 },
      { id: "18-2", text: "Inspiring prison escape", voteCount: 60 },
      { id: "18-3", text: "Slow paced drama", voteCount: 10 }
    ],
    createdAt: "2026-01-27T08:00:00Z"
  },
  {
    id: "19",
    movieTitle: "Dune: Part Two",
    genre: "Sci-Fi",
    status: "active",
    totalVotes: 310,
    averageRating: 4.8,
    ratings: [5, 5, 4, 5, 5],
    options: [
      { id: "19-1", text: "Epic cinematic triumph", voteCount: 240 },
      { id: "19-2", text: "Amazing audio-visual design", voteCount: 55 },
      { id: "19-3", text: "A bit long and dry", voteCount: 15 }
    ],
    createdAt: "2026-01-28T16:00:00Z"
  },
  {
    id: "20",
    movieTitle: "Knives Out",
    genre: "Thriller",
    status: "active",
    totalVotes: 215,
    averageRating: 4.6,
    ratings: [4, 5, 5, 4, 4],
    options: [
      { id: "20-1", text: "Clever modern whodunit", voteCount: 170 },
      { id: "20-2", text: "Great ensemble cast", voteCount: 35 },
      { id: "20-3", text: "Predictable twist", voteCount: 10 }
    ],
    createdAt: "2026-01-29T12:00:00Z"
  },
  {
    id: "21",
    movieTitle: "Shrek 2",
    genre: "Animation",
    status: "closed",
    totalVotes: 280,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "21-1", text: "Perfect sequel", voteCount: 220 },
      { id: "21-2", text: "Soundtrack is pure gold", voteCount: 50 },
      { id: "21-3", text: "Worse than the first", voteCount: 10 }
    ],
    createdAt: "2026-01-30T10:00:00Z"
  },
  {
    id: "22",
    movieTitle: "Eternal Sunshine of the Spotless Mind",
    genre: "Romance",
    status: "active",
    totalVotes: 145,
    averageRating: 4.6,
    ratings: [5, 4, 5, 4, 5],
    options: [
      { id: "22-1", text: "Deeply emotional & creative", voteCount: 105 },
      { id: "22-2", text: "Jim Carrey's best dramatic work", voteCount: 30 },
      { id: "22-3", text: "Depressing love story", voteCount: 10 }
    ],
    createdAt: "2026-01-31T21:00:00Z"
  },
  {
    id: "23",
    movieTitle: "Mad Max: Fury Road",
    genre: "Action",
    status: "active",
    totalVotes: 330,
    averageRating: 4.8,
    ratings: [5, 5, 5, 4, 5],
    options: [
      { id: "23-1", text: "Action masterpiece on wheels", voteCount: 260 },
      { id: "23-2", text: "Stunning practical effects", voteCount: 55 },
      { id: "23-3", text: "Basically one long chase", voteCount: 15 }
    ],
    createdAt: "2026-02-01T15:30:00Z"
  },
  {
    id: "24",
    movieTitle: "The Truman Show",
    genre: "Drama",
    status: "active",
    totalVotes: 190,
    averageRating: 4.7,
    ratings: [5, 5, 4, 5, 4],
    options: [
      { id: "24-1", text: "Philosophically brilliant", voteCount: 145 },
      { id: "24-2", text: "Very touching satyre", voteCount: 35 },
      { id: "24-3", text: "Unrealistic premise", voteCount: 10 }
    ],
    createdAt: "2026-02-02T11:00:00Z"
  },
  {
    id: "25",
    movieTitle: "Zombieland",
    genre: "Comedy",
    status: "active",
    totalVotes: 155,
    averageRating: 4.4,
    ratings: [4, 4, 5, 4, 5],
    options: [
      { id: "25-1", text: "Awesome rules for survival", voteCount: 110 },
      { id: "25-2", text: "Fun zombie action", voteCount: 35 },
      { id: "25-3", text: "Tired zombie tropes", voteCount: 10 }
    ],
    createdAt: "2026-02-03T18:00:00Z"
  },
  {
    id: "26",
    movieTitle: "Avatar: The Way of Water",
    genre: "Sci-Fi",
    status: "active",
    totalVotes: 270,
    averageRating: 4.2,
    ratings: [4, 4, 5, 4, 3],
    options: [
      { id: "26-1", text: "Visually unmatched CGI", voteCount: 200 },
      { id: "26-2", text: "Immersive ocean world", voteCount: 50 },
      { id: "26-3", text: "Simple plot and characters", voteCount: 20 }
    ],
    createdAt: "2026-02-04T12:00:00Z"
  },
  {
    id: "27",
    movieTitle: "A Quiet Place",
    genre: "Horror",
    status: "active",
    totalVotes: 160,
    averageRating: 4.4,
    ratings: [4, 5, 4, 4, 5],
    options: [
      { id: "27-1", text: "Terrific silent tension", voteCount: 120 },
      { id: "27-2", text: "Great monster design", voteCount: 30 },
      { id: "27-3", text: "Plagued by plot holes", voteCount: 10 }
    ],
    createdAt: "2026-02-05T20:00:00Z"
  },
  {
    id: "28",
    movieTitle: "The Silence of the Lambs",
    genre: "Thriller",
    status: "active",
    totalVotes: 320,
    averageRating: 4.9,
    ratings: [5, 5, 5, 5, 4],
    options: [
      { id: "28-1", text: "Incredible psychological thriller", voteCount: 260 },
      { id: "28-2", text: "Anthony Hopkins is chilling", voteCount: 50 },
      { id: "28-3", text: "A bit too dark for me", voteCount: 10 }
    ],
    createdAt: "2026-02-06T09:00:00Z"
  },
  {
    id: "29",
    movieTitle: "Before Sunrise",
    genre: "Romance",
    status: "active",
    totalVotes: 115,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "29-1", text: "Most romantic walk in Vienna", voteCount: 85 },
      { id: "29-2", text: "Superb organic dialogues", voteCount: 25 },
      { id: "29-3", text: "Just two people talking", voteCount: 5 }
    ],
    createdAt: "2026-02-07T14:00:00Z"
  },
  {
    id: "30",
    movieTitle: "Toy Story",
    genre: "Animation",
    status: "active",
    totalVotes: 400,
    averageRating: 4.8,
    ratings: [5, 5, 4, 5, 5],
    options: [
      { id: "30-1", text: "Pioneering animation classic", voteCount: 310 },
      { id: "30-2", text: "Fantastic buddy story", voteCount: 75 },
      { id: "30-3", text: "A bit dated graphics now", voteCount: 15 }
    ],
    createdAt: "2026-02-08T10:00:00Z"
  },
  {
    id: "31",
    movieTitle: "The Prestige",
    genre: "Thriller",
    status: "active",
    totalVotes: 230,
    averageRating: 4.7,
    ratings: [5, 4, 5, 5, 4],
    options: [
      { id: "31-1", text: "Mind-blowing magic rivalry", voteCount: 180 },
      { id: "31-2", text: "Incredible final twist", voteCount: 40 },
      { id: "31-3", text: "Overly convoluted plot", voteCount: 10 }
    ],
    createdAt: "2026-02-09T16:00:00Z"
  },
  {
    id: "32",
    movieTitle: "Shaun of the Dead",
    genre: "Comedy",
    status: "active",
    totalVotes: 180,
    averageRating: 4.6,
    ratings: [4, 5, 5, 4, 5],
    options: [
      { id: "32-1", text: "Perfect horror-comedy balance", voteCount: 140 },
      { id: "32-2", text: "Incredibly witty script", voteCount: 35 },
      { id: "32-3", text: "Too silly for a zombie movie", voteCount: 5 }
    ],
    createdAt: "2026-02-10T11:00:00Z"
  }
];

// Routes

// GET /api/polls: returns paginated/filtered list of polls
app.get('/api/polls', (req, res) => {
  let { page, limit, search, genre, status } = req.query;
  
  page = parseInt(page) || 1;
  limit = parseInt(limit) || 10;
  
  let filtered = [...polls];
  
  // Sort by createdAt descending so new items show up first (or default sorted order)
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  // Apply Search
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p => p.movieTitle.toLowerCase().includes(q));
  }
  
  // Apply Genre
  if (genre) {
    const g = genre.toLowerCase();
    filtered = filtered.filter(p => p.genre.toLowerCase() === g);
  }
  
  // Apply Status
  if (status) {
    const s = status.toLowerCase();
    filtered = filtered.filter(p => p.status.toLowerCase() === s);
  }
  
  const total = filtered.length;
  const startIndex = (page - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);
  
  // Send back just the array as specified by "Expected Response: Array of Poll JSON objects."
  // Wait, let's also return a custom header or metadata header if the client wants, or simply the array itself.
  // The API Contract verification says "Expected Response: Array of Poll JSON objects."
  // We will return the array directly.
  res.json(paginated);
});

// POST /api/polls/:id/vote: records a vote
app.post('/api/polls/:id/vote', (req, res) => {
  const { id } = req.params;
  const { optionId } = req.body;
  
  // Simulate network latency (500ms - 1000ms)
  const delay = Math.floor(Math.random() * 500) + 500;
  
  setTimeout(() => {
    // 10% random failure
    if (Math.random() < 0.1) {
      return res.status(500).json({ error: "Failed to cast vote. Simulated server error." });
    }
    
    const poll = polls.find(p => p.id === id);
    if (!poll) {
      return res.status(404).json({ error: "Poll not found." });
    }
    
    if (poll.status === 'closed') {
      return res.status(400).json({ error: "Voting is closed for this poll." });
    }
    
    const option = poll.options.find(o => o.id === optionId);
    if (!option) {
      return res.status(400).json({ error: "Invalid option selected." });
    }
    
    // Mutate state in server database
    option.voteCount += 1;
    poll.totalVotes += 1;
    
    res.json(poll);
  }, delay);
});

// POST /api/polls/:id/rate: records a rating
app.post('/api/polls/:id/rate', (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;
  
  const numRating = Number(rating);
  if (!numRating || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: "Rating must be a number between 1 and 5." });
  }
  
  const poll = polls.find(p => p.id === id);
  if (!poll) {
    return res.status(404).json({ error: "Poll not found." });
  }
  
  // Initialize ratings array if needed
  if (!poll.ratings) {
    poll.ratings = [];
  }
  
  poll.ratings.push(numRating);
  
  // Recalculate average rating
  const sum = poll.ratings.reduce((acc, curr) => acc + curr, 0);
  const avg = parseFloat((sum / poll.ratings.length).toFixed(1));
  poll.averageRating = avg;
  
  res.json(poll);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: "healthy", pollsCount: polls.length });
});

app.listen(PORT, () => {
  console.log(`Mock server running on port ${PORT}`);
});
