import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";
import ATSBeater from "./pages/ATSBeater";
import ResumeParser from "./pages/ResumeParser";
import CoverTemplates from "./pages/CoverTemplates";
import CoverPageBuilder from "./pages/CoverPageBuilder";
import SkillSyncHub from "./pages/SkillSyncHub";
import InterviewCoach from "./pages/InterviewCoach";
import Navbar from "./components/Navbar";

function ProtectedRoute({ token, children }) {
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.body.className = `${theme}-theme`;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("token"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const loginUser = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <Router>
      <div className="app-container">
        <Navbar token={token} onLogout={logoutUser} theme={theme} onToggleTheme={toggleTheme} />
        <main className="main-content">
          <Routes>
            <Route 
              path="/login" 
              element={token ? <Navigate to="/dashboard" replace /> : <Login onLogin={loginUser} />} 
            />
            <Route 
              path="/register" 
              element={token ? <Navigate to="/dashboard" replace /> : <Register onLogin={loginUser} />} 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute token={token}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ats-matcher" 
              element={
                <ProtectedRoute token={token}>
                  <ATSBeater />
                </ProtectedRoute>
              } 
            />
            <Route
              path="/resume-parser"
              element={
                <ProtectedRoute token={token}>
                  <ResumeParser />
                </ProtectedRoute>
              }
            />
            <Route path="/skill-gap" element={<SkillSyncHub />} />
            <Route path="/recommendations" element={<SkillSyncHub />} />
            <Route path="/history" element={<SkillSyncHub />} />
            <Route 
              path="/templates" 
              element={
                <ProtectedRoute token={token}>
                  <CoverTemplates />
                </ProtectedRoute>
              } 
            />
            <Route path="/create" element={<CoverPageBuilder />} />
            <Route path="/create-cover" element={<CoverPageBuilder />} />
            <Route path="/cover-page" element={<CoverPageBuilder />} />
            <Route
              path="/interview-coach"
              element={
                <ProtectedRoute token={token}>
                  <InterviewCoach />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/editor/create" 
              element={
                <ProtectedRoute token={token}>
                  <Editor />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/editor/:id" 
              element={
                <ProtectedRoute token={token}>
                  <Editor />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}


export default App;