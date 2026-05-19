import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuthContext } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreatePollPage from './pages/CreatePollPage';
import PollPage from './pages/PollPage';
import MyPollsPage from './pages/MyPollsPage';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuthContext();
  if (loading) {
    return <div className="text-center mt-12">加载中...</div>;
  }
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pb-12">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/polls/new"
              element={
                <PrivateRoute>
                  <CreatePollPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/polls/mine"
              element={
                <PrivateRoute>
                  <MyPollsPage />
                </PrivateRoute>
              }
            />
            <Route path="/polls/:shortCode" element={<PollPage />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
