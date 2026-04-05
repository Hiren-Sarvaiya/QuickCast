import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import CreatePoll from "./pages/CreatePoll";
import Dashboard from "./pages/Dashboard";
import JoinPoll from "./pages/JoinPoll";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Results from "./pages/Results";
import Vote from "./pages/Vote";
import { isLoggedIn } from "./utils/auth";

function HomeRedirect() {
  return <Navigate to={isLoggedIn() ? "/dashboard" : "/login"} />;
}

export default function App() {
  return (
    <Routes>
      <Route path='/' element={<HomeRedirect />} />
      <Route path='/login' element={<Login />} />
      <Route path='/register' element={<Register />} />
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
  );
}
