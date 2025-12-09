import { useState } from "react";
import axiosClient from "../../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function AddMenu() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        nom: "",
        description: "",
        prix: "",
        categorie: "plat",
        disponible: true,
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const fd = new FormData();
        fd.append("nom", form.nom);
        fd.append("description", form.description);
        fd.append("prix", form.prix);
        fd.append("categorie", form.categorie);
        fd.append("disponible", form.disponible);
        if (image) {
            fd.append("image", image);
        }

        try {
            await axiosClient.post("/restaurant/menu", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            alert("Plat ajouté avec succès !");
            navigate("/menu");
        } catch (error) {
            console.error("Erreur ajout menu:", error);
            alert("Erreur lors de l'ajout du plat.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                        Ajouter un <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Plat</span>
                    </h1>
                    <p className="mt-2 text-slate-500">Enrichissez la carte avec de nouvelles saveurs.</p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">

                        {/* Image Upload */}
                        <div className="flex justify-center">
                            <div className="relative group w-full max-w-md aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:border-violet-500 hover:bg-violet-50 transition-all overflow-hidden">
                                {preview ? (
                                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center p-6">
                                        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl text-slate-400 group-hover:bg-white group-hover:text-violet-600 transition-colors">
                                            📷
                                        </div>
                                        <p className="text-sm font-bold text-slate-600">Cliquez pour ajouter une photo</p>
                                        <p className="text-xs text-slate-400 mt-1">PNG, JPG jusqu'à 5MB</p>
                                    </div>
                                )}
                                <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700">Nom du plat</label>
                                <input
                                    type="text"
                                    name="nom"
                                    value={form.nom}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                    placeholder="Ex: Filet Mignon"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700">Prix (€)</label>
                                <input
                                    type="number"
                                    name="prix"
                                    value={form.prix}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                                    placeholder="0.00"
                                    step="0.01"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Catégorie</label>
                            <div className="grid grid-cols-4 gap-2">
                                {['entrée', 'plat', 'dessert', 'boisson'].map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setForm({ ...form, categorie: cat })}
                                        className={`py-2 rounded-xl text-sm font-bold capitalize transition-all ${form.categorie === cat
                                                ? "bg-slate-900 text-white shadow-md"
                                                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all resize-none"
                                placeholder="Décrivez les ingrédients et les saveurs..."
                            />
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="disponible"
                                    id="disponible"
                                    checked={form.disponible}
                                    onChange={handleChange}
                                    className="absolute w-6 h-6 opacity-0 cursor-pointer"
                                />
                                <label
                                    htmlFor="disponible"
                                    className={`block overflow-hidden h-6 rounded-full cursor-pointer transition-colors ${form.disponible ? "bg-emerald-500" : "bg-slate-300"
                                        }`}
                                >
                                    <span
                                        className={`block h-6 w-6 bg-white rounded-full shadow transform transition-transform ${form.disponible ? "translate-x-6" : "translate-x-0"
                                            }`}
                                    />
                                </label>
                            </div>
                            <label htmlFor="disponible" className="text-sm font-bold text-slate-700 cursor-pointer">
                                Plat disponible immédiatement
                            </label>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl shadow-lg hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                            >
                                {loading ? "Ajout en cours..." : "Ajouter au Menu"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
