import { useState, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import Sidebar from './components/Sidebar'
import Classes from './components/Classes'
import Teachers from './components/Teachers'
import Students from './components/Students'
import Homeworks from './components/Homeworks'
import Quizzes from './components/Quizzes'

function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Check if user is logged in on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('lmsUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('lmsUser', JSON.stringify(userData));
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lmsUser');
  };

  // If not logged in, show Auth component
  if (!user) {
    return (
      <div className="app-container">
        <div className="bg-blob"></div>
        <div className="bg-blob-2"></div>
        <Auth onLogin={handleLogin} />
      </div>
    );
  }

  // Render main layout
  return (
    <div className="app-layout">
      <div className="bg-blob"></div>
      <div className="bg-blob-2"></div>
      
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        onLogout={handleLogout}
        user={user}
      />
      
      <main className="main-content">
        <header className="top-header glass">
          <h2>
            {currentView === 'dashboard' && 'Dashboard Overview'}
            {currentView === 'classes' && 'Manage Classes'}
            {currentView === 'teachers' && 'Manage Teachers'}
            {currentView === 'students' && 'Manage Students'}
            {currentView === 'homeworks' && (user.role === 'student' ? 'My Tasks & Submissions' : 'Manage Homeworks')}
            {currentView === 'quizzes' && (user.role === 'student' ? 'My Grades & Marks' : 'Manage Quizzes')}
          </h2>
          <div className="user-profile">
            <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
            <span>{user.name}</span>
          </div>
        </header>

        <div className="view-container animate-fade-in">
          {currentView === 'dashboard' && <Dashboard user={user} />}
          {currentView === 'classes' && <Classes user={user} />}
          {currentView === 'teachers' && <Teachers user={user} />}
          {currentView === 'students' && <Students user={user} />}
          {currentView === 'homeworks' && <Homeworks user={user} />}
          {currentView === 'quizzes' && <Quizzes user={user} />}
        </div>
      </main>
    </div>
  )
}

export default App
