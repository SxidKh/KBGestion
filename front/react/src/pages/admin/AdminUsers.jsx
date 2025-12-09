import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async (searchQuery = "") => {
        try {
            const url = searchQuery
                ? `/auth/admin/users?search=${encodeURIComponent(searchQuery)}`
                : "/auth/admin/users";
            const res = await axiosClient.get(url);
            setUsers(res.data);
        } catch (error) {
            console.error("Erreur chargement utilisateurs:", error);
            alert("Erreur lors du chargement des utilisateurs");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setLoading(true);
        fetchUsers(search);
    };

    const handleRoleChange = async (userId, newRole) => {
        if (!window.confirm(`Changer le rôle en "${newRole}" ?`)) return;

        try {
            await axiosClient.put(`/auth/admin/users/${userId}/role`, { role: newRole });
            // alert("Rôle mis à jour avec succès !");
            fetchUsers(search);
        } catch (error) {
            console.error("Erreur changement rôle:", error);
            alert("Erreur lors du changement de rôle");
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        const action = currentStatus ? "désactiver" : "activer";
        if (!window.confirm(`Voulez-vous ${action} ce compte ?`)) return;

        try {
            await axiosClient.put(`/auth/admin/users/${userId}/status`);
            // alert(`Compte ${action === "désactiver" ? "désactivé" : "activé"} avec succès !`);
            fetchUsers(search);
        } catch (error) {
            console.error("Erreur changement statut:", error);
            alert("Erreur lors du changement de statut");
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Gestion des <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Utilisateurs</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Administrez les comptes, rôles et accès.</p>
                </div>

                {/* Search Bar */}
                <div className="max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <form onSubmit={handleSearch} className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-32 py-4 bg-white border border-slate-200 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all text-slate-700"
                        />
                        <div className="absolute inset-y-2 right-2 flex gap-2">
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setLoading(true);
                                        fetchUsers("");
                                    }}
                                    className="px-4 py-2 text-slate-400 hover:text-slate-600 font-medium transition-colors"
                                >
                                    ✕
                                </button>
                            )}
                            <button
                                type="submit"
                                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-md"
                            >
                                Rechercher
                            </button>
                        </div>
                    </form>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Utilisateur</th>
                                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email</th>
                                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Rôle</th>
                                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Statut</th>
                                    <th className="px-8 py-5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-12 text-center text-slate-500">
                                            <div className="text-4xl mb-2 opacity-20">👥</div>
                                            Aucun utilisateur trouvé
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user._id} className={`hover:bg-slate-50/50 transition-colors ${!user.isActive ? "opacity-60 bg-slate-50" : ""}`}>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                        {user.prenom?.charAt(0)}{user.nom?.charAt(0)}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-bold text-slate-900">{user.prenom} {user.nom}</div>
                                                        <div className="text-xs text-slate-400">Inscrit le {new Date(user.createdAt).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="text-sm text-slate-600 font-medium">{user.email}</div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                                    className={`text-xs font-bold uppercase tracking-wide rounded-lg border-none focus:ring-2 focus:ring-violet-500/50 py-1.5 pl-3 pr-8 cursor-pointer ${user.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                >
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full uppercase tracking-wide ${user.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                                                    }`}>
                                                    {user.isActive ? "Actif" : "Inactif"}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleToggleStatus(user._id, user.isActive)}
                                                    className={`px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-sm ${user.isActive
                                                            ? "bg-white border border-red-200 text-red-600 hover:bg-red-50"
                                                            : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/30"
                                                        }`}
                                                >
                                                    {user.isActive ? "Désactiver" : "Activer"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 text-sm text-slate-500 flex justify-between items-center">
                        <span>Total: <strong>{users.length}</strong> utilisateur{users.length > 1 ? "s" : ""}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
