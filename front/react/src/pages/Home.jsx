import { Link } from "react-router-dom";

export default function Home() {
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className="relative bg-slate-900 text-white overflow-hidden">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1559339352-11d035aa65de?ixlib=rb-4.0.3&auto=format&fit=crop&w=1974&q=80"
                        alt="Restaurant ambiance"
                        className="w-full h-full object-cover opacity-30 scale-105 animate-pulse-slow"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
                </div>

                <div className="relative max-w-7xl mx-auto py-32 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center z-10">
                    <span className="inline-block py-1 px-3 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-300 text-sm font-semibold mb-6 backdrop-blur-sm animate-fade-in-up">
                        Bienvenue chez KBGestion
                    </span>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                        L'Excellence <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">Culinaire</span><br />
                        à portée de main
                    </h1>
                    <p className="text-xl md:text-2xl max-w-2xl mx-auto mb-12 text-slate-300 font-light animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        Une expérience gastronomique inoubliable, où chaque plat raconte une histoire et chaque moment devient un souvenir.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                        <Link
                            to="/menu"
                            className="bg-white text-slate-900 font-bold py-4 px-10 rounded-full shadow-xl hover:shadow-2xl hover:bg-violet-50 transition-all duration-300 transform hover:-translate-y-1"
                        >
                            Découvrir le Menu
                        </Link>
                        <Link
                            to="/reservations/new"
                            className="bg-violet-600/90 backdrop-blur-md border border-violet-500/50 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-violet-600 transition-all duration-300 transform hover:-translate-y-1"
                        >
                            Réserver une Table
                        </Link>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-7xl mx-auto py-24 px-4 sm:px-6 lg:px-8 -mt-20 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Feature 1 */}
                    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group">
                        <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-violet-600 transition-colors duration-300">
                            <span className="text-2xl group-hover:text-white transition-colors duration-300">🍽️</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Cuisine Raffinée</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Des ingrédients frais, locaux et de saison, sublimés par nos chefs passionnés pour une explosion de saveurs.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group">
                        <div className="w-14 h-14 bg-fuchsia-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-fuchsia-600 transition-colors duration-300">
                            <span className="text-2xl group-hover:text-white transition-colors duration-300">🎉</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Événements Uniques</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Concerts, soirées à thème et dégustations privées. Créez des souvenirs mémorables avec nous.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group">
                        <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors duration-300">
                            <span className="text-2xl group-hover:text-white transition-colors duration-300">📅</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Réservation Facile</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Réservez votre table ou vos places pour un événement en quelques clics, ou demandez à Gaston, notre assistant IA.
                        </p>
                    </div>

                </div>
            </div>

            {/* Previews Section */}
            <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 mb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                    {/* Image Side */}
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl opacity-30 group-hover:opacity-50 blur-lg transition duration-500"></div>
                        <img
                            src="https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                            alt="Plat signature"
                            className="relative rounded-2xl shadow-2xl w-full object-cover h-[500px] transform transition duration-500 group-hover:scale-[1.01]"
                        />
                        <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-6 rounded-xl shadow-lg">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-1">Notre Signature</p>
                                    <h4 className="text-lg font-bold text-slate-900">Le Filet Mignon aux Morilles</h4>
                                </div>
                                <span className="text-xl font-bold text-slate-900">32€</span>
                            </div>
                        </div>
                    </div>

                    {/* Text Side */}
                    <div className="pl-0 md:pl-10">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-6 leading-tight">
                            Une Carte qui <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Éveille les Sens</span>
                        </h2>
                        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                            Notre chef et sa brigade sélectionnent chaque matin les meilleurs produits du marché pour vous proposer une cuisine authentique et créative. Laissez-vous tenter par nos créations originales.
                        </p>

                        <div className="space-y-4 mb-10">
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-4">✓</div>
                                <span className="text-slate-700 font-medium">Produits frais et locaux</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-4">✓</div>
                                <span className="text-slate-700 font-medium">Options végétariennes et sans gluten</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-4">✓</div>
                                <span className="text-slate-700 font-medium">Carte des vins d'exception</span>
                            </div>
                        </div>

                        <Link to="/menu" className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-slate-900 hover:bg-slate-800 md:py-4 md:text-lg md:px-10 transition-all shadow-lg hover:shadow-xl">
                            Voir toute la carte
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}
