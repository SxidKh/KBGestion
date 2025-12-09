import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function Events() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setIsLoggedIn(true);
            try {
                const user = JSON.parse(atob(token.split('.')[1]));
                if (user.role === "admin") setIsAdmin(true);
            } catch (e) {
                console.error("Erreur décodage token", e);
            }
        }

        const fetchEvents = async () => {
            try {
                const res = await axiosClient.get("/restaurant/events");
                setEvents(res.data);
            } catch (error) {
                console.error("Erreur chargement événements:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) return;
        try {
            await axiosClient.delete(`/restaurant/events/${id}`);
            setEvents(events.filter(event => event._id !== id));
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
                    <span className="text-violet-600 font-semibold tracking-wider uppercase text-sm">Vivez l'expérience</span>
                    <h1 className="mt-2 text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                        Événements <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">à Venir</span>
                    </h1>
                    <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto">
                        Des moments uniques à partager. Réservez votre place dès maintenant.
                    </p>
                </div>

                <div className="space-y-12">
                    {events.map((event, index) => (
                        <div
                            key={event._id}
                            className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-100 animate-fade-in-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flex flex-col lg:flex-row h-full">
                                {/* Image Section */}
                                <div className="lg:w-2/5 relative min-h-[300px] lg:min-h-full overflow-hidden group">
                                    {event.image ? (
                                        <img
                                            src={event.image}
                                            alt={event.titre}
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
                                            <span className="text-6xl">🎉</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent lg:bg-gradient-to-r"></div>

                                    {/* Date Badge */}
                                    <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md rounded-2xl p-4 text-center shadow-lg min-w-[80px]">
                                        <div className="text-3xl font-bold text-slate-900 leading-none">{new Date(event.dateDebut).getDate()}</div>
                                        <div className="text-xs font-bold text-violet-600 uppercase tracking-wider mt-1">{new Date(event.dateDebut).toLocaleString('default', { month: 'short' })}</div>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="lg:w-3/5 p-8 lg:p-12 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <h2 className="text-3xl font-bold text-slate-900 group-hover:text-violet-600 transition-colors">
                                                <Link to={`/events/${event._id}`}>{event.titre}</Link>
                                            </h2>
                                            {event.prixParPersonne > 0 ? (
                                                <span className="bg-violet-50 text-violet-700 px-4 py-1.5 rounded-full font-bold text-sm border border-violet-100">
                                                    {event.prixParPersonne} € / pers
                                                </span>
                                            ) : (
                                                <span className="bg-green-50 text-green-700 px-4 py-1.5 rounded-full font-bold text-sm border border-green-100">
                                                    Gratuit
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-6 mb-6 text-slate-500">
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 mr-2 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                                <span className="font-medium">
                                                    {new Date(event.dateDebut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.dateFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 mr-2 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                                <span className="font-medium">KBGestion Restaurant</span>
                                            </div>
                                        </div>

                                        <p className="text-slate-600 text-lg leading-relaxed mb-8 line-clamp-3">
                                            {event.description}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 mt-auto">
                                        <Link
                                            to={`/events/${event._id}`}
                                            className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                                        >
                                            Voir les détails
                                        </Link>

                                        {isLoggedIn && !isAdmin && (
                                            <Link
                                                to={`/reservations/event/${event._id}`}
                                                className="px-8 py-3 bg-white text-violet-600 border-2 border-violet-600 font-bold rounded-xl hover:bg-violet-50 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
                                            >
                                                Réserver
                                            </Link>
                                        )}

                                        {isAdmin && (
                                            <div className="flex gap-3 ml-auto">
                                                <Link
                                                    to={`/admin/edit-event/${event._id}`}
                                                    className="px-4 py-2 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-colors font-medium text-sm"
                                                >
                                                    Modifier
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(event._id)}
                                                    className="px-4 py-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors font-medium text-sm"
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {events.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100 animate-fade-in-up">
                        <div className="text-6xl mb-4">📅</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Aucun événement prévu</h3>
                        <p className="text-slate-500">Revenez bientôt pour découvrir nos prochaines soirées !</p>
                    </div>
                )}
            </div>
        </div>
    );
}
