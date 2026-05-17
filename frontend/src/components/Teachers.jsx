import { useState, useEffect } from 'react';
import './TableStyles.css';

const API_URL = 'http://localhost:5000/api/users/teachers';

function Teachers({ user }) {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const fetchTeachers = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setTeachers(data);
      }
    } catch (err) {
      console.error("Error fetching teachers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [user.token]);

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setFormData({ name: '', email: '', password: '' });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({ name: teacher.name, email: teacher.email, password: '' });
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (response.ok) {
        setTeachers(teachers.filter(t => t._id !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete teacher");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = editingTeacher ? `${API_URL}/${editingTeacher._id}` : API_URL;
    const method = editingTeacher ? 'PUT' : 'POST';
    
    // For editing, don't submit password if empty
    const body = { ...formData };
    if (editingTeacher && !body.password) {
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
      fetchTeachers();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading teachers...</div>;

  return (
    <>
      <div className="list-container glass glass-card">
        <div className="list-header">
          <h3>Teacher Directory</h3>
          {user.role === 'admin' && (
            <button className="btn btn-primary" onClick={handleOpenAdd}>+ Add Teacher</button>
          )}
        </div>

        {teachers.length === 0 ? (
          <p className="empty-state">No teachers found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  {user.role === 'admin' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div className="student-name-cell">
                        <div className="avatar-small">{t.name.charAt(0).toUpperCase()}</div>
                        <strong>{t.name}</strong>
                      </div>
                    </td>
                    <td>{t.email}</td>
                    <td><span className="badge badge-primary">{t.role}</span></td>
                    {user.role === 'admin' && (
                      <td>
                        <button className="btn btn-secondary" style={{ marginRight: '8px', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(t)}>✏️ Edit</button>
                        <button className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDelete(t._id)}>🗑️ Delete</button>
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
              <h3>{editingTeacher ? "Edit Teacher Info" : "Register New Teacher"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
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
                <label>{editingTeacher ? "New Password (Optional)" : "Password"}</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={formData.password} 
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                  required={!editingTeacher} 
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingTeacher ? "Save Changes" : "Create Teacher"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Teachers;
