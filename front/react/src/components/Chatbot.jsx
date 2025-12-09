import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Bonjour ! Je suis Gaston, l'assistant virtuel de KBGestion. Comment puis-je vous aider ?", sender: 'bot' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Listen for storage changes to update token (login/logout)
    useEffect(() => {
        const handleStorageChange = () => {
            setToken(localStorage.getItem('token'));
        };
        window.addEventListener('storage', handleStorageChange);

        const interval = setInterval(() => {
            const currentToken = localStorage.getItem('token');
            if (currentToken !== token) {
                setToken(currentToken);
            }
        }, 1000);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(interval);
        };
    }, [token]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const userMessage = { id: Date.now(), text: inputValue, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        if (!token) {
            setMessages(prev => [...prev, { id: Date.now() + 1, text: "Vous devez être connecté pour discuter avec moi.", sender: 'bot' }]);
            setIsLoading(false);
            return;
        }

        try {
            // Prepare history for context-aware AI
            const history = messages.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'model',
                content: msg.text
            }));
            history.push({ role: 'user', content: userMessage.text });

            // Call the API Gateway which proxies to Chatbot Service
            const response = await axios.post('http://localhost:5000/chatbot/ask', {
                question: userMessage.text,
                history: history
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Assuming response.data might contain a 'data' field for rich content like menuItems
            const botResponse = { id: Date.now() + 1, text: response.data.answer, sender: 'bot', data: response.data.data };
            setMessages(prev => [...prev, botResponse]);
        } catch (error) {
            console.error("Chatbot error:", error);
            let errorMsg = "Désolé, une erreur est survenue.";
            if (error.response && error.response.status === 401) {
                errorMsg = "Votre session a expiré. Veuillez vous reconnecter.";
            }
            setMessages(prev => [...prev, { id: Date.now() + 1, text: errorMsg, sender: 'bot' }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!token) return null;

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`${isOpen ? 'hidden' : 'flex'} fixed bottom-6 right-6 z-50 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-4 rounded-full shadow-lg hover:shadow-violet-500/50 transform hover:scale-110 transition-all duration-300 items-center space-x-2 animate-bounce-slow`}
            >
                <div className="relative">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-green-400"></span>
                </div>
                <span className="font-bold hidden sm:inline">Gaston</span>
            </button>

            {/* Sidebar / Slider */}
            <div
                className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[400px] bg-white/95 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} border-l border-slate-100`}
            >
                {/* Header */}
                <div className="h-20 bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-between px-6 text-white shadow-lg">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md shadow-inner">
                                <span className="text-2xl">👨‍🍳</span>
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-violet-600 rounded-full"></div>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg leading-tight">Gaston</h3>
                            <p className="text-xs text-violet-100 font-medium opacity-90">Assistant Culinaire IA</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 h-[calc(100vh-9rem)] bg-slate-50">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-fade-in-up`}
                        >
                            <div
                                className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-sm leading-relaxed ${msg.sender === 'user'
                                    ? 'bg-violet-600 text-white rounded-br-none'
                                    : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
                                    }`}
                            >
                                {msg.text}
                            </div>

                            {/* Render Rich Content */}
                            {msg.data && (
                                <div className="mt-3 w-full space-y-3 pl-2">
                                    {/* MENU ITEMS */}
                                    {(msg.data.type === 'menu' || msg.data.menuItems) && (msg.data.items || msg.data.menuItems || []).map((item, idx) => (
                                        <div key={idx} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex space-x-3 hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
                                            {item.image && (
                                                <img src={`http://localhost:3002${item.image}`} alt={item.nom} className="w-16 h-16 object-cover rounded-xl group-hover:scale-105 transition-transform" />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-slate-800 text-sm truncate">{item.nom}</h4>
                                                <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{item.description}</p>
                                                <p className="text-violet-600 font-bold text-sm mt-1.5">{item.prix} €</p>
                                            </div>
                                        </div>
                                    ))}

                                    {/* EVENTS */}
                                    {msg.data.type === 'events' && (msg.data.items || []).map((item, idx) => (
                                        <div key={idx} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col space-y-2 hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
                                            {item.image && (
                                                <img src={`http://localhost:3002${item.image}`} alt={item.titre} className="w-full h-32 object-cover rounded-xl group-hover:scale-105 transition-transform" />
                                            )}
                                            <div>
                                                <h4 className="font-bold text-slate-800 text-sm">{item.titre}</h4>
                                                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                                                <div className="flex justify-between items-center mt-3">
                                                    <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wide">
                                                        {item.dateDebut ? new Date(item.dateDebut).toLocaleDateString() : 'Date à venir'}
                                                    </span>
                                                    {item.prixParPersonne > 0 && <span className="text-xs font-bold text-slate-700">{item.prixParPersonne} €</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {/* TABLES */}
                                    {msg.data.type === 'tables' && (
                                        <div className="grid grid-cols-2 gap-2">
                                            {(msg.data.items || []).map((item, idx) => (
                                                <div key={idx} className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${item.status === 'Occupée' ? 'bg-red-50 border-red-100 opacity-75' : 'bg-emerald-50 border-emerald-100 hover:shadow-md cursor-pointer'}`}>
                                                    <div className="text-2xl mb-1">🪑</div>
                                                    <h4 className="font-bold text-slate-800 text-sm">Table {item.numero}</h4>
                                                    <p className="text-xs text-slate-500">{item.places} places</p>
                                                    <span className={`text-[10px] font-bold uppercase mt-2 px-2 py-0.5 rounded-full ${item.status === 'Occupée' ? 'bg-red-200 text-red-700' : 'bg-emerald-200 text-emerald-700'}`}>
                                                        {item.status || 'Libre'}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex justify-start animate-pulse">
                            <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-slate-100 shadow-sm">
                                <div className="flex space-x-2">
                                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100"></div>
                                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-4 pb-6">
                    <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Posez une question à Gaston..."
                            className="flex-1 bg-slate-100 text-slate-800 text-sm rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:bg-white transition-all placeholder-slate-400"
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !inputValue.trim()}
                            className="bg-violet-600 text-white p-3.5 rounded-xl hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>

            {/* Overlay for mobile/desktop when open */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity duration-300"
                ></div>
            )}
        </>
    );
};

export default Chatbot;
