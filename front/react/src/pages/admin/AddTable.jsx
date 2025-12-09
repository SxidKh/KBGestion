import { useState } from "react";
import axiosClient from "../../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function AddTable() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        numero: "",
        capacite: "",
        description: "",
        active: true,
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axiosClient.post("/restaurant/tables", form);
            alert("Table ajoutée avec succès !");
            navigate("/tables");
        } catch (error) {
            console.error("Erreur ajout table:", error);
            alert("Erreur lors de l'ajout de la table.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Ajouter une <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Table</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Configurez la disposition de votre salle.</p>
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
                                    placeholder="#"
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
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Description (facultatif)</label>
                            <input
                                type="text"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                placeholder="Ex: Près de la fenêtre, Table ronde..."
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

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl shadow-lg hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                            >
                                {loading ? "Ajout en cours..." : "Ajouter la Table"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
