import { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";
import { useNavigate, useParams } from "react-router-dom";

export default function EditTable() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        numero: "",
        capacite: "",
        description: "",
        active: true,
    });

    useEffect(() => {
        const fetchTable = async () => {
            try {
                const res = await axiosClient.get(`/restaurant/tables/${id}`);
                setForm(res.data);
            } catch (error) {
                console.error("Erreur chargement table:", error);
                alert("Impossible de charger la table.");
                navigate("/tables");
            } finally {
                setLoading(false);
            }
        };
        fetchTable();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await axiosClient.put(`/restaurant/tables/${id}`, form);
            alert("Table modifiée avec succès !");
            navigate("/tables");
        } catch (error) {
            console.error("Erreur modification table:", error);
            alert("Erreur lors de la modification de la table.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Modifier la <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Table</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Mettez à jour la configuration de la table.</p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">

                        <div className="flex justify-center mb-8">
                            <div className="w-24 h-24 bg-violet-50 rounded-full flex items-center justify-center text-5xl text-violet-600 shadow-inner">
                                🪑
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700">Numéro de la table</label>
                                <input
                                    type="number"
                                    name="numero"
                                    value={form.numero}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all text-center text-lg font-bold"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700">Capacité (personnes)</label>
                                <input
                                    type="number"
                                    name="capacite"
                                    value={form.capacite}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all text-center text-lg font-bold"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Description (facultatif)</label>
                            <input
                                type="text"
                                name="description"
                                value={form.description || ""}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                            />
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="active"
                                    id="active"
                                    checked={form.active}
                                    onChange={handleChange}
                                    className="absolute w-6 h-6 opacity-0 cursor-pointer"
                                />
                                <label
                                    htmlFor="active"
                                    className={`block overflow-hidden h-6 rounded-full cursor-pointer transition-colors ${form.active ? "bg-emerald-500" : "bg-slate-300"
                                        }`}
                                >
                                    <span
                                        className={`block h-6 w-6 bg-white rounded-full shadow transform transition-transform ${form.active ? "translate-x-6" : "translate-x-0"
                                            }`}
                                    />
                                </label>
                            </div>
                            <label htmlFor="active" className="text-sm font-bold text-slate-700 cursor-pointer">
                                Table active et réservable
                            </label>
                        </div>

                        <div className="pt-4 flex gap-4">
                            <button
                                type="button"
                                onClick={() => navigate("/tables")}
                                className="flex-1 py-4 px-6 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all duration-200 text-lg"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-[2] py-4 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl shadow-lg hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                            >
                                {submitting ? "Modification..." : "Enregistrer les modifications"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
