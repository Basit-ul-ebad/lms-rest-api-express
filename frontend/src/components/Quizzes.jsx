import { useState, useEffect } from 'react';
import './TableStyles.css';

const API_URL = 'http://localhost:5000/api/quizzes';
const CLASSES_URL = 'http://localhost:5000/api/classes';
const STUDENTS_URL = 'http://localhost:5000/api/students';

function Quizzes({ user }) {
  const [quizzes, setQuizzes] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [showGradingModal, setShowGradingModal] = useState(false);

  // Data states
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [formData, setFormData] = useState({ title: '', classId: '', totalMarks: 100, date: '' });
  const [gradingForm, setGradingForm] = useState({ studentId: '', score: '' });
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      
      const [quizzesRes, classesRes, studentsRes] = await Promise.all([
        fetch(API_URL, { headers }),
        fetch(CLASSES_URL, { headers }),
        fetch(STUDENTS_URL, { headers })
      ]);

      const quizzesData = await quizzesRes.json();
      const classesData = await classesRes.json();
      const studentsData = await studentsRes.json();

      if (Array.isArray(quizzesData)) {
        setQuizzes(quizzesData);
      }
      if (Array.isArray(classesData)) {
        setClasses(classesData);
      }
      if (Array.isArray(studentsData)) {
        setStudents(studentsData);
      }

      // If user is student, link student profile
      if (user.role === 'student' && Array.isArray(studentsData)) {
        const profile = studentsData.find(s => s.user?._id === user._id || s.user === user._id);
        setStudentProfile(profile);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.token]);

  // Form open methods for Teacher
  const handleOpenAdd = () => {
    setEditingQuiz(null);
    setFormData({ title: '', classId: '', totalMarks: 100, date: '' });
    setError('');
    setShowFormModal(true);
  };

  const handleOpenEdit = (quiz) => {
    setEditingQuiz(quiz);
    setFormData({
      title: quiz.title,
      classId: quiz.classId?._id || quiz.classId || '',
      totalMarks: quiz.totalMarks || 100,
      date: quiz.date ? quiz.date.substring(0, 10) : ''
    });
    setError('');
    setShowFormModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (response.ok) {
        setQuizzes(quizzes.filter(q => q._id !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete quiz");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Quiz creation/edit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = editingQuiz ? `${API_URL}/${editingQuiz._id}` : API_URL;
    const method = editingQuiz ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setShowFormModal(false);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Open Grading Modal
  const handleOpenGrading = (quiz) => {
    setSelectedQuiz(quiz);
    setGradingForm({ studentId: '', score: '' });
    setError('');
    setShowGradingModal(true);
  };

  // Submit Grade/Score for a student
  const handleGradingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/${selectedQuiz._id}/marks`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify(gradingForm)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to grade student");
      }

      // Update quiz marks inside list
      setQuizzes(quizzes.map(q => q._id === selectedQuiz._id ? data.quiz : q));
      setSelectedQuiz(data.quiz);
      setGradingForm({ studentId: '', score: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading quizzes...</div>;

  // Filter quizzes for students: show only their class's quizzes
  const displayedQuizzes = user.role === 'student' && studentProfile
    ? quizzes.filter(q => q.classId?._id === studentProfile.classId?._id)
    : quizzes;

  // Filter students to grade: show only those in the class for which the quiz is assigned
  const classStudents = selectedQuiz
    ? students.filter(s => s.classId?._id === selectedQuiz.classId?._id)
    : [];

  return (
    <>
      <div className="list-container glass glass-card">
        <div className="list-header">
          <h3>{user.role === 'student' ? 'My Quizzes & Grades' : 'Quiz Directory'}</h3>
          {user.role === 'teacher' && (
            <button className="btn btn-primary" onClick={handleOpenAdd}>+ Create Quiz</button>
          )}
        </div>

        {displayedQuizzes.length === 0 ? (
          <p className="empty-state">No quizzes found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Class</th>
                  <th>Quiz Date</th>
                  <th>Total Marks</th>
                  {user.role === 'student' ? <th>My Grade</th> : <th>Grading Portal</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedQuizzes.map((quiz) => {
                  // Find student's own score
                  let myScore = 'N/A';
                  if (user.role === 'student' && studentProfile && Array.isArray(quiz.results)) {
                    const result = quiz.results.find(
                      res => res.studentId === studentProfile._id || res.studentId?._id === studentProfile._id
                    );
                    if (result) {
                      myScore = `${result.score} / ${quiz.totalMarks}`;
                    }
                  }

                  return (
                    <tr key={quiz._id}>
                      <td><strong>{quiz.title}</strong></td>
                      <td><span className="badge badge-primary">{quiz.classId?.name || 'Class'}</span></td>
                      <td>{new Date(quiz.date).toLocaleDateString()}</td>
                      <td>{quiz.totalMarks}</td>
                      
                      {user.role === 'student' ? (
                        <td>
                          {myScore !== 'N/A' ? (
                            <span className="badge badge-success">{myScore}</span>
                          ) : (
                            <span className="badge badge-danger">Not Graded</span>
                          )}
                        </td>
                      ) : (
                        <td>
                          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenGrading(quiz)}>
                            🎯 Grade Marks ({quiz.results?.length || 0} Graded)
                          </button>
                        </td>
                      )}

                      <td>
                        {user.role === 'teacher' && (
                          <>
                            <button className="btn btn-secondary" style={{ marginRight: '8px', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(quiz)}>✏️ Edit</button>
                            <button className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDelete(quiz._id)}>🗑️ Delete</button>
                          </>
                        )}
                        {user.role === 'student' && (
                          <span>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal for Quiz Creation/Edit */}
      {showFormModal && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in">
            <div className="modal-header">
              <h3>{editingQuiz ? "Edit Quiz Settings" : "Create New Quiz"}</h3>
              <button className="modal-close" onClick={() => setShowFormModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label>Quiz Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title} 
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Class ID</label>
                <select 
                  className="form-control" 
                  value={formData.classId} 
                  onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                  required
                >
                  <option value="">Choose a Class...</option>
                  {classes.map(c => (
                    <option key={c._id} value={c._id}>{c.name} (Section {c.section})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Total Marks</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={formData.totalMarks} 
                  onChange={(e) => setFormData({ ...formData, totalMarks: Number(e.target.value) })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Quiz Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={formData.date} 
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })} 
                  required 
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingQuiz ? "Save Changes" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grading / Marking Modal for Teachers */}
      {showGradingModal && selectedQuiz && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Grade Marks: "{selectedQuiz.title}"</h3>
              <button className="modal-close" onClick={() => setShowGradingModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            {/* Form to submit marks */}
            <form onSubmit={handleGradingSubmit} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '20px' }}>
              <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
                <label>Select Student</label>
                <select 
                  className="form-control" 
                  value={gradingForm.studentId}
                  onChange={(e) => setGradingForm({ ...gradingForm, studentId: e.target.value })}
                  required
                >
                  <option value="">Choose Student...</option>
                  {classStudents.map(s => (
                    <option key={s._id} value={s._id}>{s.user?.name || s.name} ({s.rollNumber})</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Score (Max: {selectedQuiz.totalMarks})</label>
                <input 
                  type="number" 
                  className="form-control"
                  min="0"
                  max={selectedQuiz.totalMarks}
                  value={gradingForm.score}
                  onChange={(e) => setGradingForm({ ...gradingForm, score: Number(e.target.value) })}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary">Save Mark</button>
            </form>

            {/* List of current scores */}
            <h4>Current Student Scores</h4>
            <div style={{ maxHeight: '250px', overflowY: 'auto', marginTop: '12px' }}>
              {selectedQuiz.results?.length === 0 ? (
                <p className="empty-state" style={{ padding: '10px 0' }}>No marks entered yet.</p>
              ) : (
                <table className="data-table" style={{ fontSize: '0.9rem' }}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll Number</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedQuiz.results.map((res, idx) => (
                      <tr key={idx}>
                        <td><strong>{res.studentId?.user?.name || res.studentId?.name || 'Student'}</strong></td>
                        <td>{res.studentId?.rollNumber || 'N/A'}</td>
                        <td><span className="badge badge-success">{res.score} / {selectedQuiz.totalMarks}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowGradingModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Quizzes;
