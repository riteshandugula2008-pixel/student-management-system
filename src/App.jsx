import React, { useState } from "react";
import './App.css';

function App() {
  const [roll, setRoll] = useState("");
  const [name, setName] = useState("");
  const [marks, setMarks] = useState("");
  const [students, setStudents] = useState([]);

  const addStudent = () => {
    if (roll === "" || name === "" || marks === "") {
      alert("Please fill all fields");
      return;
    }

    setStudents([
      ...students,
      { roll: roll, name: name, marks: marks }
    ]);

    setRoll("");
    setName("");
    setMarks("");
  };

  const deleteStudent = (index) => {
    const newList = students.filter((student, i) => i !== index);
    setStudents(newList);
  };

  return (
    <div className="container">
      <h2>Student Management System</h2>

      <input
        type="text"
        placeholder="Roll Number"
        value={roll}
        onChange={(e) => setRoll(e.target.value)}
      />
      <br /><br />

      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <br /><br />

      <input
        type="number"
        placeholder="Marks"
        value={marks}
        onChange={(e) => setMarks(e.target.value)}
      />
      <br /><br />

      <button onClick={addStudent}>Add Student</button>

      <br /><br />

      {students.length > 0 ? (
        <table border="1" align="center" cellPadding="10">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Marks</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student, index) => (
              <tr key={index}>
                <td>{student.roll}</td>
                <td>{student.name}</td>
                <td>{student.marks}</td>
                <td>
                  <button className="delete-btn" onClick={() => deleteStudent(index)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No Students Added</p>
      )}
    </div>
  );
}

export default App;