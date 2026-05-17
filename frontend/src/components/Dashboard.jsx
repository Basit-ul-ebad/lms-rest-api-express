import { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

function Dashboard({ user }) {
  const [stats, setStats] = useState({ classes: 0, students: 0, announcements: 0 });
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = { Authorization: `Bearer ${user.token}` };
        
        const [classesRes, studentsRes, announcementsRes] = await Promise.all([
          fetch(`${API_URL}/classes`, { headers }),
          fetch(`${API_URL}/students`, { headers }),
          fetch(`${API_URL}/announcement`, { headers })
        ]);

        const classes = await classesRes.json();
        const students = await studentsRes.json();
        const announcements = await announcementsRes.json();

        setStats({
          classes: Array.isArray(classes) ? classes.length : 0,
          students: Array.isArray(students) ? students.length : 0,
          announcements: Array.isArray(announcements) ? announcements.length : 0
        });

        if (Array.isArray(announcements)) {
          setRecentAnnouncements(announcements.slice(0, 3));
        }

      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.token]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card glass glass-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>Total Classes</h3>
            <p className="stat-number text-gradient">{stats.classes}</p>
          </div>
        </div>
        
        <div className="stat-card glass glass-card">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-info">
            <h3>Total Students</h3>
            <p className="stat-number text-gradient">{stats.students}</p>
          </div>
        </div>
        
        <div className="stat-card glass glass-card">
          <div className="stat-icon">📢</div>
          <div className="stat-info">
            <h3>Announcements</h3>
            <p className="stat-number text-gradient">{stats.announcements}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-section glass glass-card">
          <h3>Recent Announcements</h3>
          {recentAnnouncements.length === 0 ? (
            <p className="empty-state">No recent announcements found.</p>
          ) : (
            <ul className="announcement-list">
              {recentAnnouncements.map((ann, idx) => (
                <li key={idx} className="announcement-item">
                  <h4>{ann.title}</h4>
                  <p>{ann.content}</p>
                  <span className="date">{new Date(ann.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        <div className="quick-actions glass glass-card">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button className="btn btn-secondary">View Schedule</button>
            <button className="btn btn-secondary">Grade Assignments</button>
            <button className="btn btn-secondary">Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
