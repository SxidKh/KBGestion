import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Link } from "react-router-dom";

export default function Tables() {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const user = JSON.parse(atob(token.split('.')[1]));
                if (user.role === "admin") setIsAdmin(true);
            } catch (e) {
                console.error("Erreur décodage token", e);
            }
        }

        const fetchTables = async () => {
            try {
                const res = await axiosClient.get("/restaurant/tables");
                setTables(res.data);
            } catch (error) {
                console.error("Erreur chargement tables:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTables();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette table ?")) return;
        try {
            await axiosClient.delete(`/restaurant/tables/${id}`);
            setTables(tables.filter(table => table._id !== id));
        } catch (error) {
            console.error("Erreur suppression:", error);
            alert("Erreur lors de la suppression.");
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
                <div className="text-center mb-16 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                        Nos <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Tables</span>
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Découvrez l'agencement de notre salle et choisissez l'emplacement idéal pour votre repas.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {tables.map((table, index) => (
                        <div
                            key={table._id}
                            className={`group relative bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 animate-fade-in-up`}
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            {/* Status Indicator */}
                            <div className={`absolute top-4 right-4 w-3 h-3 rounded-full ${table.active ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"}`}></div>

                            <div className="p-8 flex flex-col items-center text-center">
                                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-6 shadow-inner ${table.active ? "bg-violet-50 text-violet-600" : "bg-slate-100 text-slate-400"}`}>
                                    🪑
                                </div>

                                <h3 className="text-2xl font-bold text-slate-900 mb-2">Table {table.numero}</h3>

                                <div className="flex items-center gap-2 text-slate-600 font-medium mb-4">
                                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                    {table.capacite} Personnes
                                </div>

                                {table.description && (
                                    <p className="text-sm text-slate-500 italic mb-6 line-clamp-2">
                                        "{table.description}"
                                    </p>
                                )}

                                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${table.active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                                    {table.active ? "Disponible" : "Indisponible"}
                                </div>

                                {isAdmin && (
                                    <div className="absolute inset-x-0 bottom-0 p-4 bg-white/90 backdrop-blur-sm border-t border-slate-100 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex gap-2">
                                        <Link
                                            to={`/admin/edit-table/${table._id}`}
                                            className="flex-1 py-2 bg-amber-100 text-amber-700 rounded-xl font-bold text-sm hover:bg-amber-200 transition-colors text-center"
                                        >
                                            Modifier
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(table._id)}
                                            className="flex-1 py-2 bg-red-100 text-red-700 rounded-xl font-bold text-sm hover:bg-red-200 transition-colors"
                                        >
                                            Supprimer
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {tables.length === 0 && (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4 opacity-20">🪑</div>
                        <p className="text-xl text-slate-500 font-medium">Aucune table configurée pour le moment.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
