import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ role }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {
        const user = JSON.parse(atob(token.split('.')[1]));

        if (role && user.role !== role) {
            return <Navigate to="/" replace />;
        }

        return <Outlet />;
    } catch (error) {
        localStorage.removeItem("token");
        return <Navigate to="/login" replace />;
    }
}
