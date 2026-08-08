# HEART.EXE — THE SYSTEM THAT WAS NEVER SUPPOSED TO EXIST

A cinematic romantic web experience built with Node.js + Express, Python + FastAPI, HTML5, CSS3, and vanilla JavaScript.

## What it includes

- Primary Node.js/Express server for frontend and config delivery.
- Python/FastAPI backend for puzzle validation and optional photo summary.
- Responsive futuristic interface with holographic glass panels, particles, heartbeat animation, and cinematic transitions.
- A central configuration file for easy edits of names, puzzle text, music tracks, photo path, and love-letter content.
- Interactive story with two emotional twists, hidden clues, and a respectful final date question.

## Setup

1. Open the workspace in VS Code.
2. Install Node dependencies:

   ```powershell
   npm install
   ```

3. Create and activate a Python virtual environment:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

4. Install Python dependencies:

   ```powershell
   pip install -r api\requirements.txt
   ```

## Run the app

1. Start the Python backend:

   ```powershell
   npm run start:python
   ```

2. Start the Node server:

   ```powershell
   npm run start
   ```

3. Visit `http://localhost:3000`

## Customize

Edit `config.json` to personalize:

- `herName`
- `yourName`
- `photoPath`
- `audioTracks`
- boot and mission text
- puzzle content
- love letter

## Notes

- Replace `public/assets/her-photo.svg` with a respectful image of your choice, matching the configured path.
- The Python backend reads `config.json` for puzzle answers and validation.
- Smooth crossfades and interactive music are handled in the frontend Web Audio engine.
