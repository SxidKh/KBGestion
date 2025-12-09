import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Menu from "./pages/Menu";
import Events from "./pages/Events";
import Tables from "./pages/Tables";
import AddMenu from "./pages/admin/AddMenu";
import EditMenu from "./pages/admin/EditMenu";
import AddEvent from "./pages/admin/AddEvent";
import EditEvent from "./pages/admin/EditEvent";
import AddTable from "./pages/admin/AddTable";
import EditTable from "./pages/admin/EditTable";
import AdminReservations from "./pages/admin/AdminReservations";
import AdminUsers from "./pages/admin/AdminUsers";
import CreateReservation from "./pages/CreateReservation";
import MyReservations from "./pages/MyReservations";
import EventReservation from "./pages/EventReservation";
import EventDetails from "./pages/EventDetails";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Chatbot />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/tables" element={<Tables />} />

        {/* Routes Admin */}
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin/add-menu" element={<AddMenu />} />
          <Route path="/admin/edit-menu/:id" element={<EditMenu />} />
          <Route path="/admin/add-event" element={<AddEvent />} />
          <Route path="/admin/edit-event/:id" element={<EditEvent />} />
          <Route path="/admin/add-table" element={<AddTable />} />
          <Route path="/admin/edit-table/:id" element={<EditTable />} />
          <Route path="/admin/reservations" element={<AdminReservations />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>

        {/* Routes User (Reservations) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/reservations/new" element={<CreateReservation />} />
          <Route path="/reservations/me" element={<MyReservations />} />
          <Route path="/reservations/event/:eventId" element={<EventReservation />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
