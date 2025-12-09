import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
        setForm({
          nom: res.data.user.nom,
          prenom: res.data.user.prenom,
          telephone: res.data.user.telephone,
          rue: res.data.user.adresse?.rue || "",
          ville: res.data.user.adresse?.ville || "",
          codePostal: res.data.user.adresse?.codePostal || "",
          pays: res.data.user.adresse?.pays || "",
        });
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/");
      });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPasswordData({ ...passwordData, [e.target.name]: e.target.value });

  const updateUser = async () => {
    try {
      await axiosClient.put("/auth/update", {
        nom: form.nom,
        prenom: form.prenom,
        telephone: form.telephone,
        adresse: {
          rue: form.rue,
          ville: form.ville,
          codePostal: form.codePostal,
          pays: form.pays,
        },
      });
      alert("Informations mises à jour.");
      const res = await axiosClient.get("/auth/me");
      setUser(res.data.user);
      setEditMode(false);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const updatePassword = async () => {
    try {
      await axiosClient.put("/auth/password", passwordData);
      alert("Mot de passe modifié !");
      setPasswordData({ oldPassword: "", newPassword: "" });
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const updateAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    let fd = new FormData();
    fd.append("avatar", file);

    try {
      await axiosClient.put("/auth/avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Avatar mis à jour !");
      const res = await axiosClient.get("/auth/me");
      setUser(res.data.user);
    } catch {
      alert("Erreur d’upload.");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Mon <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Espace</span>
          </h1>
          <p className="mt-2 text-slate-500">Gérez vos informations personnelles et vos préférences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 text-center sticky top-24">
              <div className="relative inline-block mb-6 group">
                <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-br from-violet-600 to-fuchsia-600 mx-auto">
                  <img
                    src={user.avatar ? `http://localhost:5000/auth/uploads/${user.avatar}` : "https://via.placeholder.com/150"}
                    className="w-full h-full rounded-full object-cover border-4 border-white"
                    alt="Avatar"
                  />
                </div>
                <label className="absolute bottom-0 right-0 bg-white text-violet-600 p-2 rounded-full shadow-lg cursor-pointer hover:bg-violet-50 transition-colors border border-slate-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <input type="file" className="hidden" onChange={updateAvatar} />
                </label>
              </div>

              <h2 className="text-2xl font-bold text-slate-900 mb-1">{user.prenom} {user.nom}</h2>
              <p className="text-slate-500 text-sm mb-4">{user.email}</p>

              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-700 mb-6">
                {user.role === "admin" && "🔥 Administrateur"}
                {user.role === "staff" && "🛠️ Staff"}
                {user.role === "user" && "👤 Membre"}
              </div>

              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  navigate("/");
                }}
                className="w-full py-2.5 px-4 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                Déconnexion
              </button>
            </div>
          </div>

          {/* Details & Settings */}
          <div className="lg:col-span-2 space-y-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Personal Info */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <svg className="w-6 h-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  Informations personnelles
                </h3>
                {!editMode && (
                  <button
                    onClick={() => setEditMode(true)}
                    className="text-violet-600 hover:text-violet-700 font-semibold text-sm hover:underline"
                  >
                    Modifier
                  </button>
                )}
              </div>

              {!editMode ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Téléphone</p>
                    <p className="text-slate-700 font-medium">{user.telephone || "Non renseigné"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Adresse</p>
                    <p className="text-slate-700 font-medium">
                      {[user.adresse?.rue, user.adresse?.codePostal, user.adresse?.ville, user.adresse?.pays].filter(Boolean).join(", ") || "Non renseignée"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Prénom</label>
                      <input name="prenom" value={form.prenom} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Nom</label>
                      <input name="nom" value={form.nom} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Téléphone</label>
                      <input name="telephone" value={form.telephone} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Rue</label>
                      <input name="rue" value={form.rue} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Ville</label>
                      <input name="ville" value={form.ville} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Code Postal</label>
                      <input name="codePostal" value={form.codePostal} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Pays</label>
                      <input name="pays" value={form.pays} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button onClick={() => setEditMode(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors">Annuler</button>
                    <button onClick={updateUser} className="px-6 py-2 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/30">Enregistrer</button>
                  </div>
                </div>
              )}
            </div>

            {/* Security */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-fuchsia-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                Sécurité
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Ancien mot de passe</label>
                    <input type="password" name="oldPassword" value={passwordData.oldPassword} onChange={handlePasswordChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Nouveau mot de passe</label>
                    <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button onClick={updatePassword} className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg">Mettre à jour le mot de passe</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
