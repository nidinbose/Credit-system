import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import LiveSession from './pages/LiveSession';
import Store from './pages/Store';
import { useSelector } from 'react-redux';

function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="container animate-fade-in" style={{ padding: '2rem 1.5rem', minHeight: 'calc(100vh - 72px)' }}>
          <Routes>
            <Route path="/" element={!isAuthenticated ? <Home /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/" />} />
            <Route path="/session/:id" element={isAuthenticated ? <LiveSession /> : <Navigate to="/" />} />
            <Route path="/store" element={isAuthenticated ? <Store /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
