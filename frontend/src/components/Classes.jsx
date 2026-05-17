import { useState, useEffect } from 'react';
import './TableStyles.css';

const API_URL = 'http://localhost:5000/api/classes';
const TEACHERS_URL = 'http://localhost:5000/api/users/teachers';

function Classes({ user }) {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState({ name: '', section: '', teacher: '' });
  const [error, setError] = useState('');

  const fetchClasses = async () => {
    try {
      const response = await fetch(API_URL, {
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

  const fetchTeachers = async () => {
    if (user.role !== 'admin') return;
    try {
      const response = await fetch(TEACHERS_URL, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setTeachers(data);
      }
    } catch (error) {
      console.error("Failed to fetch teachers", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      await Promise.all([fetchClasses(), fetchTeachers()]);
      setLoading(false);
    };
    initData();
  }, [user.token]);

  const handleOpenAdd = () => {
    setEditingClass(null);
    setFormData({ name: '', section: '', teacher: '' });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (cls) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      section: cls.section || '',
      teacher: cls.teacher?._id || cls.teacher || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this class?")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (response.ok) {
        setClasses(classes.filter(c => c._id !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete class");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = editingClass ? `${API_URL}/${editingClass._id}` : API_URL;
    const method = editingClass ? 'PUT' : 'POST';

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

      setShowModal(false);
      fetchClasses();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading classes...</div>;

  return (
    <>
      <div className="list-container glass glass-card">
        <div className="list-header">
          <h3>Class Directory</h3>
          {user.role === 'admin' && (
            <button className="btn btn-primary" onClick={handleOpenAdd}>+ Add Class</button>
          )}
        </div>

        {classes.length === 0 ? (
          <p className="empty-state">No classes found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class Name</th>
                  <th>Section</th>
                  <th>Teacher</th>
                  {user.role === 'admin' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {classes.map((cls) => (
                  <tr key={cls._id || cls.id}>
                    <td><strong>{cls.name}</strong></td>
                    <td>{cls.section || 'N/A'}</td>
                    <td>
                      {cls.teacher?.name ? (
                        <span className="badge badge-success">{cls.teacher.name}</span>
                      ) : (
                        <span className="badge badge-danger">Unassigned</span>
                      )}
                    </td>
                    {user.role === 'admin' && (
                      <td>
                        <button className="btn btn-secondary" style={{ marginRight: '8px', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(cls)}>✏️ Edit</button>
                        <button className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDelete(cls._id)}>🗑️ Delete</button>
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
              <h3>{editingClass ? "Edit Class Details" : "Create New Class"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Class Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Section</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.section} 
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Assign Teacher</label>
                <select 
                  className="form-control" 
                  value={formData.teacher} 
                  onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                >
                  <option value="">Choose a Teacher...</option>
                  {teachers.map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.email})</option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingClass ? "Save Changes" : "Create Class"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Classes;
