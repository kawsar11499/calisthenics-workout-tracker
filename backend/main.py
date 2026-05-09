from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session as DBSession
from datetime import date
from typing import List

from database import engine, SessionLocal
from models import Base, Session as WorkoutSession, Exercise, Set

from pydantic import BaseModel


# --------------------
# SCHEMAS
# --------------------
class SetCreate(BaseModel):
    reps: int

class ExerciseCreate(BaseModel):
    name: str
    sets: List[SetCreate]

class SessionCreate(BaseModel):
    exercises: List[ExerciseCreate]


# --------------------
# APP
# --------------------
app = FastAPI()

Base.metadata.create_all(bind=engine)


# --------------------
# DB DEPENDENCY
# --------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --------------------
# CORS
# --------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------
# POST SESSION (CREATE WORKOUT)
# --------------------
@app.post("/sessions/start")
def start_session(db: DBSession = Depends(get_db)):

    new_session = WorkoutSession(
        date=date.today().isoformat(),
        is_completed=False
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return {
        "session_id": new_session.id
    }

@app.post("/sessions/{session_id}/exercises")
def add_exercise(
    session_id: int,
    exercise: ExerciseCreate,
    db: DBSession = Depends(get_db)
):

    new_exercise = Exercise(
        name=exercise.name,
        session_id=session_id
    )

    db.add(new_exercise)
    db.commit()
    db.refresh(new_exercise)

    for s in exercise.sets:
        new_set = Set(
            reps=s.reps,
            exercise_id=new_exercise.id
        )
        db.add(new_set)

    db.commit()

    return {
        "message": "Exercise added",
        "exercise_id": new_exercise.id
    }

@app.post("/sessions/{session_id}/finish")
def finish_session(session_id: int, db: DBSession = Depends(get_db)):

    session = db.query(WorkoutSession).get(session_id)
    session.is_completed = True

    db.commit()

    return {
        "message": "Session completed"
    }


# --------------------
# GET SESSIONS
# --------------------
@app.get("/sessions")
def get_sessions(db: DBSession = Depends(get_db)):

    sessions = db.query(WorkoutSession).all()

    result = []

    for s in sessions:

        session_data = {
            "id": s.id,
            "date": s.date,
            "exercises": []
        }

        for ex in s.exercises:

            exercise_data = {
                "name": ex.name,
                "sets": []
            }

            for st in ex.sets:
                exercise_data["sets"].append({
                    "reps": st.reps
                })

            session_data["exercises"].append(exercise_data)

        result.append(session_data)

    return result