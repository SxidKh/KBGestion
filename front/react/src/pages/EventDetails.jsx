import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setIsLoggedIn(true);
        }

        const fetchEvent = async () => {
            try {
                const res = await axiosClient.get(`/restaurant/events/${id}`);
                setEvent(res.data);
            } catch (error) {
                console.error("Erreur chargement événement:", error);
                alert("Événement introuvable");
                navigate("/events");
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
            </div>
        );
    }

    if (!event) return null;

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className="relative h-[60vh] overflow-hidden">
                {event.image ? (
                    <>
                        <img
                            src={event.image}
                            alt={event.titre}
                            className="absolute inset-0 w-full h-full object-cover animate-pulse-slow"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                    </>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-900 to-fuchsia-900 animate-gradient-xy"></div>
                )}

                {/* Back Button */}
                <Link
                    to="/events"
                    className="absolute top-8 left-8 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white px-5 py-2.5 rounded-full shadow-lg transition-all duration-200 flex items-center gap-2 z-10 border border-white/20"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Retour aux événements
                </Link>

                {/* Event Title & Date */}
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 text-white z-10">
                    <div className="max-w-7xl mx-auto animate-fade-in-up">
                        <div className="inline-block bg-violet-600/80 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-sm font-bold mb-6 border border-violet-500/50 shadow-lg">
                            {formatDate(event.dateDebut)}
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">{event.titre}</h1>
                        <div className="flex flex-wrap gap-6 text-lg md:text-xl font-medium text-slate-200">
                            <div className="flex items-center gap-2">
                                <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{formatTime(event.dateDebut)} - {formatTime(event.dateFin)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                                <span>KBGestion Restaurant</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 -mt-20 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                            <h2 className="text-3xl font-bold text-slate-900 mb-6">À propos de l'événement</h2>
                            <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
                                {event.description}
                            </p>
                        </div>

                        {/* Additional Info */}
                        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                            <h3 className="text-2xl font-bold text-slate-900 mb-8">Détails pratiques</h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="flex items-start gap-4">
                                    <div className="bg-violet-100 p-4 rounded-2xl">
                                        <svg className="w-8 h-8 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-lg mb-1">Date et heure</h4>
                                        <p className="text-slate-500">
                                            {formatDate(event.dateDebut)}<br />
                                            De {formatTime(event.dateDebut)} à {formatTime(event.dateFin)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="bg-fuchsia-100 p-4 rounded-2xl">
                                        <svg className="w-8 h-8 text-fuchsia-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-lg mb-1">Tarif</h4>
                                        <p className="text-slate-500">
                                            {event.prixParPersonne > 0
                                                ? `${event.prixParPersonne} € par personne`
                                                : "Entrée gratuite"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Reservation Card */}
                    <div className="lg:col-span-1 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                        <div className="bg-white rounded-3xl shadow-xl p-8 sticky top-24 border border-slate-100">
                            <div className="text-center mb-8">
                                <div className="inline-block bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white px-8 py-4 rounded-2xl text-3xl font-bold mb-2 shadow-lg shadow-violet-500/30">
                                    {event.prixParPersonne > 0 ? `${event.prixParPersonne} €` : "Gratuit"}
                                </div>
                                <p className="text-slate-400 font-medium">par personne</p>
                            </div>

                            {isLoggedIn ? (
                                <Link
                                    to={`/reservations/event/${event._id}`}
                                    className="block w-full bg-slate-900 hover:bg-slate-800 text-white text-center font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                >
                                    Réserver maintenant
                                </Link>
                            ) : (
                                <div className="space-y-4">
                                    <Link
                                        to="/login"
                                        className="block w-full bg-slate-900 hover:bg-slate-800 text-white text-center font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                    >
                                        Se connecter pour réserver
                                    </Link>
                                    <p className="text-center text-sm text-slate-500">
                                        Pas encore de compte ?{" "}
                                        <Link to="/register" className="text-violet-600 hover:text-violet-700 font-bold hover:underline">
                                            S'inscrire
                                        </Link>
                                    </p>
                                </div>
                            )}

                            <div className="mt-8 pt-8 border-t border-slate-100 space-y-3">
                                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <span>Confirmation instantanée</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    </div>
                                    <span>Paiement sécurisé</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
