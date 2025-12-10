# Us2026 - Shared Goal Tracker

A compassionate, shared goal-setting application for couples to track 2026 aspirations together. Features weekly 1:1 check-ins, habit tracking, and AI-powered supportive coaching.

## Features

- **Shared & Individual Goals:** Clearly distinguish between "Our Goals", "My Goals", and "Partner's Goals".
- **Weekly Check-in Mode:** Designed for a Sunday 1:1 sit-down. Reflect on the week, rate your mood, and get AI feedback.
- **Habit Tracker:** Track daily micro-habits with "Floor" (minimum) and "Target" (ideal) thresholds.
- **AI Coach ("Compass"):** Uses Google Gemini to provide non-judgmental, supportive feedback based on your progress notes.
- **Data Persistence:** Data is saved locally in your browser.

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/us2026.git
cd us2026
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup API Key (Required)
This app uses Google Gemini for the AI coaching features.

1. Go to [Google AI Studio](https://aistudio.google.com/) and click "Get API Key".
2. Create a file in the root folder named `.env`.
3. Add the following line to the file:
   ```
   API_KEY=your_api_key_starting_with_AIza
   ```

### 4. Run the App
```bash
npm start
```

## Privacy Note
This application runs entirely in your browser. Your goals and reflections are stored in your browser's LocalStorage. The only data sent externally is the specific text of a goal/check-in sent to the Google Gemini API when you explicitly click "Ask Compass for Feedback".
