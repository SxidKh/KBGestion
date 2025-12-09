import { useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate, useParams } from "react-router-dom";

export default function EventReservation() {
    const navigate = useNavigate();
    const { eventId } = useParams();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [event, setEvent] = useState(null);
    const [tables, setTables] = useState([]);

    const [formData, setFormData] = useState({
        nombrePersonnes: 2,
        tableId: "", // Optional
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eventRes, tablesRes] = await Promise.all([
                    axiosClient.get(`/restaurant/events/${eventId}`),
                    axiosClient.get("/restaurant/tables")
                ]);
                setEvent(eventRes.data);
                setTables(tablesRes.data.filter(t => t.active));
            } catch (error) {
                console.error("Erreur chargement données:", error);
                alert("Impossible de charger l'événement.");
                navigate("/events");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [eventId, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const payload = {
                type: "event",
                eventId: eventId,
                date: new Date(event.dateDebut).toISOString().split('T')[0],
                heureDebut: new Date(event.dateDebut).toTimeString().slice(0, 5),
                heureFin: new Date(event.dateFin).toTimeString().slice(0, 5),
                nombrePersonnes: Number(formData.nombrePersonnes),
            };

            // Optional table reservation
            if (formData.tableId) {
                payload.tableId = formData.tableId;
            }

            await axiosClient.post("/restaurant/reservations", payload);
            alert("Réservation pour l'événement créée avec succès !");
            navigate("/reservations/me");
        } catch (error) {
            console.error("Erreur création réservation:", error);
            alert(error.response?.data?.message || "Erreur lors de la réservation.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
        </div>
    );

    if (!event) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">Événement introuvable</h2>
                <button onClick={() => navigate("/events")} className="mt-4 text-violet-600 hover:underline">Retour aux événements</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Réserver pour <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">l'Événement</span>
                    </h1>
                </div>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    {/* Event Summary */}
                    <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/20 rounded-full blur-[80px] -mr-16 -mt-16"></div>
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold mb-2">{event.titre}</h2>
                            <p className="text-slate-300 mb-6 line-clamp-2">{event.description}</p>
                            <div className="flex flex-wrap gap-6 text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    <span className="bg-white/10 p-1.5 rounded-lg">📅</span>
                                    {new Date(event.dateDebut).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="bg-white/10 p-1.5 rounded-lg">🕒</span>
                                    {new Date(event.dateDebut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.dateFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="bg-white/10 p-1.5 rounded-lg">💶</span>
                                    {event.prixParPersonne > 0 ? `${event.prixParPersonne} € / pers` : "Gratuit"}
                                </div>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Nombre de personnes</label>
                            <input
                                type="number"
                                name="nombrePersonnes"
                                value={formData.nombrePersonnes}
                                onChange={handleChange}
                                min="1"
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">
                                Réserver une table spécifique <span className="text-slate-400 font-normal">(optionnel)</span>
                            </label>
                            <div className="relative">
                                <select
                                    name="tableId"
                                    value={formData.tableId}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 appearance-none transition-all"
                                >
                                    <option value="">Aucune table spécifique (Placement libre)</option>
                                    {tables.map(t => (
                                        <option key={t._id} value={t._id}>
                                            Table {t.numero} ({t.capacite} pers.) {t.description && `- ${t.description}`}
                                        </option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 pl-1">
                                Si vous ne sélectionnez pas de table, une place sera réservée pour votre groupe.
                            </p>
                        </div>

                        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
                            <svg className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <p className="text-sm text-amber-800">
                                <strong>Note :</strong> Votre réservation sera en attente de confirmation par l'administrateur. Vous recevrez une notification une fois validée.
                            </p>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => navigate("/events")}
                                className="flex-1 py-3.5 px-6 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-[2] py-3.5 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl shadow-lg hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? "Traitement..." : "Confirmer la réservation"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
