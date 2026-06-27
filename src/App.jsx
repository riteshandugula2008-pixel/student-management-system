import React, { useState, useMemo } from 'react';
import './App.css';

// ==========================================
// 1. DYNAMIC METRICS & GRAPH DASHBOARD
// ==========================================
const StatsDashboard = ({ students }) => {
  const stats = useMemo(() => {
    if (students.length === 0) {
      return { total: 0, average: 0, highest: 0, distribution: [0, 0, 0, 0, 0] };
    }
    
    const total = students.length;
    const totalMarks = students.reduce((sum, s) => sum + Number(s.marks), 0);
    const average = (totalMarks / total).toFixed(1);
    const highest = Math.max(...students.map(s => Number(s.marks)));
    
    // Calculate grade distribution intervals for the visual graph
    // Brackets: 0-20%, 21-40%, 41-60%, 61-80%, 81-100%
    const distribution = [0, 0, 0, 0, 0];
    students.forEach(s => {
      const m = Number(s.marks);
      if (m <= 20) distribution[0]++;
      else if (m <= 40) distribution[1]++;
      else if (m <= 60) distribution[2]++;
      else if (m <= 80) distribution[3]++;
      else distribution[4]++;
    });
    
    return { total, average, highest, distribution };
  }, [students]);

  // Find the highest count in any bracket to scale graph heights dynamically
  const maxCount = Math.max(...stats.distribution, 1);

  return (
    <div className="stats-layout-wrapper">
      {/* Metric Cards Column */}
      <div className="stats-cards-side">
        <div className="metric-glass-card">
          <div className="metric-header">
            <span className="metric-title">Enrolled Squad</span>
            <div className="metric-icon icon-purple"></div>
          </div>
          <h3 className="metric-number">{stats.total}</h3>
          <p className="metric-sub text-purple">Active Student Profiles</p>
        </div>

        <div className="metric-glass-card">
          <div className="metric-header">
            <span className="metric-title">Performance Index</span>
            <div className="metric-icon icon-cyan"></div>
          </div>
          <h3 className="metric-number">{stats.average}%</h3>
          <p className="metric-sub text-cyan">Class Metric Average</p>
        </div>

        <div className="metric-glass-card">
          <div className="metric-header">
            <span className="metric-title">Peak Achievement</span>
            <div className="metric-icon icon-pink"></div>
          </div>
          <h3 className="metric-number">{stats.highest}</h3>
          <p className="metric-sub text-pink">Highest Score Recorded</p>
        </div>
      </div>

      {/* Pure SVG Analytics Graph Panel */}
      <div className="glass-panel graph-panel">
        <div className="panel-title-area">
          <div className="live-status-pulse blue-pulse"></div>
          <h2>Grade Distribution Analytics</h2>
        </div>
        
        <div className="chart-container">
          <div className="svg-chart-wrapper">
            {stats.distribution.map((count, index) => {
              const label = ['0-20', '21-40', '41-60', '61-80', '81-100'][index];
              // Calculate dynamic percentage height for the bar layout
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
// 2. MINIMALIST INPUT FORM
// ==========================================
const StudentForm = ({ onAddStudent }) => {
  const [formData, setFormData] = useState({ rollNo: '', name: '', marks: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { rollNo, name, marks } = formData;

    if (!rollNo.trim() || !name.trim() || !marks.trim()) {
      setError('All metrics required.');
      return;
    }
    if (isNaN(marks) || Number(marks) < 0 || Number(marks) > 100) {
      setError('Value boundary must be 0 - 100.');
      return;
    }

    onAddStudent({
      id: Date.now(),
      rollNo: rollNo.trim().toUpperCase(),
      name: name.trim(),
      marks: Number(marks)
    });

    setFormData({ rollNo: '', name: '', marks: '' });
  };

  return (
    <div className="glass-panel form-sticky">
      <div className="panel-title-area">
        <div className="live-status-pulse"></div>
        <h2>Register Profile</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="minimal-form">
        <div className="floating-input-group">
          <input
            type="text"
            name="rollNo"
            required
            value={formData.rollNo}
            onChange={handleChange}
            placeholder="ID / Roll Number (e.g., CS-402)"
          />
        </div>

        <div className="floating-input-group">
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
          />
        </div>

        <div className="floating-input-group">
          <input
            type="number"
            name="marks"
            required
            value={formData.marks}
            onChange={handleChange}
            placeholder="Score / Marks (%)"
          />
        </div>

        {error && <div className="toast-error">⚡ {error}</div>}

        <button type="submit" className="action-neon-btn">
          Commit Record
        </button>
      </form>
    </div>
  );
};

// ==========================================
// 3. DYNAMIC METRIC CARD COMPONENT
// ==========================================
const StudentCard = ({ student, onDelete }) => {
  const getPerformanceTier = (marks) => {
    if (marks >= 85) return { label: 'Tier-A Elite', theme: 'tier-elite' };
    if (marks >= 60) return { label: 'Tier-B Core', theme: 'tier-core' };
    return { label: 'Tier-C Growth', theme: 'tier-growth' };
  };

  const tier = getPerformanceTier(student.marks);

  return (
    <div className={`dynamic-student-card ${tier.theme}`}>
      <div className="card-top-row">
        <span className="id-tag">{student.rollNo}</span>
        <span className="tier-pill">{tier.label}</span>
      </div>

      <div className="card-profile-section">
        <div className="avatar-placeholder">
          {student.name.charAt(0).toUpperCase()}
        </div>
        <h4 className="student-display-name">{student.name}</h4>
      </div>

      <div className="card-progress-section">
        <div className="progress-labels">
          <span>Performance Efficiency</span>
          <span className="percentage-counter">{student.marks}%</span>
        </div>
        <div className="neon-track">
          <div 
            className="neon-fill" 
            style={{ '--target-width': `${student.marks}%` }}
          ></div>
        </div>
      </div>

      <div className="card-footer-actions">
        <button onClick={() => onDelete(student.id)} className="neon-delete-link">
          Terminate Entry
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 4. MAIN FULL-SCREEN DASHBOARD
// ==========================================
export default function App() {
  const [students, setStudents] = useState([
    { id: 1, rollNo: 'CS-802', name: 'Evelyn Vance', marks: 94 },
    { id: 2, rollNo: 'AI-109', name: 'Devon Lane', marks: 78 },
    { id: 3, rollNo: 'SE-331', name: 'Amara Sterling', marks: 45 },
    { id: 4, rollNo: 'CS-102', name: 'Jordan Kross', marks: 88 },
    { id: 5, rollNo: 'EE-204', name: 'Clara Oswald', marks: 62 }
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddStudent = (newStudent) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleDeleteStudent = (id) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  const filteredStudents = useMemo(() => {
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  return (
    <div className="fullscreen-dashboard">
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>

      <div className="dashboard-layout-container">
        
        <header className="dashboard-navbar">
          <div className="brand-logo">
            <div className="logo-square"></div>
            <h1>Nexus<span>SMS</span></h1>
          </div>
          <div className="search-bar-container">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search registries by name, tier, or identity..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        <StatsDashboard students={students} />

        <div className="dashboard-workspace">
          <aside className="workspace-sidebar">
            <StudentForm onAddStudent={handleAddStudent} />
          </aside>

          <main className="workspace-main-content">
            {filteredStudents.length > 0 ? (
              <div className="dynamic-cards-grid">
                {filteredStudents.map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onDelete={handleDeleteStudent}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-universe-state">
                <div className="empty-icon">☄️</div>
                <p>No records fit the search query vector.</p>
              </div>
            )}
          </main>
        </div>

      </div>
    </div>
  );
}