import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const adminMenuRef = useRef(null);

    const parseJwt = (token) => {
        try {
            return JSON.parse(atob(token.split('.')[1]));
        } catch (e) {
            return null;
        }
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleStorageChange = () => {
            const storedToken = localStorage.getItem("token");
            setToken(storedToken);
            if (storedToken) setUser(parseJwt(storedToken));
            else setUser(null);
        };

        window.addEventListener("storage", handleStorageChange);
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
        if (storedToken) setUser(parseJwt(storedToken));
        else setUser(null);

        return () => window.removeEventListener("storage", handleStorageChange);
    }, [location]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (adminMenuRef.current && !adminMenuRef.current.contains(event.target)) {
                setIsAdminMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [adminMenuRef]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        navigate("/login");
    };

    const isActive = (path) => location.pathname === path
        ? "text-violet-600 font-bold bg-violet-50"
        : "text-slate-600 hover:text-violet-600 hover:bg-slate-50";

    const isAdmin = user && user.role === "admin";

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg py-2' : 'bg-white/50 backdrop-blur-sm py-4'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <Link to="/" className="flex items-center group">
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mr-3 shadow-lg transform group-hover:rotate-12 transition-transform duration-300">
                            KB
                        </div>
                        <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 tracking-tight">
                            KBGestion
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-1">
                        <Link to="/" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive("/")}`}>Accueil</Link>
                        <Link to="/menu" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive("/menu")}`}>Menu</Link>
                        <Link to="/events" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive("/events")}`}>Événements</Link>

                        {token ? (
                            <>
                                <Link to="/tables" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive("/tables")}`}>Tables</Link>
                                <Link to="/reservations/new" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive("/reservations/new")}`}>Réserver</Link>

                                {isAdmin && (
                                    <div className="relative" ref={adminMenuRef}>
                                        <button
                                            onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
                                            className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isAdminMenuOpen ? 'bg-violet-100 text-violet-700' : 'text-slate-600 hover:bg-slate-50'}`}
                                        >
                                            Admin
                                            <svg className={`ml-1 h-4 w-4 transform transition-transform duration-200 ${isAdminMenuOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>

                                        {isAdminMenuOpen && (
                                            <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl py-2 border border-slate-100 transform origin-top-right transition-all duration-200 animate-fade-in-up">
                                                <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Gestion</div>
                                                <Link to="/admin/add-menu" className="block px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-600 transition-colors" onClick={() => setIsAdminMenuOpen(false)}>Ajouter Menu</Link>
                                                <Link to="/admin/add-event" className="block px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-600 transition-colors" onClick={() => setIsAdminMenuOpen(false)}>Ajouter Événement</Link>
                                                <Link to="/admin/add-table" className="block px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-600 transition-colors" onClick={() => setIsAdminMenuOpen(false)}>Ajouter Table</Link>
                                                <div className="border-t border-slate-100 my-1"></div>
                                                <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Administration</div>
                                                <Link to="/admin/reservations" className="block px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-600 transition-colors" onClick={() => setIsAdminMenuOpen(false)}>Gérer Réservations</Link>
                                                <Link to="/admin/users" className="block px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-600 transition-colors" onClick={() => setIsAdminMenuOpen(false)}>Gérer Utilisateurs</Link>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                                <Link to="/dashboard" className="flex items-center space-x-2 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-colors">
                                    <div className="w-8 h-8 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="ml-2 p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
                                    title="Déconnexion"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </>
                        ) : (
                            <div className="flex items-center space-x-3 ml-4">
                                <Link to="/login" className="text-slate-600 hover:text-violet-600 font-medium text-sm px-4 py-2">Connexion</Link>
                                <Link
                                    to="/register"
                                    className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                                >
                                    Inscription
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex items-center md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-slate-600 hover:text-slate-900 p-2"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                {isMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-100 absolute w-full shadow-xl">
                    <div className="px-4 pt-4 pb-6 space-y-2">
                        <Link to="/" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Accueil</Link>
                        <Link to="/menu" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Menu</Link>
                        <Link to="/events" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Événements</Link>

                        {token ? (
                            <>
                                <div className="border-t border-slate-100 my-2"></div>
                                <Link to="/tables" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Tables</Link>
                                <Link to="/reservations/new" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Réserver</Link>
                                <Link to="/dashboard" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Mon Compte</Link>

                                {isAdmin && (
                                    <>
                                        <div className="border-t border-slate-100 my-2"></div>
                                        <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Administration</div>
                                        <Link to="/admin/reservations" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Gérer Réservations</Link>
                                        <Link to="/admin/users" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Gérer Utilisateurs</Link>
                                        <Link to="/admin/add-menu" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Ajouter Menu</Link>
                                        <Link to="/admin/add-event" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Ajouter Événement</Link>
                                        <Link to="/admin/add-table" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-600" onClick={() => setIsMenuOpen(false)}>Ajouter Table</Link>
                                    </>
                                )}

                                <div className="border-t border-slate-100 my-2"></div>
                                <button
                                    onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                                    className="w-full text-left block px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 mt-2"
                                >
                                    Déconnexion
                                </button>
                            </>
                        ) : (
                            <div className="mt-4 flex flex-col space-y-3 px-2">
                                <Link to="/login" className="block w-full text-center px-4 py-3 rounded-xl text-slate-700 bg-slate-100 font-bold" onClick={() => setIsMenuOpen(false)}>Connexion</Link>
                                <Link to="/register" className="block w-full text-center px-4 py-3 rounded-xl text-white bg-violet-600 font-bold shadow-lg" onClick={() => setIsMenuOpen(false)}>Inscription</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
