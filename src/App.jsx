import React, { useState, useMemo } from 'react';
import './App.css';

// ==========================================
// 1. DYNAMIC METRICS & SUBJECT GRAPH DASHBOARD
// ==========================================
const StatsDashboard = ({ students }) => {
  const stats = useMemo(() => {
    if (students.length === 0) {
      return { total: 0, mathAvg: 0, sciAvg: 0, codeAvg: 0, overallAvg: 0, distribution: [0, 0, 0, 0, 0] };
    }
    
    const total = students.length;
    let totalMath = 0, totalSci = 0, totalCode = 0, totalOverall = 0;
    const distribution = [0, 0, 0, 0, 0];

    students.forEach(s => {
      const m = Number(s.math);
      const sc = Number(s.science);
      const c = Number(s.coding);
      const avg = (m + sc + c) / 3;

      totalMath += m;
      totalSci += sc;
      totalCode += c;
      totalOverall += avg;

      if (avg <= 20) distribution[0]++;
      else if (avg <= 40) distribution[1]++;
      else if (avg <= 60) distribution[2]++;
      else if (avg <= 80) distribution[3]++;
      else distribution[4]++;
    });
    
    return {
      total,
      mathAvg: (totalMath / total).toFixed(0),
      sciAvg: (totalSci / total).toFixed(0),
      codeAvg: (totalCode / total).toFixed(0),
      overallAvg: (totalOverall / total).toFixed(1),
      distribution
    };
  }, [students]);

  const maxCount = Math.max(...stats.distribution, 1);

  return (
    <div className="stats-layout-wrapper animate-fade-in">
      <div className="stats-cards-side">
        <div className="metric-glass-card">
          <div className="metric-header">
            <span className="metric-title">Scoped Records</span>
            <div className="metric-icon icon-purple"></div>
          </div>
          <h3 className="metric-number">{stats.total}</h3>
          <p className="metric-sub text-purple">Accessible Profiles</p>
        </div>

        <div className="metric-glass-card">
          <div className="metric-header">
            <span className="metric-title">Performance Index</span>
            <div className="metric-icon icon-cyan"></div>
          </div>
          <h3 className="metric-number">{stats.overallAvg}%</h3>
          <p className="metric-sub text-cyan">Cumulative Class Average</p>
        </div>

        <div className="metric-glass-card subject-summary-card">
          <div className="metric-header">
            <span className="metric-title">Subject Competencies</span>
            <div className="metric-icon icon-pink"></div>
          </div>
          <div className="subject-mini-breakdown">
            <div><span>🧮 Math:</span> <strong>{stats.mathAvg}%</strong></div>
            <div><span>🧬 Sci:</span> <strong>{stats.sciAvg}%</strong></div>
            <div><span>💻 Code:</span> <strong>{stats.codeAvg}%</strong></div>
          </div>
        </div>
      </div>

      <div className="glass-panel graph-panel">
        <div className="panel-title-area">
          <div className="live-status-pulse blue-pulse"></div>
          <h2>Grade Distribution Analytics (Overall Avg)</h2>
        </div>
        
        <div className="chart-container">
          <div className="svg-chart-wrapper">
            {stats.distribution.map((count, index) => {
              const label = ['0-20', '21-40', '41-60', '61-80', '81-100'][index];
              const barHeight = (count / maxCount) * 100;

              return (
                <div key={index} className="chart-bar-column">
                  <div className="bar-value-bubble">{count}</div>
                  <div className="bar-track">
                    <div 
                      className={`bar-fill-neon fill-index-${index}`} 
                      style={{ '--bar-target-height': `${barHeight || 5}%` }}
                    ></div>
                  </div>
                  <span className="bar-axis-label">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. REGISTRATION FORM COMPONENT (WITH INPUT MASKING)
// ==========================================
const StudentForm = ({ onAddStudent, isAdmin }) => {
  const [formData, setFormData] = useState({ rollNo: '', name: '', math: '', science: '', coding: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // ENFORCE REAL-TIME INPUT VALIDATION TYPE RESTRICTIONS
    if (name === 'name') {
      // Allow ONLY letters and spaces (Reject all numbers and symbols instantly)
      if (value !== '' && !/^[a-zA-Z\s]*$/.test(value)) return;
    }
    
    if (name === 'math' || name === 'science' || name === 'coding') {
      // Allow ONLY positive digits (Reject text and symbols instantly)
      if (value !== '' && !/^\d*$/.test(value)) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAdmin) {
      setError('Administrative privileges restrict student creation.');
      return;
    }

    const { rollNo, name, math, science, coding } = formData;
    
    // Basic Empty Fields Validation check
    if (!rollNo.trim() || !name.trim() || math === '' || science === '' || coding === '') {
      setError('All form layout fields are required.');
      return;
    }

    const mNum = Number(math);
    const sNum = Number(science);
    const cNum = Number(coding);

    // Dynamic Range Validation Bound Check
    if ([mNum, sNum, cNum].some(val => val < 0 || val > 100)) {
      setError('Subject scores must stay inside the 0 - 100 benchmark boundary.');
      return;
    }

    onAddStudent({
      id: Date.now(),
      rollNo: rollNo.trim().toUpperCase(),
      name: name.trim().replace(/\s+/g, ' '), // Normalize clean spacing
      math: mNum,
      science: sNum,
      coding: cNum
    });

    setFormData({ rollNo: '', name: '', math: '', science: '', coding: '' });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="glass-panel form-container-spacing animate-fade-in">
      <div className="panel-title-area">
        <div className={`live-status-pulse ${isAdmin ? 'red-pulse' : ''}`}></div>
        <h2>{isAdmin ? 'Registration Locked' : 'Register Profile'}</h2>
      </div>
      
      {isAdmin ? (
        <p className="admin-notice-text">
          Logged in as <strong>Administrator</strong>. Your account clears, updates, and deletes system indices but cannot register standard student lines.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="minimal-form">
          <div className="floating-input-group">
            <input
              type="text"
              name="rollNo"
              required
              value={formData.rollNo}
              onChange={handleChange}
              placeholder="Roll Number (e.g., CS-402#)"
            />
          </div>

          <div className="floating-input-group">
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Full Name (Letters Only)"
            />
          </div>

          <div className="subject-input-row">
            <div className="floating-input-group">
              <input
                type="text" /* Changed type to text to completely bypass native browser 'e' notation inputs */
                name="math"
                required
                value={formData.math}
                onChange={handleChange}
                placeholder="Math"
              />
            </div>
            <div className="floating-input-group">
              <input
                type="text"
                name="science"
                required
                value={formData.science}
                onChange={handleChange}
                placeholder="Sci"
              />
            </div>
            <div className="floating-input-group">
              <input
                type="text"
                name="coding"
                required
                value={formData.coding}
                onChange={handleChange}
                placeholder="Code"
              />
            </div>
          </div>

          {error && <div className="toast-error">⚡ {error}</div>}
          {success && <div className="toast-success">✓ Record saved successfully.</div>}

          <button type="submit" className="action-neon-btn">
            Commit Record
          </button>
        </form>
      )}
    </div>
  );
};

// ==========================================
// 3. STUDENT CARD COMPONENT (WITH INLINE MASKING)
// ==========================================
const StudentCard = ({ student, onDelete, onUpdate, currentUsername, isAdmin }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...student });
  const [cardError, setCardError] = useState('');

  const overallMark = useMemo(() => {
    return ((student.math + student.science + student.coding) / 3).toFixed(0);
  }, [student]);

  const getPerformanceTier = (marks) => {
    if (marks >= 85) return { label: 'Tier-A Elite', theme: 'tier-elite' };
    if (marks >= 60) return { label: 'Tier-B Core', theme: 'tier-core' };
    return { label: 'Tier-C Growth', theme: 'tier-growth' };
  };

  const tier = getPerformanceTier(overallMark);
  const isAuthorizedToModify = isAdmin || student.createdBy === currentUsername;

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    // Apply exact same character masks to the inline editor inputs
    if (name === 'name' && value !== '' && !/^[a-zA-Z\s]*$/.test(value)) return;
    if ((name === 'math' || name === 'science' || name === 'coding') && value !== '' && !/^\d*$/.test(value)) return;

    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const { name, rollNo, math, science, coding } = editData;
    if (!name.trim() || !rollNo.trim() || String(math) === '' || String(science) === '' || String(coding) === '') {
      setCardError('Fields cannot be empty.');
      return;
    }
    
    const mNum = Number(math);
    const sNum = Number(science);
    const cNum = Number(coding);

    if ([mNum, sNum, cNum].some(val => val < 0 || val > 100)) {
      setCardError('Bounds must be 0 - 100.');
      return;
    }

    setCardError('');
    onUpdate({
      ...student,
      name: name.trim().replace(/\s+/g, ' '),
      rollNo: rollNo.trim().toUpperCase(),
      math: mNum,
      science: sNum,
      coding: cNum
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="dynamic-student-card editing-card-state animate-scale-up">
        <div className="minimal-form flex-column-full">
          <div className="edit-row-pair">
            <input type="text" name="rollNo" value={editData.rollNo} onChange={handleEditChange} placeholder="ID" className="edit-inline-field code-font" />
            <input type="text" name="name" value={editData.name} onChange={handleEditChange} placeholder="Full Name" className="edit-inline-field weight-bold" />
          </div>

          <div className="edit-subject-matrix">
            <div className="edit-matrix-cell"><label>Math</label><input type="text" name="math" value={editData.math} onChange={handleEditChange} /></div>
            <div className="edit-matrix-cell"><label>Sci</label><input type="text" name="science" value={editData.science} onChange={handleEditChange} /></div>
            <div className="edit-matrix-cell"><label>Code</label><input type="text" name="coding" value={editData.coding} onChange={handleEditChange} /></div>
          </div>

          {cardError && <div className="card-mini-error">⚡ {cardError}</div>}

          <div className="card-edit-action-footer">
            <button onClick={() => { setIsEditing(false); setEditData({ ...student }); setCardError(''); }} className="inline-cancel-btn">Cancel</button>
            <button onClick={handleSave} className="inline-save-btn">Save Changes</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`dynamic-student-card performance-card-fixed-height ${tier.theme}`}>
      <div className="card-top-row">
        <span className="id-tag">{student.rollNo}</span>
        <span className="tier-pill">{tier.label}</span>
      </div>

      <div className="card-profile-section">
        <div className="avatar-placeholder">{student.name.charAt(0).toUpperCase()}</div>
        <div>
          <h4 className="student-display-name">{student.name}</h4>
          <span className="owner-stamp">Overall Index: <strong>{overallMark}%</strong></span>
        </div>
      </div>

      <div className="card-progress-section metrics-multi-breakdown">
        <div className="individual-subject-line">
          <div className="subj-lbl"><span>🧮 Mathematics</span><span>{student.math}%</span></div>
          <div className="neon-track"><div className="neon-fill math-color" style={{ '--target-width': `${student.math}%` }}></div></div>
        </div>
        <div className="individual-subject-line">
          <div className="subj-lbl"><span>🧬 Science</span><span>{student.science}%</span></div>
          <div className="neon-track"><div className="neon-fill science-color" style={{ '--target-width': `${student.science}%` }}></div></div>
        </div>
        <div className="individual-subject-line">
          <div className="subj-lbl"><span>💻 Coding Engine</span><span>{student.coding}%</span></div>
          <div className="neon-track"><div className="neon-fill coding-color" style={{ '--target-width': `${student.coding}%` }}></div></div>
        </div>
      </div>

      <div className="card-footer-actions row-split-actions">
        {isAuthorizedToModify ? (
          <>
            <button onClick={() => setIsEditing(true)} className="inline-edit-link-trigger">Edit Entry</button>
            <button onClick={() => onDelete(student.id)} className="neon-delete-link authorized">Terminate</button>
          </>
        ) : (
          <span className="action-locked-badge">Read-Only View</span>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 4. LOGIN & SIGNUP PORTAL COMPONENT
// ==========================================
const AuthPortal = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Complete credentials required.');
      return;
    }
    if (password.length < 4) {
      setError('Security token key must exceed 3 indices.');
      return;
    }

    const isAdminAccount = email.toLowerCase().startsWith('admin');

    onAuthSuccess({
      email: email.trim(),
      username: email.split('@')[0],
      isAdmin: isAdminAccount
    });
  };

  return (
    <div className="auth-fullscreen-container">
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>
      
      <div className="auth-glass-box animate-scale-up">
        <div className="auth-brand">
          <div className="logo-square"></div>
          <h2>Nexus<span>SMS</span></h2>
        </div>
        
        <p className="auth-subtitle">
          {isLogin ? 'Access secure database environments' : 'Provision system clearance profile'}
        </p>

        <form onSubmit={handleAuthSubmit} className="minimal-form">
          <div className="floating-input-group">
            <input
              type="email"
              placeholder="Account Email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              required
            />
          </div>

          <div className="floating-input-group">
            <input
              type="password"
              placeholder="Security Access Token"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              required
            />
          </div>

          {error && <div className="toast-error">⚡ {error}</div>}

          <button type="submit" className="action-neon-btn">
            {isLogin ? 'Initialize System Entry' : 'Generate Identity Link'}
          </button>
        </form>

        <div className="auth-toggle-footer">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="toggle-view-link">
            {isLogin ? "Need new database access? Sign Up" : "Have verified clearance? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. MAIN INTEGRATED DASHBOARD ENGINE
// ==========================================
function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [students, setStudents] = useState([
    { id: 1, rollNo: 'CS-802', name: 'Evelyn Vance', math: 95, science: 90, coding: 98, createdBy: 'user1' },
    { id: 2, rollNo: 'AI-109', name: 'Devon Lane', math: 80, science: 72, coding: 82, createdBy: 'user2' },
    { id: 3, rollNo: 'SE-331', name: 'Amara Sterling', math: 42, science: 50, coding: 43, createdBy: 'user1' }
  ]);

  const handleAddStudent = (newStudent) => {
    const recordWithOwnership = { ...newStudent, createdBy: currentUser.username };
    setStudents((prev) => [recordWithOwnership, ...prev]);
  };

  const handleUpdateStudent = (updatedStudent) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleDeleteStudent = (id) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  const scopedStudents = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.isAdmin) return students;
    return students.filter(s => s.createdBy === currentUser.username);
  }, [students, currentUser]);

  const filteredStudents = useMemo(() => {
    return scopedStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [scopedStudents, searchQuery]);

  if (!currentUser) {
    return <AuthPortal onAuthSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="dashboard-root-layout">
      
      <aside className={`main-navigation-sidebar ${isSidebarOpen ? 'expanded' : 'collapsed'}`}>
        <div className="sidebar-brand">
          <div className="logo-square"></div>
          <h2>Nexus<span>SMS</span></h2>
        </div>

        <div className="user-clearance-profile">
          <div className="profile-indicator-avatar">{currentUser.username.charAt(0).toUpperCase()}</div>
          <div className="profile-details-text">
            <p className="profile-name-text">{currentUser.username}</p>
            <span className={`role-badge-tag ${currentUser.isAdmin ? 'admin-red' : 'user-indigo'}`}>
              {currentUser.isAdmin ? 'ADMINISTRATOR' : 'VERIFIED OPERATOR'}
            </span>
          </div>
        </div>

        <nav className="sidebar-nav-links">
          <button onClick={() => setActiveTab('dashboard')} className={`nav-item-btn ${activeTab === 'dashboard' ? 'active-tab' : ''}`}>📊 Performance Analytics</button>
          <button onClick={() => setActiveTab('registries')} className={`nav-item-btn ${activeTab === 'registries' ? 'active-tab' : ''}`}>🗂️ Student Registries ({scopedStudents.length})</button>
        </nav>

        <div className="sidebar-logout-footer">
          <button onClick={() => { setCurrentUser(null); setActiveTab('dashboard'); }} className="logout-btn">Sign Out Execution</button>
        </div>
      </aside>

      <div className="dashboard-viewport-content">
        <div className="ambient-glow glow-1"></div>
        <div className="ambient-glow glow-2"></div>

        <header className="viewport-navbar-top">
          <div className="navbar-left-segment">
            <button className="hamburger-menu-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <span className={`bar-line ${isSidebarOpen ? 'cross-1' : ''}`}></span>
              <span className={`bar-line ${isSidebarOpen ? 'hide' : ''}`}></span>
              <span className={`bar-line ${isSidebarOpen ? 'cross-2' : ''}`}></span>
            </button>

            <div className="viewport-page-title">
              <h1>{activeTab === 'dashboard' ? 'Overview Analytics' : 'Data Matrix Registries'}</h1>
              <p>Secure Interface Framework Managed under Role Matrix</p>
            </div>
          </div>
          
          <div className="search-bar-container">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Query structural index data..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <div className="tab-route-wrapper">
            <StatsDashboard students={scopedStudents} />
            <div className="dashboard-split-grid font-spacing-top">
              <StudentForm onAddStudent={handleAddStudent} isAdmin={currentUser.isAdmin} />
              
              <div className="glass-panel summary-info-panel font-spacing-top animate-fade-in">
                <h3>Clearance & Security System Policy</h3>
                <p>Standard verified operators possess authorized control grids to create student records and maintain deletion capability over entries registered under their specific session identifier.</p>
                <p className="font-spacing-top">Administrative credentials hold global index lookup visibility and destructive clearance parameters across all records, but structural creation queries are restricted.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="tab-route-wrapper">
            {filteredStudents.length > 0 ? (
              <div className="dynamic-cards-grid">
                {filteredStudents.map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onDelete={handleDeleteStudent}
                    onUpdate={handleUpdateStudent}
                    currentUsername={currentUser.username}
                    isAdmin={currentUser.isAdmin}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-universe-state animate-fade-in">
                <div className="empty-icon">☄️</div>
                <p>No active registries match current filter vectors.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;