import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AdminReservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const res = await axiosClient.get("/restaurant/reservations");
            setReservations(res.data);
        } catch (error) {
            console.error("Erreur chargement réservations:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await axiosClient.put(`/restaurant/reservations/${id}/status`, { statut: newStatus });
            fetchReservations();
            // alert("Statut mis à jour avec succès !"); // Removed alert for smoother UX
        } catch (error) {
            console.error("Erreur mise à jour statut:", error);
            alert("Erreur lors de la mise à jour du statut.");
        }
    };

    const filteredReservations = filter === "all"
        ? reservations
        : reservations.filter(r => r.statut === filter);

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
                        Gestion des <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Réservations</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Supervisez et gérez toutes les réservations du restaurant.</p>
                </div>

                {/* Filters */}
                <div className="flex justify-center mb-10 overflow-x-auto pb-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 inline-flex whitespace-nowrap">
                        {[
                            { id: 'all', label: 'Toutes', count: reservations.length },
                            { id: 'attente', label: 'En attente', count: reservations.filter(r => r.statut === "attente").length },
                            { id: 'confirmee', label: 'Confirmées', count: reservations.filter(r => r.statut === "confirmee").length },
                            { id: 'terminee', label: 'Terminées', count: reservations.filter(r => r.statut === "terminee").length },
                            { id: 'annulee', label: 'Annulées', count: reservations.filter(r => r.statut === "annulee").length },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setFilter(tab.id)}
                                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${filter === tab.id
                                        ? "bg-slate-900 text-white shadow-md"
                                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                    }`}
                            >
                                {tab.label}
                                <span className={`px-1.5 py-0.5 rounded-md text-xs ${filter === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                                    }`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {filteredReservations.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                            <div className="text-6xl mb-4 opacity-20">📭</div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Aucune réservation</h3>
                            <p className="text-slate-500">Aucune réservation ne correspond à ce filtre.</p>
                        </div>
                    ) : (
                        filteredReservations.map((res) => (
                            <div key={res._id} className="bg-white rounded-3xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow relative overflow-hidden">
                                {/* Status Stripe */}
                                <div className={`absolute left-0 top-0 bottom-0 w-2 ${res.statut === 'attente' ? 'bg-amber-400' :
                                        res.statut === 'confirmee' ? 'bg-emerald-500' :
                                            res.statut === 'annulee' ? 'bg-red-500' :
                                                'bg-slate-300'
                                    }`}></div>

                                <div className="flex flex-col lg:flex-row justify-between items-start gap-6 pl-4">
                                    <div className="flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-3 mb-4">
                                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${res.type === 'table' ? 'bg-violet-100 text-violet-700' :
                                                    res.type === 'pickup' ? 'bg-fuchsia-100 text-fuchsia-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                {res.type === 'table' ? '🍽️ Table' : res.type === 'pickup' ? '🛍️ Emporter' : '🎉 Événement'}
                                            </span>
                                            <span className="text-xs text-slate-400 font-medium font-mono">
                                                ID: {res._id.slice(-6)}
                                            </span>
                                            <span className="text-xs text-slate-400 font-medium ml-auto lg:ml-0">
                                                {new Date(res.createdAt).toLocaleString()}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">👤</div>
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Client</p>
                                                        <p className="text-slate-900 font-medium text-sm truncate max-w-[200px]" title={res.userId}>
                                                            {res.userId}
                                                        </p>
                                                    </div>
                                                </div>

                                                {res.type === "table" && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-violet-50 flex items-center justify-center text-violet-500">📅</div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-400 uppercase">Réservation</p>
                                                            <p className="text-slate-900 font-medium">
                                                                {new Date(res.date).toLocaleDateString()} • {res.heureDebut} - {res.heureFin}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {res.tableId ? `Table ${res.tableId.numero}` : "Placement libre"} • {res.nombrePersonnes} pers.
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {res.type === "pickup" && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-fuchsia-50 flex items-center justify-center text-fuchsia-500">🛍️</div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-400 uppercase">Retrait</p>
                                                            <p className="text-slate-900 font-medium">
                                                                {new Date(res.datePickup).toLocaleDateString()} à {res.heurePickup}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {res.type === "event" && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">🎉</div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-400 uppercase">Événement</p>
                                                            <p className="text-slate-900 font-medium">
                                                                {res.eventId ? res.eventId.titre : "Inconnu"}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {new Date(res.date).toLocaleDateString()} • {res.nombrePersonnes} pers.
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {res.type === "pickup" && (
                                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">Commande</p>
                                                    <ul className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                                                        {res.itemsCommandes.map((item, idx) => (
                                                            <li key={idx} className="text-slate-700 text-sm flex items-center gap-2">
                                                                <span className="bg-white border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-xs font-bold">{item.quantite}x</span>
                                                                <span className="truncate">{item.itemId ? item.itemId.nom : "Article supprimé"}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="w-full lg:w-auto flex flex-col gap-2 min-w-[200px]">
                                        <label className="text-xs font-bold text-slate-400 uppercase">Action Rapide</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                onClick={() => handleStatusChange(res._id, "confirmee")}
                                                disabled={res.statut === "confirmee"}
                                                className={`px-3 py-2 rounded-lg text-sm font-bold transition-colors ${res.statut === "confirmee"
                                                        ? "bg-emerald-100 text-emerald-700 opacity-50 cursor-not-allowed"
                                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                                                    }`}
                                            >
                                                Confirmer
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(res._id, "terminee")}
                                                disabled={res.statut === "terminee"}
                                                className={`px-3 py-2 rounded-lg text-sm font-bold transition-colors ${res.statut === "terminee"
                                                        ? "bg-slate-200 text-slate-500 opacity-50 cursor-not-allowed"
                                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                                                    }`}
                                            >
                                                Terminer
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(res._id, "annulee")}
                                                disabled={res.statut === "annulee"}
                                                className={`px-3 py-2 rounded-lg text-sm font-bold transition-colors col-span-2 ${res.statut === "annulee"
                                                        ? "bg-red-100 text-red-700 opacity-50 cursor-not-allowed"
                                                        : "bg-white text-red-600 hover:bg-red-50 border border-red-200"
                                                    }`}
                                            >
                                                Annuler
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
