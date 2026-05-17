import './Sidebar.css';

function Sidebar({ currentView, setCurrentView, onLogout, user }) {
  // Define menu items per role
  const getMenuItems = () => {
    switch (user.role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: '📊' },
          { id: 'classes', label: 'Classes', icon: '📚' },
          { id: 'teachers', label: 'Teachers', icon: '👩‍🏫' },
          { id: 'students', label: 'Students', icon: '👨‍🎓' },
        ];
      case 'teacher':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: '📊' },
          { id: 'students', label: 'Students', icon: '👨‍🎓' },
          { id: 'homeworks', label: 'Homeworks', icon: '📝' },
          { id: 'quizzes', label: 'Quizzes', icon: '⏱️' },
        ];
      case 'student':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: '📊' },
          { id: 'homeworks', label: 'My Tasks', icon: '📝' },
          { id: 'quizzes', label: 'My Grades', icon: '🏆' },
        ];
      default:
        return [{ id: 'dashboard', label: 'Dashboard', icon: '📊' }];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="sidebar glass">
      <div className="sidebar-header">
        <h2 className="text-gradient">LMS Pro</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button 
                className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
                onClick={() => setCurrentView(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-role">{user.role}</div>
          <div className="user-email">{user.email}</div>
        </div>
        <button className="btn btn-secondary logout-btn" onClick={onLogout}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
