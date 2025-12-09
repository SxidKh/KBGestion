import { useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function CreateReservation() {
    const navigate = useNavigate();
    const [type, setType] = useState("table"); // table, pickup
    const [loading, setLoading] = useState(false);

    // Data for selection
    const [tables, setTables] = useState([]);
    const [menuItems, setMenuItems] = useState([]);

    // Form states
    const [formData, setFormData] = useState({
        tableId: "",
        date: "",
        heureDebut: "",
        heureFin: "",
        nombrePersonnes: 2,
        datePickup: "",
        heurePickup: "",
        itemsCommandes: [] // { itemId, quantite }
    });

    // Cart for pickup
    const [cart, setCart] = useState({}); // { itemId: quantity }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resTables, resMenu] = await Promise.all([
                    axiosClient.get("/restaurant/tables"),
                    axiosClient.get("/restaurant/menu")
                ]);
                setTables(resTables.data.filter(t => t.active));
                setMenuItems(resMenu.data.filter(m => m.disponible));
            } catch (error) {
                console.error("Erreur chargement données:", error);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCartChange = (itemId, delta) => {
        setCart(prev => {
            const newQty = (prev[itemId] || 0) + delta;
            if (newQty <= 0) {
                const { [itemId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [itemId]: newQty };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = { type };

            if (type === "table") {
                payload.tableId = formData.tableId;
                payload.date = formData.date;
                payload.heureDebut = formData.heureDebut;
                payload.heureFin = formData.heureFin;
                payload.nombrePersonnes = Number(formData.nombrePersonnes);
            } else if (type === "pickup") {
                payload.datePickup = formData.datePickup;
                payload.heurePickup = formData.heurePickup;
                payload.itemsCommandes = Object.entries(cart).map(([itemId, quantite]) => ({
                    itemId,
                    quantite
                }));

                if (payload.itemsCommandes.length === 0) {
                    alert("Veuillez sélectionner au moins un article.");
                    setLoading(false);
                    return;
                }
            }

            await axiosClient.post("/restaurant/reservations", payload);
            alert("Réservation créée avec succès !");
            navigate("/reservations/me");
        } catch (error) {
            console.error("Erreur création réservation:", error);
            alert(error.response?.data?.message || "Erreur lors de la réservation.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Nouvelle <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Réservation</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Réservez une table ou commandez à emporter.</p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    {/* Toggle Buttons */}
                    <div className="flex border-b border-slate-100">
                        <button
                            type="button"
                            onClick={() => setType("table")}
                            className={`flex-1 py-6 text-center font-bold text-lg transition-all ${type === "table"
                                    ? "bg-slate-900 text-white"
                                    : "bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                        >
                            <span className="mr-2">🍽️</span> Réserver une Table
                        </button>
                        <button
                            type="button"
                            onClick={() => setType("pickup")}
                            className={`flex-1 py-6 text-center font-bold text-lg transition-all ${type === "pickup"
                                    ? "bg-slate-900 text-white"
                                    : "bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                        >
                            <span className="mr-2">🛍️</span> Commande à Emporter
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 md:p-12">
                        {type === "table" && (
                            <div className="space-y-8 animate-fade-in-up">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Choisir une table</label>
                                    <div className="relative">
                                        <select
                                            name="tableId"
                                            value={formData.tableId}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 appearance-none transition-all"
                                        >
                                            <option value="">-- Sélectionner une table --</option>
                                            {tables.map(t => (
                                                <option key={t._id} value={t._id}>
                                                    Table {t.numero} ({t.capacite} pers.) - {t.description}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-slate-700">Date</label>
                                        <input
                                            type="date"
                                            name="date"
                                            value={formData.date}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-slate-700">Heure début</label>
                                        <input
                                            type="time"
                                            name="heureDebut"
                                            value={formData.heureDebut}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-slate-700">Heure fin</label>
                                        <input
                                            type="time"
                                            name="heureFin"
                                            value={formData.heureFin}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                        />
                                    </div>
                                </div>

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
                            </div>
                        )}

                        {type === "pickup" && (
                            <div className="space-y-10 animate-fade-in-up">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-slate-700">Date de retrait</label>
                                        <input
                                            type="date"
                                            name="datePickup"
                                            value={formData.datePickup}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-slate-700">Heure de retrait</label>
                                        <input
                                            type="time"
                                            name="heurePickup"
                                            value={formData.heurePickup}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                        <span className="bg-violet-100 text-violet-600 p-2 rounded-lg text-sm">MENU</span>
                                        Sélectionnez vos plats
                                    </h3>
                                    <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                        {menuItems.map(item => (
                                            <div key={item._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-violet-200 transition-all">
                                                <div className="flex items-center space-x-4">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.nom} className="w-16 h-16 object-cover rounded-xl shadow-sm" />
                                                    ) : (
                                                        <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center text-2xl">🍽️</div>
                                                    )}
                                                    <div>
                                                        <p className="font-bold text-slate-900">{item.nom}</p>
                                                        <p className="text-sm text-violet-600 font-semibold">{item.prix} €</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-3 bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCartChange(item._id, -1)}
                                                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="font-bold w-6 text-center text-slate-900">{cart[item._id] || 0}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCartChange(item._id, 1)}
                                                        className="w-8 h-8 rounded-lg bg-violet-100 hover:bg-violet-200 flex items-center justify-center text-violet-700 transition-colors"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-10 pt-6 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl shadow-lg hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Traitement en cours...
                                    </span>
                                ) : (
                                    "Confirmer la réservation"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
