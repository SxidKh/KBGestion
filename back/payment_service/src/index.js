require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key'); // Fallback for dev

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

// --- ROUTES ---

// Create Payment Intent (for custom UI)
app.post('/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency = 'eur' } = req.body;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe expects cents
            currency,
            automatic_payment_methods: { enabled: true },
        });

        res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
        console.error("Stripe Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Create Checkout Session (simpler for chatbot)
app.post('/create-checkout-session', async (req, res) => {
    try {
        const { items, successUrl, cancelUrl } = req.body;
        // items: [{ name, price, quantity }]

        const lineItems = items.map(item => ({
            price_data: {
                currency: 'eur',
                product_data: { name: item.name },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: successUrl || 'http://localhost:5173/success',
            cancel_url: cancelUrl || 'http://localhost:5173/cancel',
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error("Stripe Checkout Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => console.log(`💳 Payment Service listening on port ${PORT}`));
