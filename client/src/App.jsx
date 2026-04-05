import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Footer from "./components/Footer";
import Header from "./components/Header";
import CreatePoll from "./pages/CreatePoll";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import JoinPoll from "./pages/JoinPoll";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Results from "./pages/Results";
import ResetPassword from "./pages/ResetPassword";
import VerifyAccount from "./pages/VerifyAccount";
import Vote from "./pages/Vote";

export default function App() {
  return (
    <div className='app-shell min-h-screen'>
      <Header />
      <main className='flex-1'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/verify-account' element={<VerifyAccount />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/reset-password' element={<ResetPassword />} />
          <Route
            path='/dashboard'
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path='/poll/create'
            element={
              <PrivateRoute>
                <CreatePoll />
              </PrivateRoute>
            }
          />
          <Route
            path='/poll/join'
            element={
              <PrivateRoute>
                <JoinPoll />
              </PrivateRoute>
            }
          />
          <Route
            path='/poll/:id/vote'
            element={
              <PrivateRoute>
                <Vote />
              </PrivateRoute>
            }
          />
          <Route
            path='/poll/:id/results'
            element={
              <PrivateRoute>
                <Results />
              </PrivateRoute>
            }
          />
          <Route path='*' element={<Navigate to='/' />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
