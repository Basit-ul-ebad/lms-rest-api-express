import { useState, useEffect } from 'react';
import './TableStyles.css';

const API_URL = 'http://localhost:5000/api/homework';
const CLASSES_URL = 'http://localhost:5000/api/classes';
const STUDENTS_URL = 'http://localhost:5000/api/students';

function Homeworks({ user }) {
  const [homeworks, setHomeworks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [showSubmitFormModal, setShowSubmitFormModal] = useState(false);

  // Data states
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [editingHomework, setEditingHomework] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', classId: '', dueDate: '' });
  const [submissionText, setSubmissionText] = useState('');
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      
      const [homeworkRes, classesRes, studentsRes] = await Promise.all([
        fetch(API_URL, { headers }),
        fetch(CLASSES_URL, { headers }),
        fetch(STUDENTS_URL, { headers })
      ]);

      const homeworkData = await homeworkRes.json();
      const classesData = await classesRes.json();
      const studentsData = await studentsRes.json();

      if (Array.isArray(homeworkData)) {
        setHomeworks(homeworkData);
      }
      if (Array.isArray(classesData)) {
        setClasses(classesData);
      }

      // If user is a student, find their Student profile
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
    setEditingHomework(null);
    setFormData({ title: '', description: '', classId: '', dueDate: '' });
    setError('');
    setShowFormModal(true);
  };

  const handleOpenEdit = (hw) => {
    setEditingHomework(hw);
    setFormData({
      title: hw.title,
      description: hw.description,
      classId: hw.classId?._id || hw.classId || '',
      dueDate: hw.dueDate ? hw.dueDate.substring(0, 10) : ''
    });
    setError('');
    setShowFormModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this homework?")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (response.ok) {
        setHomeworks(homeworks.filter(h => h._id !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete homework");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Homework creation/edit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = editingHomework ? `${API_URL}/${editingHomework._id}` : API_URL;
    const method = editingHomework ? 'PUT' : 'POST';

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

  // Student Submits Homework answers
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/${selectedHomework._id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ content: submissionText })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit assignment");
      }

      setShowSubmitFormModal(false);
      setSubmissionText('');
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOpenSubmissions = (hw) => {
    setSelectedHomework(hw);
    setShowSubmissionsModal(true);
  };

  const handleOpenSubmitForm = (hw) => {
    setSelectedHomework(hw);
    setSubmissionText('');
    setError('');
    setShowSubmitFormModal(true);
  };

  if (loading) return <div className="loading">Loading Homework assignments...</div>;

  // Filter homeworks for students: show only their class's homework
  const displayedHomeworks = user.role === 'student' && studentProfile
    ? homeworks.filter(hw => hw.classId?._id === studentProfile.classId?._id)
    : homeworks;

  return (
    <>
      <div className="list-container glass glass-card">
        <div className="list-header">
          <h3>{user.role === 'student' ? 'My Assignments' : 'Homework Directory'}</h3>
          {user.role === 'teacher' && (
            <button className="btn btn-primary" onClick={handleOpenAdd}>+ New Assignment</button>
          )}
        </div>

        {displayedHomeworks.length === 0 ? (
          <p className="empty-state">No homework assignments found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Class</th>
                  <th>Due Date</th>
                  {user.role === 'student' ? <th>Status</th> : <th>Submissions</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedHomeworks.map((hw) => {
                  // Check if student submitted this homework
                  const hasSubmitted = user.role === 'student' && studentProfile && hw.submissions?.some(
                    sub => sub.studentId === studentProfile._id || sub.studentId?._id === studentProfile._id
                  );

                  return (
                    <tr key={hw._id}>
                      <td><strong>{hw.title}</strong></td>
                      <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hw.description}</td>
                      <td><span className="badge badge-primary">{hw.classId?.name || 'Class'}</span></td>
                      <td>{new Date(hw.dueDate).toLocaleDateString()}</td>
                      
                      {user.role === 'student' ? (
                        <td>
                          {hasSubmitted ? (
                            <span className="badge badge-success">✓ Submitted</span>
                          ) : (
                            <span className="badge badge-danger">Pending</span>
                          )}
                        </td>
                      ) : (
                        <td>
                          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenSubmissions(hw)}>
                            📥 {hw.submissions?.length || 0} Submissions
                          </button>
                        </td>
                      )}

                      <td>
                        {user.role === 'teacher' && (
                          <>
                            <button className="btn btn-secondary" style={{ marginRight: '8px', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(hw)}>✏️ Edit</button>
                            <button className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDelete(hw._id)}>🗑️ Delete</button>
                          </>
                        )}
                        {user.role === 'student' && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '0.85rem' }} 
                            disabled={hasSubmitted}
                            onClick={() => handleOpenSubmitForm(hw)}
                          >
                            {hasSubmitted ? 'Submitted' : 'Submit Answers'}
                          </button>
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

      {/* Form Modal for Teachers */}
      {showFormModal && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in">
            <div className="modal-header">
              <h3>{editingHomework ? "Edit Assignment" : "Assign New Homework"}</h3>
              <button className="modal-close" onClick={() => setShowFormModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label>Homework Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title} 
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Description & Instructions</label>
                <textarea 
                  className="form-control" 
                  rows="4"
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Target Class</label>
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
                <label>Due Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={formData.dueDate} 
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} 
                  required 
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingHomework ? "Save Changes" : "Assign"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Modal for Teachers */}
      {showSubmissionsModal && selectedHomework && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Submissions for "{selectedHomework.title}"</h3>
              <button className="modal-close" onClick={() => setShowSubmissionsModal(false)}>&times;</button>
            </div>
            
            {selectedHomework.submissions?.length === 0 ? (
              <p className="empty-state">No submissions yet.</p>
            ) : (
              <div className="submission-list" style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {selectedHomework.submissions.map((sub, idx) => (
                  <div key={idx} className="submission-item glass" style={{ padding: '16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong>Roll Number: {sub.studentId?.rollNumber || 'S'}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{new Date(sub.submittedAt).toLocaleString()}</span>
                    </div>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{sub.content}</p>
                  </div>
                ))}
              </div>
            )}
            
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowSubmissionsModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Homework Form Modal for Students */}
      {showSubmitFormModal && selectedHomework && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in">
            <div className="modal-header">
              <h3>Submit Answers for: "{selectedHomework.title}"</h3>
              <button className="modal-close" onClick={() => setShowSubmitFormModal(false)}>&times;</button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <strong>Instructions:</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>{selectedHomework.description}</p>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleStudentSubmit}>
              <div className="form-group">
                <label>Your Submission / Answers</label>
                <textarea 
                  className="form-control" 
                  rows="6"
                  placeholder="Type your answers or project work text here..."
                  value={submissionText} 
                  onChange={(e) => setSubmissionText(e.target.value)} 
                  required 
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowSubmitFormModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Answers</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Homeworks;
