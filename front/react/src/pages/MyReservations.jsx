import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function MyReservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("active"); // active, history

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const res = await axiosClient.get("/restaurant/reservations/me");
            setReservations(res.data);
        } catch (error) {
            console.error("Erreur chargement réservations:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Voulez-vous vraiment annuler cette réservation ?")) return;
        try {
            await axiosClient.put(`/restaurant/reservations/${id}/cancel`);
            fetchReservations(); // Refresh list
        } catch (error) {
            console.error("Erreur annulation:", error);
            alert("Impossible d'annuler la réservation.");
        }
    };

    const activeReservations = reservations.filter(r => ["attente", "confirmee"].includes(r.statut));
    const historyReservations = reservations.filter(r => ["terminee", "annulee"].includes(r.statut));

    const displayedReservations = activeTab === "active" ? activeReservations : historyReservations;

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Mes <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Réservations</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Suivez vos réservations et commandes en temps réel.</p>
                </div>

                {/* Tabs */}
                <div className="flex justify-center mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 inline-flex">
                        <button
                            onClick={() => setActiveTab("active")}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === "active"
                                    ? "bg-slate-900 text-white shadow-md"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                }`}
                        >
                            En cours ({activeReservations.length})
                        </button>
                        <button
                            onClick={() => setActiveTab("history")}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === "history"
                                    ? "bg-slate-900 text-white shadow-md"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                }`}
                        >
                            Historique ({historyReservations.length})
                        </button>
                    </div>
                </div>

                <div className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {displayedReservations.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                            <div className="text-6xl mb-4">📅</div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Aucune réservation trouvée</h3>
                            <p className="text-slate-500">Vous n'avez pas de réservations dans cette catégorie.</p>
                        </div>
                    ) : (
                        displayedReservations.map((res) => (
                            <div key={res._id} className="bg-white rounded-3xl shadow-lg p-8 border border-slate-100 hover:shadow-xl transition-shadow relative overflow-hidden group">
                                {/* Status Stripe */}
                                <div className={`absolute left-0 top-0 bottom-0 w-2 ${res.statut === 'attente' ? 'bg-amber-400' :
                                        res.statut === 'confirmee' ? 'bg-emerald-500' :
                                            res.statut === 'annulee' ? 'bg-red-500' :
                                                'bg-slate-300'
                                    }`}></div>

                                <div className="flex flex-col md:flex-row justify-between items-start gap-6 pl-4">
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-3 mb-4">
                                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${res.type === 'table' ? 'bg-violet-100 text-violet-700' :
                                                    res.type === 'pickup' ? 'bg-fuchsia-100 text-fuchsia-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                {res.type === 'table' ? '🍽️ Table' : res.type === 'pickup' ? '🛍️ Emporter' : '🎉 Événement'}
                                            </span>
                                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${res.statut === 'attente' ? 'bg-amber-100 text-amber-700' :
                                                    res.statut === 'confirmee' ? 'bg-emerald-100 text-emerald-700' :
                                                        res.statut === 'annulee' ? 'bg-red-100 text-red-700' :
                                                            'bg-slate-100 text-slate-600'
                                                }`}>
                                                {res.statut}
                                            </span>
                                            <span className="text-xs text-slate-400 font-medium ml-auto md:ml-0">
                                                Réservé le {new Date(res.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {res.type === "table" && (
                                                <>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Date & Heure</p>
                                                        <p className="text-slate-900 font-semibold text-lg">
                                                            {new Date(res.date).toLocaleDateString()}
                                                        </p>
                                                        <p className="text-slate-600">
                                                            {res.heureDebut} - {res.heureFin}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Détails</p>
                                                        <p className="text-slate-900 font-medium">
                                                            {res.tableId ? `Table ${res.tableId.numero}` : "Placement libre"}
                                                        </p>
                                                        <p className="text-slate-600">
                                                            {res.nombrePersonnes} personne{res.nombrePersonnes > 1 ? 's' : ''}
                                                        </p>
                                                    </div>
                                                </>
                                            )}
                                            {res.type === "pickup" && (
                                                <>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Retrait</p>
                                                        <p className="text-slate-900 font-semibold text-lg">
                                                            {new Date(res.datePickup).toLocaleDateString()}
                                                        </p>
                                                        <p className="text-slate-600">
                                                            à {res.heurePickup}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Commande</p>
                                                        <ul className="space-y-1">
                                                            {res.itemsCommandes.map((item, idx) => (
                                                                <li key={idx} className="text-slate-700 text-sm flex items-center gap-2">
                                                                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-xs font-bold">{item.quantite}x</span>
                                                                    {item.itemId ? item.itemId.nom : "Article supprimé"}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </>
                                            )}
                                            {res.type === "event" && (
                                                <>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Événement</p>
                                                        <p className="text-slate-900 font-semibold text-lg">
                                                            {res.eventId ? res.eventId.titre : "Événement inconnu"}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Détails</p>
                                                        <p className="text-slate-900 font-medium">
                                                            {new Date(res.date).toLocaleDateString()}
                                                        </p>
                                                        <p className="text-slate-600">
                                                            {res.nombrePersonnes} personne{res.nombrePersonnes > 1 ? 's' : ''}
                                                        </p>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {activeTab === "active" && (
                                        <button
                                            onClick={() => handleCancel(res._id)}
                                            className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors text-sm font-bold shadow-sm"
                                        >
                                            Annuler
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
