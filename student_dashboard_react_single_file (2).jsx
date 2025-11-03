import React, { useState, useEffect } from "react";

// Simulated backend API layer
const mockAPI = {
  async getProjects() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const data = JSON.parse(localStorage.getItem('projects')) || [];
        resolve(data);
      }, 300);
    });
  },
  async addProject(newProject) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const projects = JSON.parse(localStorage.getItem('projects')) || [];
        const updated = [...projects, newProject];
        localStorage.setItem('projects', JSON.stringify(updated));
        resolve(updated);
      }, 300);
    });
  },
  async deleteProject(index) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const projects = JSON.parse(localStorage.getItem('projects')) || [];
        const updated = projects.filter((_, i) => i !== index);
        localStorage.setItem('projects', JSON.stringify(updated));
        resolve(updated);
      }, 300);
    });
  }
};

export default function StudentDashboard() {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState('');
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [code, setCode] = useState(`for i in range(10):\n  if i % 2 == 0:\n    print('even')`);
  const [reviewResult, setReviewResult] = useState('');
  const [loading, setLoading] = useState(true);

  // Load projects from simulated API
  useEffect(() => {
    async function fetchProjects() {
      const data = await mockAPI.getProjects();
      setProjects(data);
      setLoading(false);
    }
    fetchProjects();
  }, []);

  useEffect(() => {
    let interval;
    if (isRunning && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  const handleAddProject = async () => {
    if (newProject.trim() === '') return;
    const updated = await mockAPI.addProject(newProject);
    setProjects(updated);
    setNewProject('');
  };

  const handleDeleteProject = async (index) => {
    const updated = await mockAPI.deleteProject(index);
    setProjects(updated);
  };

  const handleReview = () => {
    const lines = code.split('\n');
    let issues = [];
    lines.forEach((line, i) => {
      if (line.includes('\t')) issues.push(`Line ${i + 1}: contains tab character`);
      if (line.length > 80) issues.push(`Line ${i + 1}: too long`);
    });
    setReviewResult(issues.length ? issues.join('\n') : 'No issues found ✅');
  };

  const startTimer = (minutes) => {
    setTimer(minutes * 60);
    setIsRunning(true);
  };

  const formatTime = (t) => {
    const m = Math.floor(t / 60);
    const s = t % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleBuildCV = () => {
    const content = `CV Generated from Dashboard\nProjects:\n${projects.join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'My_CV.txt';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="max-w-7xl mx-auto p-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">CG</div>
            <h1 className="text-2xl font-semibold">ChatGPT Student Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-white border rounded-md">Profile</button>
            <button className="px-4 py-2 bg-white border rounded-md">Settings</button>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-3 bg-white rounded-2xl p-4 shadow-sm">
            <nav className="space-y-3">
              <button className="w-full text-left px-3 py-2 rounded-md bg-sky-50">My Progress</button>
              <button className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-50">Live Code Runner</button>
              <button className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-50">Study & Practice</button>
              <button className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-50">Project Builder</button>
              <button className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-50">Job Finder</button>
            </nav>

            <div className="mt-6 border-t pt-4">
              <h3 className="text-sm text-gray-500">Quick stats</h3>
              <ul className="mt-2 space-y-2 text-sm">
                <li>Total hours: <strong>129</strong></li>
                <li>Python: <strong>75%</strong></li>
                <li>Projects: <strong>{projects.length}</strong></li>
              </ul>
            </div>
          </aside>

          <main className="col-span-6 space-y-6">
            {loading ? (
              <div className="text-center py-10">Loading data...</div>
            ) : (
              <>
                <section className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-medium">Project Builder Mode</h2>
                  <div className="mt-4 flex gap-3">
                    <input value={newProject} onChange={(e) => setNewProject(e.target.value)} className="flex-1 px-4 py-2 border rounded-md" placeholder="e.g. Portfolio website" />
                    <button onClick={handleAddProject} className="px-4 py-2 bg-sky-600 text-white rounded-md">Generate</button>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {projects.map((p, i) => (
                      <li key={i} className="flex justify-between items-center border px-3 py-2 rounded-md">
                        <span>{p}</span>
                        <button onClick={() => handleDeleteProject(i)} className="text-red-500">✕</button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-medium">Study + Practice Timer</h2>
                  <p className="mt-2 text-xl font-bold">{formatTime(timer)}</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => startTimer(25)} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Start 25 min</button>
                    <button onClick={() => startTimer(50)} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Start 50 min</button>
                    <button onClick={() => setIsRunning(!isRunning)} className="px-4 py-2 bg-gray-200 rounded-md">{isRunning ? 'Pause' : 'Resume'}</button>
                  </div>
                </section>

                <section className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-medium">AI Code Reviewer</h2>
                  <textarea value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-32 mt-3 p-3 bg-gray-900 text-white rounded text-xs" />
                  <button onClick={handleReview} className="mt-3 w-full px-4 py-2 bg-emerald-600 text-white rounded-md">Review</button>
                  <pre className="mt-2 text-xs bg-gray-100 p-2 rounded whitespace-pre-wrap">{reviewResult}</pre>
                </section>

                <section className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-medium">Resume & Job Builder</h2>
                  <p className="text-xs text-gray-500 mt-2">Auto-generate CV from your projects and progress.</p>
                  <button onClick={handleBuildCV} className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md">Build CV</button>
                </section>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
