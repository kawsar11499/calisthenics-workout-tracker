from sqlalchemy import Column, Integer, String, Date
from database import Base
from sqlalchemy.orm import relationship
from sqlalchemy import ForeignKey
from sqlalchemy import Boolean

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String)

    exercises = relationship("Exercise", back_populates="session")
    is_completed = Column(Boolean, default=False)

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)

    session_id = Column(Integer, ForeignKey("sessions.id"))
    session = relationship("Session", back_populates="exercises")

    sets = relationship("Set", back_populates="exercise")

class Set(Base):
    __tablename__ = "sets"

    id = Column(Integer, primary_key=True, index=True)
    reps = Column(Integer)

    exercise_id = Column(Integer, ForeignKey("exercises.id"))
    exercise = relationship("Exercise", back_populates="sets")