import { useState } from "react";

export default function WorkoutSession() {
  const [sessionId, setSessionId] = useState(null);
  const [log, setLog] = useState([]);
  const [exercise, setExercise] = useState({
    name: "",
    sets: [{ reps: "" }]
  });

  // -------------------------
  // START SESSION
  // -------------------------
  const startSession = async () => {
    const res = await fetch("http://127.0.0.1:8000/sessions/start", {
      method: "POST"
    });

    const data = await res.json();
    setSessionId(data.session_id);
  };

  // -------------------------
  // UPDATE EXERCISE NAME
  // -------------------------
  const updateName = (value) => {
    setExercise({
      ...exercise,
      name: value
    });
  };

  // -------------------------
  // ADD SET
  // -------------------------
  const addSet = () => {
    setExercise({
      ...exercise,
      sets: [...exercise.sets, { reps: "" }]
    });
  };

  // -------------------------
  // UPDATE REPS
  // -------------------------
  const updateReps = (index, value) => {
    const updatedSets = [...exercise.sets];
    updatedSets[index].reps = value;

    setExercise({
      ...exercise,
      sets: updatedSets
    });
  };

  // -------------------------
  // SUBMIT ONE EXERCISE
  // -------------------------
const submitExercise = async () => {
  if (!sessionId) return;

  const res = await fetch(
    `http://127.0.0.1:8000/sessions/${sessionId}/exercises`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: exercise.name,
        sets: exercise.sets.map((s) => ({
          reps: parseInt(s.reps)
        }))
      })
    }
  );

  const data = await res.json();

  // 🔥 ADD TO LOCAL LOG
  setLog((prev) => [
    ...prev,
    {
      name: exercise.name,
      sets: exercise.sets
    }
  ]);

  // reset form
  setExercise({
    name: "",
    sets: [{ reps: "" }]
  });
};

  // -------------------------
  // FINISH SESSION
  // -------------------------
  const finishSession = async () => {
    if (!sessionId) return;

    await fetch(
      `http://127.0.0.1:8000/sessions/${sessionId}/finish`,
      {
        method: "POST"
      }
    );

    setSessionId(null);
    setExercise({
      name: "",
      sets: [{ reps: "" }]
    });
  };

  // -------------------------
  // UI
  // -------------------------
return (
  <div style={{ padding: 20 }}>
    <h2>Workout Session</h2>

    {/* START SESSION */}
    {!sessionId && (
      <button onClick={startSession}>
        Start Workout
      </button>
    )}

    {/* EXERCISE FORM */}
    {sessionId && (
      <div style={{ marginTop: 20 }}>
        <h3>Add Exercise</h3>

        <select
          value={exercise.name}
          onChange={(e) => updateName(e.target.value)}
        >
          <option value="">Select exercise</option>
          <option value="pushups">Pushups</option>
          <option value="pullups">Pullups</option>
          <option value="chinups">Chinups</option>
        </select>

        <div style={{ marginTop: 10 }}>
          {exercise.sets.map((set, i) => (
            <div key={i}>
              <input
                type="number"
                placeholder="Reps"
                value={set.reps}
                onChange={(e) =>
                  updateReps(i, e.target.value)
                }
              />
            </div>
          ))}
        </div>

        <button onClick={addSet} style={{ marginTop: 10 }}>
          Add Set
        </button>

        <button onClick={submitExercise} style={{ marginLeft: 10 }}>
          Save Exercise
        </button>

        <button
          onClick={finishSession}
          style={{ marginLeft: 10 }}
        >
          Finish Workout
        </button>
      </div>
    )}

    {/* SESSION LOG MUST BE INSIDE RETURN */}
    <div style={{ marginTop: 30 }}>
      <h3>Session Log</h3>

      {log.map((ex, i) => (
        <div key={i} style={{ marginBottom: 15 }}>
          <strong>{ex.name}</strong>

          <ul>
            {ex.sets.map((s, j) => (
              <li key={j}>{s.reps} reps</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);
}