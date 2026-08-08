from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import json
import os

app = FastAPI()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(ROOT, 'config.json')

class PuzzleAnswer(BaseModel):
    stage: int
    answer: str


def load_config():
    with open(CONFIG_PATH, 'r', encoding='utf-8') as file:
        return json.load(file)


@app.post('/validate')
async def validate_answer(payload: PuzzleAnswer):
    config = load_config()
    puzzle = next((item for item in config['puzzles'] if item['stage'] == payload.stage), None)
    if puzzle is None:
        raise HTTPException(status_code=404, detail='Puzzle not found')

    user_answer = payload.answer.strip().lower()
    expected = str(puzzle.get('answer', '')).strip().lower()
    valid = user_answer == expected

    return {'valid': valid}


@app.post('/analyze-photo')
async def analyze_photo(photo_id: str):
    return {
        'status': 'processed',
        'message': 'Photo analysis completed successfully.',
        'photoId': photo_id
    }
