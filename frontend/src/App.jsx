import { useState } from "react";

export default function WorkoutForm() {
  const [exercises, setExercises] = useState([]);

  // Add new exercise
  const addExercise = () => {
    setExercises([
      ...exercises,
      { name: "", sets: [] }
    ]);
  };

  // Update exercise name
  const updateExerciseName = (index, value) => {
    const updated = [...exercises];
    updated[index].name = value;
    setExercises(updated);
  };

  // Add set to exercise
  const addSet = (exerciseIndex) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets.push({ reps: "" });
    setExercises(updated);
  };

  // Update reps
  const updateReps = (exerciseIndex, setIndex, value) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets[setIndex].reps = value;
    setExercises(updated);
  };

  // Submit session
  const submitSession = async () => {
    await fetch("http://127.0.0.1:8000/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        exercises: exercises.map(ex => ({
          name: ex.name,
          sets: ex.sets.map(s => ({
            reps: parseInt(s.reps)
          }))
        }))
      }),
    });

    // reset form after submit
    setExercises([]);
  };

  return (
    <div>
      <h2>Workout Session</h2>

      <button onClick={addExercise}>
        Add Exercise
      </button>

      {exercises.map((ex, i) => (
        <div key={i} style={{ marginTop: 20 }}>
          
          {/* Exercise selector */}
          <select
            value={ex.name}
            onChange={(e) =>
              updateExerciseName(i, e.target.value)
            }
          >
            <option value="">Select exercise</option>
            <option value="pushups">Pushups</option>
            <option value="pullups">Pullups</option>
            <option value="chinups">Chinups</option>
          </select>

          <button onClick={() => addSet(i)}>
            Add Set
          </button>

          {/* Sets */}
          {ex.sets.map((set, j) => (
            <div key={j}>
              <input
                type="number"
                placeholder="Reps"
                value={set.reps}
                onChange={(e) =>
                  updateReps(i, j, e.target.value)
                }
              />
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={submitSession}
        disabled={exercises.length === 0}
        style={{ marginTop: 20 }}
      >
        Submit Session
      </button>
    </div>
  );
}