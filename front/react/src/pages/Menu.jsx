import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Link } from "react-router-dom";

export default function Menu() {
    const [menuItems, setMenuItems] = useState([]);
    const [filteredItems, setFilteredItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("Tous");
    const [isAdmin, setIsAdmin] = useState(false);

    const categories = ["Tous", "Entrée", "Plat", "Dessert", "Boisson"];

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

        const fetchMenu = async () => {
            try {
                const res = await axiosClient.get("/restaurant/menu");
                setMenuItems(res.data);
                setFilteredItems(res.data);
            } catch (error) {
                console.error("Erreur chargement menu:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, []);

    useEffect(() => {
        if (activeCategory === "Tous") {
            setFilteredItems(menuItems);
        } else {
            setFilteredItems(menuItems.filter(item => item.categorie === activeCategory));
        }
    }, [activeCategory, menuItems]);

    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce plat ?")) return;
        try {
            await axiosClient.delete(`/restaurant/menu/${id}`);
            const updatedMenu = menuItems.filter(item => item._id !== id);
            setMenuItems(updatedMenu);
            if (activeCategory === "Tous") {
                setFilteredItems(updatedMenu);
            } else {
                setFilteredItems(updatedMenu.filter(item => item.categorie === activeCategory));
            }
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
                    <span className="text-violet-600 font-semibold tracking-wider uppercase text-sm">Découvrez nos saveurs</span>
                    <h2 className="mt-2 text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                        Notre <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Carte</span>
                    </h2>
                    <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto">
                        Une sélection de plats raffinés préparés avec passion par nos chefs.
                    </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap justify-center gap-4 mb-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 transform hover:-translate-y-1 shadow-sm ${activeCategory === cat
                                    ? "bg-slate-900 text-white shadow-lg ring-2 ring-slate-900 ring-offset-2"
                                    : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {filteredItems.map((item) => (
                        <div key={item._id} className="group bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-slate-100 flex flex-col h-full">
                            <div className="relative h-64 overflow-hidden">
                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt={item.nom}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                                        <span className="text-4xl">🍽️</span>
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-lg">
                                    <span className="text-slate-900 font-bold">{item.prix} €</span>
                                </div>
                                {!item.disponible && (
                                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
                                        <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold transform -rotate-12 shadow-xl border-2 border-white">Épuisé</span>
                                    </div>
                                )}
                            </div>

                            <div className="p-8 flex flex-col flex-grow">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-1 block">{item.categorie}</span>
                                        <h3 className="text-2xl font-bold text-slate-900 group-hover:text-violet-600 transition-colors">{item.nom}</h3>
                                    </div>
                                </div>

                                <p className="text-slate-500 mb-6 flex-grow leading-relaxed">{item.description}</p>

                                {isAdmin && (
                                    <div className="flex justify-end space-x-3 pt-6 border-t border-slate-100 mt-auto">
                                        <Link
                                            to={`/admin/edit-menu/${item._id}`}
                                            className="px-4 py-2 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-colors font-medium text-sm"
                                        >
                                            Modifier
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="px-4 py-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors font-medium text-sm"
                                        >
                                            Supprimer
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {filteredItems.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100 animate-fade-in-up">
                        <div className="text-6xl mb-4">🥗</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Aucun plat trouvé</h3>
                        <p className="text-slate-500">Essayez de changer de catégorie ou revenez plus tard.</p>
                    </div>
                )}
            </div>
        </div>
    );
}