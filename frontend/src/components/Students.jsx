import { useState, useEffect } from 'react';
import './TableStyles.css';

const API_URL = 'http://localhost:5000/api/students';
const CLASSES_URL = 'http://localhost:5000/api/classes';

function Students({ user }) {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    classId: '',
    rollNumber: '',
    parentContact: ''
  });
  const [error, setError] = useState('');

  const fetchStudents = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setStudents(data);
      }
    } catch (error) {
      console.error("Failed to fetch students", error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch(CLASSES_URL, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setClasses(data);
      }
    } catch (error) {
      console.error("Failed to fetch classes", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      await Promise.all([fetchStudents(), fetchClasses()]);
      setLoading(false);
    };
    initData();
  }, [user.token]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      classId: '',
      rollNumber: '',
      parentContact: ''
    });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.user?.name || student.name || '',
      email: student.user?.email || student.email || '',
      password: '', // blank by default on edit
      classId: student.classId?._id || student.classId || '',
      rollNumber: student.rollNumber || '',
      parentContact: student.parentContact || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student and their login credentials?")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (response.ok) {
        setStudents(students.filter(s => s._id !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete student");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = editingStudent ? `${API_URL}/${editingStudent._id}` : API_URL;
    const method = editingStudent ? 'PUT' : 'POST';

    // For editing, don't submit password if empty
    const body = { ...formData };
    if (editingStudent && !body.password) {
      delete body.password;
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify(body)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setShowModal(false);
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const isAuthorized = user.role === 'admin' || user.role === 'teacher';

  if (loading) return <div className="loading">Loading students...</div>;

  return (
    <>
      <div className="list-container glass glass-card">
        <div className="list-header">
          <h3>Student Directory</h3>
          {isAuthorized && (
            <button className="btn btn-primary" onClick={handleOpenAdd}>+ Add Student</button>
          )}
        </div>

        {students.length === 0 ? (
          <p className="empty-state">No students found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Roll No</th>
                  <th>Class</th>
                  <th>Parent Contact</th>
                  {isAuthorized && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id || student.id}>
                    <td>
                      <div className="student-name-cell">
                        <div className="avatar-small">
                          {(student.user?.name || student.name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <strong>{student.user?.name || student.name}</strong>
                      </div>
                    </td>
                    <td>{student.user?.email || student.email || 'N/A'}</td>
                    <td>{student.rollNumber || 'N/A'}</td>
                    <td>
                      {student.classId?.name ? (
                        <span className="badge badge-primary">{student.classId.name}</span>
                      ) : (
                        <span className="badge badge-danger">Unassigned</span>
                      )}
                    </td>
                    <td>{student.parentContact || 'N/A'}</td>
                    {isAuthorized && (
                      <td>
                        <button className="btn btn-secondary" style={{ marginRight: '8px', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(student)}>✏️ Edit</button>
                        <button className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDelete(student._id)}>🗑️ Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal dialog */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass glass-card animate-fade-in">
            <div className="modal-header">
              <h3>{editingStudent ? "Edit Student Details" : "Register New Student"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  value={formData.email} 
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>{editingStudent ? "New Password (Optional)" : "Password"}</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={formData.password} 
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                  required={!editingStudent} 
                />
              </div>

              <div className="form-group">
                <label>Roll Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.rollNumber} 
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Assign to Class</label>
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
                <label>Parent Contact Info</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.parentContact} 
                  onChange={(e) => setFormData({ ...formData, parentContact: e.target.value })} 
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingStudent ? "Save Changes" : "Register Student"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Students;
