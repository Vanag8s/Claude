# Go live: from demo to a business people pay for

Harbor's code is finished for all of this. Each step below needs an account in **your** name, because it involves money or a phone number. Budget: about 2 hours and about €40 for the first month.

| # | What | Why | Cost |
|---|---|---|---|
| 1 | **AI key**: Gemini (free) or Claude (best) | The brain: understands, answers, sells | Free / ~1–2¢ per message |
| 2 | **Vercel**: hosts the website | People can visit it | Pro ~$20/month (the free plan is not for businesses) |
| 3 | **Upstash**: a small database | Remembers each business's info | Free |
| 4 | **Fly.io**: hosts the live voice server | Real-time phone calls | ~$5/month total |
| 5 | **Twilio**: phone number, calls and texts | Customers call or text it | Number a few €/month; Lithuania: ~$0.09/min to receive on a local number + the voice service; texts $0.0075 in, $0.058 out |
| 6 | **Payments**: invoice, Paddle, Lemon Squeezy, PayPal or Paysera | Members pay you monthly | Bank transfer: ~free. Card providers: ~1.5–5% per payment |

---

## 1. Get an AI key
- **Free:** go to aistudio.google.com, sign in, then **Get API key → Create API key**. You'll use it as `GEMINI_API_KEY`. The free tier is great for testing. Before real customers call, switch to a paid key, because Google may use free-tier data to improve its products.
- **Best quality:** go to console.anthropic.com, add $5 credit, then **API Keys → Create**. You'll use it as `ANTHROPIC_API_KEY`.

Harbor picks whichever key it finds.

## 2. Put the website on Vercel
1. vercel.com → sign up with GitHub → **Add New → Project** → choose this repository.
2. **Root Directory:** `harbor`. Click **Deploy**.
3. **Settings → Environment Variables:** add your AI key, plus the ones in steps 3 and 5. Also add `CRON_SECRET` (any long random password you make up). It switches on the Monday results text that every member gets.
4. Vercel's free plan is only for personal projects. Because Harbor is a business, use **Pro (about $20/month)**.
5. Optional: add your own domain under **Settings → Domains**.

## 3. Create the database (Upstash)
upstash.com → **Create Database** (Redis, free) → copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` → add both to **Vercel** and to **Fly** (step 4).

## 4. Put the live voice server on Fly.io
```bash
cd harbor
fly launch --no-deploy            # uses fly.toml; keeps one machine always on
fly secrets set GEMINI_API_KEY=... TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... \
  UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... \
  OWNER_PHONE=+1... PUBLIC_BASE_URL=https://harbor-live-voice.fly.dev
fly deploy
```

## 5. Get a phone number (Twilio)
1. twilio.com → sign up. The free trial gives credit and can call your own verified phone.
2. **Phone Numbers → Buy a number.** Choose a **local** Lithuanian number (not "mobile": incoming minutes cost about 4× more) and tick **Voice** and **SMS**.
3. **Voice → Settings:** turn on **ConversationRelay** and accept the AI features addendum.
4. Connect the number to Harbor with one command:
   ```bash
   TWILIO_ACCOUNT_SID=AC... TWILIO_AUTH_TOKEN=... npm run twilio:connect -- \
     --number +15550100 --voice https://harbor-live-voice.fly.dev --site https://your-site.vercel.app
   ```
5. **Call the number.** You're talking to Harbor. Interrupt it, ask a price, try to buy something.
6. **Text the number.** Harbor texts back as that business, in your language. Texting only works when you include `--site` in step 4 and the number can receive texts: when you buy it, check that **SMS** is ticked under Capabilities. Not every country's numbers can receive texts. If yours can't, calls still work, and you can buy a second, SMS-capable number for texting.

For the website's "Call me" demo, also add `DEMO_FROM_NUMBER`, `LIVE_VOICE_URL` and `DEMO_ALLOWED_PREFIXES` to Vercel (see `VOICE_SETUP.md`).

## 6. Take payments (Stripe is not required)
Pick ONE. If your Stripe account is locked, don't open a new Stripe account to get around it; that breaks Stripe's rules. Ask their support why it was locked, and meanwhile use one of these:

- **A. Invoice and bank transfer (start here, works today).** Leave `config/plans.json` empty. The "Start my membership" button opens the sign-up form; you send a monthly invoice (€149 + VAT if you're VAT-registered) and they pay by bank transfer. Normal for businesses in Lithuania. Ask for direct debit or a standing order so it's paid every month automatically.
- **B. Paddle (paddle.com) or Lemon Squeezy (lemonsqueezy.com).** Card subscriptions with a checkout link. They act as the seller ("merchant of record"), so they also handle EU VAT for you. Create a product "Harbor membership" with €149/month and €1,490/year, copy the two checkout links into `config/plans.json`.
- **C. PayPal subscriptions** (paypal.com → Business → Subscriptions). Paste the subscribe link into `config/plans.json`.
- **D. Lithuanian/Baltic providers: Paysera (paysera.lt) or Montonio (montonio.com).** Ask them about recurring card payments for a monthly membership, then paste the payment link into `config/plans.json`.

The website accepts checkout links from Stripe, Paddle, Lemon Squeezy, PayPal, Paysera and Montonio. Then fill in the provider's name in `legal/privacy.html` and `legal/terms.html` (marked in yellow).

## 7. Sign up your first business (for example a waterpark)
1. On a call with the owner, open **/setup.html** and paste their website, or write down what they tell you: hours, prices, age rules, what to sell.
2. Pick **Sales** if they want Harbor to sell, then pick **Woman** or **Man** for the voice.
3. Test it together in the chat on the right, then **Save**.
4. Buy them a Twilio number, run `npm run twilio:connect`, put the number in their profile, and save again.
5. They forward their calls to that number (when busy, after hours, or always).
6. **Website chat:** after saving, the setup page shows one line of code. The owner (or you) pastes it into their website, just before `</body>`. A "Chat with us" button appears, answered by their Harbor. Bookings and messages are texted to the owner.
7. Put the owner's mobile in **Owner phone** in their profile. Every booking, message and sale from calls, texts and chat is texted there.
8. Tell the owner they can text their Harbor number to change what it says (for example "Closed on 24 December"), or text REPORT for this week's results. Every Monday they also get a results text automatically.

## 8. Your own demo line (so prospects can call or text Harbor)
1. Buy one more Twilio number, connect it (step 5), and save a demo business profile for it in /setup.html, for example a barbershop or the waterpark example.
2. Put the number in `config/demo.json` as `"phone": "+370..."` and redeploy. The homepage then shows **"Try it now: Call or text"** with your number.

---

### Voices
- **Website demo:** uses the voices on the visitor's device. Choose Woman/Man; "More voices" lists everything available. Microsoft Edge has the most natural free voices (marked ★), and Safari's premium voices are also good.
- **Phone:** Google Chirp3 HD voices, natural and interruptible: **Kore** (woman) or **Charon** (man), set per business on the setup page. For your own custom or cloned voice, put an ElevenLabs voice ID in `config/business.json` → `live_voice.voice`.
- **Lithuanian phone calls:** Twilio currently lists only one standard (less natural) Lithuanian voice, a man's voice. Test it before you sell in Lithuanian; ElevenLabs may sound better.
