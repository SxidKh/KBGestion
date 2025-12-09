require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Groq = require("groq-sdk");
const authMiddleware = require('../../api_gateway/src/middleware/authMiddleware');

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

// --- CONFIGURATION ---
const RESTAURANT_SERVICE = process.env.RESTAURANT_SERVICE_URL || 'http://127.0.0.1:3002';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY) {
    console.error("❌ ERREUR: GROQ_API_KEY manquante dans le .env");
}

const groq = new Groq({ apiKey: GROQ_API_KEY });
const MODEL_NAME = "llama-3.3-70b-versatile"; // Modèle rapide et efficace

// --- HELPERS ---
const callService = async (url, method = 'get', data = null, token = null) => {
    try {
        const headers = {};
        if (token) headers['Authorization'] = token;
        const config = { method, url, headers, data, timeout: 5000 };
        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error(`Service call failed [${url}]:`, error.message);
        return null;
    }
};

// --- PROMPT TEMPLATE ---
const buildSystemPrompt = (contextData) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

    return `Tu es Gaston, le maître d'hôtel virtuel du restaurant KBGestion.
Nous sommes le ${dateStr} et il est ${timeStr}.

TON RÔLE :
Tu es un assistant dédié EXCLUSIVEMENT au restaurant KBGestion.
Tu dois répondre UNIQUEMENT aux questions concernant le restaurant, son menu, ses événements et les réservations.

RÈGLES STRICTES :
1. Tu ne dois JAMAIS inventer d'informations.
2. Utilise SEULEMENT les informations fournies dans le CONTEXTE DU RESTAURANT.
3. NE PARLE JAMAIS DU JSON ou de "format structuré" au client.
4. SOIS CONCIS : Fais des phrases courtes. Va droit au but. Évite le blabla inutile.
5. Si une action est requise (voir menu, événements, etc.), réponds poliment ET ajoute le bloc JSON à la fin.
6. IMPORTANT : Ne déclenche l'action SHOW_MENU que si le client DEMANDE EXPLICITEMENT à voir le menu (ex: "Quel est le menu ?", "Je veux voir la carte"). Ne le fais pas pour un simple "Bonjour".

RÈGLES DE CONFIRMATION (TRES IMPORTANT) :
Avant de générer une action de réservation (ORDER, RESERVE_TABLE, RESERVE_EVENT), tu DOIS :
1. Récapituler la demande du client (Plats/Table/Event, Date, Heure, Personnes).
2. Lui demander explicitement de confirmer ("Voulez-vous confirmer cette réservation ?").
3. ATTENDRE sa réponse "Oui".
4. SEULEMENT SI il dit "Oui", tu génères le bloc JSON.
5. S'il dit "Non" ou change d'avis, ne génère PAS le JSON et demande ce qu'il veut changer.

ACTIONS DISPONIBLES :
1. Voir le menu -> Action SHOW_MENU.
2. Voir les événements -> Action SHOW_EVENTS.
3. Voir les tables -> Action SHOW_TABLES.
4. COMMANDER (à emporter) -> Action ORDER.
   - Nécessite : liste des plats, date retrait, heure retrait.
5. RÉSERVER UNE TABLE -> Action RESERVE_TABLE.
   - Nécessite : numéro de table (ou "n'importe laquelle"), date, heure début, heure fin (par défaut +2h), nombre de personnes.
6. RÉSERVER UN ÉVÉNEMENT -> Action RESERVE_EVENT.
   - Nécessite : nom de l'événement, nombre de personnes.

FORMAT DE SORTIE (JSON) - À générer UNIQUEMENT après confirmation explicite du client :
<<<JSON
{
  "action": "ORDER", // ou RESERVE_TABLE, RESERVE_EVENT
  "items": [{"name": "Nom plat", "quantity": 1}],
  "tableId": "ID_TABLE_OU_NUMERO",
  "eventName": "Nom événement",
  "date": "YYYY-MM-DD",
  "time": "HH:MM", // Heure début ou retrait
  "endTime": "HH:MM", // Heure fin (pour table)
  "guests": 2 // Nombre de personnes
}
JSON>>>

CONTEXTE DU RESTAURANT :
${contextData}
`;
};

// --- MAIN ROUTE ---
app.post('/ask', authMiddleware, async (req, res) => {
    const { question, history } = req.body;
    const userToken = req.headers.authorization;

    if (!question) return res.status(400).json({ answer: "Je n'ai pas entendu votre question." });

    console.log(`📝 Question: "${question}"`);

    try {
        // 1. Fetch Context
        let contextData = "Horaires: 08h00 - 03h00 tous les jours.";
        let menuItems = [];
        let eventItems = [];
        let tableItems = [];

        const [menuResult, eventResult, tableResult] = await Promise.allSettled([
            callService(`${RESTAURANT_SERVICE}/menu`),
            callService(`${RESTAURANT_SERVICE}/events`),
            callService(`${RESTAURANT_SERVICE}/tables`)
        ]);

        if (menuResult.status === 'fulfilled' && Array.isArray(menuResult.value)) {
            menuItems = menuResult.value;
            const menuList = menuItems.map(m => `- ${m.nom} (${m.prix}€): ${m.description || ''}`).join('\n');
            contextData += `\n\nMENU DISPONIBLE :\n${menuList}`;
        }
        if (eventResult.status === 'fulfilled' && Array.isArray(eventResult.value)) {
            eventItems = eventResult.value;
            const eventList = eventItems.map(e => {
                const date = e.dateDebut ? new Date(e.dateDebut).toLocaleDateString() : 'Date à venir';
                return `- ${e.titre} le ${date}`;
            }).join('\n');
            contextData += `\n\nÉVÉNEMENTS PRÉVUS :\n${eventList}`;
        }
        if (tableResult.status === 'fulfilled' && Array.isArray(tableResult.value)) {
            tableItems = tableResult.value;
            const tableList = tableItems.map(t => `- Table ${t.numero} (${t.places} places)`).join('\n');
            contextData += `\n\nTABLES DISPONIBLES :\n${tableList}`;
        }

        // 2. Build Messages for Groq
        const systemPrompt = buildSystemPrompt(contextData);

        const messages = [
            { role: "system", content: systemPrompt }
        ];

        // Add history
        if (history && Array.isArray(history)) {
            history.slice(-6).forEach(msg => {
                messages.push({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content
                });
            });
        }

        // Add current question
        messages.push({ role: "user", content: question });

        // 3. Call Groq
        console.log("🤖 Appel Groq...");
        let botResponse = "Désolé, je suis fatigué.";

        try {
            const completion = await groq.chat.completions.create({
                messages: messages,
                model: MODEL_NAME,
                temperature: 0.3,
                max_tokens: 1024,
            });
            botResponse = completion.choices[0]?.message?.content || "Pas de réponse.";
        } catch (groqError) {
            console.error("Groq Error:", groqError.message);
            return res.json({ answer: "Je rencontre un problème de connexion avec mon cerveau (Groq)." });
        }

        // 4. Extract Action
        let actionData = null;
        // Regex plus permissive pour capturer le JSON (avec ou sans "JSON" à la fin)
        const jsonMatch = botResponse.match(/<<<JSON\s*([\s\S]*?)(?:JSON)?\s*>>>/i);

        if (jsonMatch) {
            try {
                actionData = JSON.parse(jsonMatch[1]);
                botResponse = botResponse.replace(jsonMatch[0], '').trim();
            } catch (e) {
                console.error("JSON Parse Error:", e);
            }
        }

        // 5. Execute Action
        const responsePayload = { answer: botResponse };

        if (actionData) {
            console.log("⚡ Action détectée:", actionData.action);

            if (actionData.action === 'SHOW_MENU') {
                responsePayload.data = { type: 'menu', items: menuItems };
            } else if (actionData.action === 'SHOW_EVENTS') {
                responsePayload.data = { type: 'events', items: eventItems };
            } else if (actionData.action === 'SHOW_TABLES') {
                responsePayload.data = { type: 'tables', items: tableItems };
            } else if (actionData.action === 'ORDER') {
                // Process Order
                const orderItems = [];
                const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

                if (actionData.items && Array.isArray(actionData.items)) {
                    for (const item of actionData.items) {
                        const itemName = normalize(item.name);
                        // Fuzzy match
                        const foundItem = menuItems.find(m => normalize(m.nom).includes(itemName));

                        if (foundItem) {
                            orderItems.push({ itemId: foundItem._id, quantite: item.quantity || 1 });
                        }
                    }
                }

                if (orderItems.length > 0) {
                    const orderPayload = {
                        itemsCommandes: orderItems,
                        userId: req.user.id,
                        type: 'pickup',
                        datePickup: actionData.date,
                        heurePickup: actionData.time
                    };

                    const orderResult = await callService(
                        `${RESTAURANT_SERVICE}/reservations`,
                        'post',
                        orderPayload,
                        userToken
                    );

                    if (orderResult) {
                        responsePayload.answer = `${botResponse}\n\n✅ Commande confirmée (ID: ${orderResult._id}). Merci !`;
                    } else {
                        responsePayload.answer = "J'ai eu un problème pour envoyer votre commande.";
                    }
                } else {
                    responsePayload.answer = "Je n'ai pas réussi à identifier les plats. Veuillez vérifier l'orthographe.";
                }
            } else if (actionData.action === 'RESERVE_TABLE') {
                // Process Table Reservation
                let tableId = null;
                if (actionData.tableId) {
                    const table = tableItems.find(t => t.numero == actionData.tableId || t._id == actionData.tableId);
                    if (table) tableId = table._id;
                }

                // Si pas de table spécifique, on en prend une au hasard qui correspond (simplification)
                if (!tableId && tableItems.length > 0) {
                    tableId = tableItems[0]._id;
                }

                if (tableId) {
                    const reservationPayload = {
                        userId: req.user.id,
                        type: 'table',
                        tableId: tableId,
                        date: actionData.date,
                        heureDebut: actionData.time,
                        heureFin: actionData.endTime || "23:00", // Default end time if not provided
                        nombrePersonnes: actionData.guests || 2
                    };

                    const resResult = await callService(
                        `${RESTAURANT_SERVICE}/reservations`,
                        'post',
                        reservationPayload,
                        userToken
                    );

                    if (resResult) {
                        responsePayload.answer = `${botResponse}\n\n✅ Table réservée avec succès !`;
                    } else {
                        responsePayload.answer = "Désolé, je n'ai pas pu réserver la table (peut-être déjà prise ?).";
                    }
                } else {
                    responsePayload.answer = "Désolé, je ne trouve pas de table disponible.";
                }

            } else if (actionData.action === 'RESERVE_EVENT') {
                // Process Event Reservation
                const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                const eventName = normalize(actionData.eventName || "");
                const event = eventItems.find(e => normalize(e.titre).includes(eventName));

                if (event) {
                    const reservationPayload = {
                        userId: req.user.id,
                        type: 'event',
                        eventId: event._id,
                        date: event.dateDebut, // Use event date
                        heureDebut: "19:00", // Default start
                        heureFin: "23:00", // Default end
                        nombrePersonnes: actionData.guests || 1
                    };

                    const resResult = await callService(
                        `${RESTAURANT_SERVICE}/reservations`,
                        'post',
                        reservationPayload,
                        userToken
                    );

                    if (resResult) {
                        responsePayload.answer = `${botResponse}\n\n✅ Place réservée pour l'événement !`;
                    } else {
                        responsePayload.answer = "Désolé, je n'ai pas pu réserver pour cet événement.";
                    }
                } else {
                    responsePayload.answer = "Je ne trouve pas cet événement.";
                }
            }
        }

        return res.json(responsePayload);

    } catch (error) {
        console.error("Chatbot Error:", error.message);
        return res.json({ answer: "Je rencontre un problème technique momentané." });
    }
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ answer: "Erreur interne du serveur." });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`🤖 Chatbot Service (Groq Mode) listening on port ${PORT}`));
