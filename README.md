# CinePoll - Interactive Movie Polling Platform

An interactive, real-time movie polling application with infinite scrolling, dynamic filtering, rating, and instant optimistic updates.

## Architecture

The project consists of two containerized services:
1. **Frontend**: React + TypeScript + Vite + Zustand. Exposed on port `3000`.
2. **Mock Server**: Express API server managing a set of 32 movies in memory. Exposed on port `8080`.

### Key Features
- **Optimistic Voting with Rollback**: Cast a vote and the local UI updates instantly. The API request has a 500ms - 1000ms delay and a 10% simulated failure rate. If a vote fails, the store catches the error, rolls back the vote count, reverts the user's vote tracking, and fires an error toast.
- **Infinite Scroll via IntersectionObserver**: Automatically pages through movies using a sentinel element at the bottom of the list, loading 10 movies at a time.
- **Debounced Search (300ms)**: Keeps API load low by waiting 300ms after typing finishes before dispatching a filter change.
- **Composable Filtering**: Combine text searching with Genre and Status (Active/Closed) dropdowns. Filter changes clear the cache and reset paging instantly.
- **Background Short-Polling**: Syncs vote counts and rating averages every 8 seconds, utilizing the Page Visibility API to suspend polling when the tab is hidden. In-flight optimistic mutations are protected so they are not overridden by stale server polls.
- **Custom StarRating (a11y)**: A custom keyboard navigable 5-star rating slider component implementing `role="slider"`, `aria-valuenow`, `aria-valuemin`, and `aria-valuemax`.
- **DetailsModal (a11y)**: Focus is shifted inside the modal on load, trapped within it during viewing, and restored to the origin "View Details" button upon dismissal. Includes customized animated CSS progress bars displaying percentages.

## Running the Application

### Option A: Using Docker Compose (Recommended)

1. Make sure you have Docker and Docker Compose installed.
2. In the project root folder, run:
   ```bash
   docker-compose up --build
   ```
3. Open your browser and navigate to:
   - Frontend: `http://localhost:3000`
   - Mock API: `http://localhost:8080`

### Option B: Local Development (Without Docker)

If you wish to run the services locally on your machine:

1. **Start Mock Server**:
   ```bash
   cd mock-server
   npm install
   npm start
   ```
2. **Start Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` in your web browser.

## Custom Simulated Errors
The voting API `POST /api/polls/:id/vote` randomly fails `10%` of the time. You can cast multiple votes across active polls to test the immediate UI rollback and error toast notifications.
Rating a movie via the custom star-slider makes a `POST /api/polls/:id/rate` request, which updates the overall average rating instantly.
