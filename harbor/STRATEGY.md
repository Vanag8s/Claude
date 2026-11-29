# Harbor: what to do next

How competitors sell AI receptionists, what that means for Harbor's price and pitch, and the order to do things in.

## 1. How competitors market and price this

Sources: Smith.ai, Goodcall and My AI Front Desk (their public sites, read in this project), plus what's common across the category.

| What they do | What it tells you |
|---|---|
| Entry plans start around **$79/month** (Goodcall, My AI Front Desk), but the cheap tiers leave out bookings, languages or transfers. | Harbor charges more (€149) and justifies it by including everything, plus setup done for you. |
| Smith.ai sells **per call**, with a small free allowance. | Owners like knowing what one call costs. Harbor's "€0.20 per extra minute" covers that. |
| The value pitch is always the **cost of a missed call** vs. **a receptionist's salary**, never "AI". | Sell the result (calls answered, jobs booked), not the technology. |
| Every site lets you **hear it** (a demo call, recordings or a phone number). | A demo number is the most important sales tool you can have. |
| **Industry pages** (dentists, HVAC, law, real estate…). | Owners want proof that it understands *their* calls. Harbor now has 19 of these pages plus a directory of 57 business types. |
| "Live in minutes", "trained on your website". | Harbor's "paste your website" builder matches this. |
| Clean navy or white design, one accent colour, product screenshots. Few effects. | That's why the homepage effects (glow, particles, grain, shimmer) are gone. |

**Where Harbor can win:** most competitors are US-focused and English-first. Harbor can own:
- **EU and Lithuania**: GDPR-ready, EUR prices excluding VAT, answers in the caller's language (Lithuanian, Russian, Polish, English).
- **Tone sensing and Sales mode**: Harbor doesn't just take messages. It recommends the best ticket or plan and sells it.
- **Leisure and hospitality** (waterparks, hotels, gyms), which the US players mostly ignore.
- **Honesty**: Harbor always says it's an AI and never makes up reviews. In the EU, the AI Act makes this a selling point.

## 2. Pricing: one membership (now live on the site)

**Harbor membership: €149/month excluding VAT**, or €1,490/year (2 months free).
- Everything included: 24/7 answering, bookings, the caller's language, Sales mode, urgent-call transfer, VIP numbers, text summaries, missed-call text-back, woman or man voice, calendar and CRM sync, personal setup, free changes.
- 600 minutes a month included (about 10 calls a day), then €0.20 per minute.
- Each extra location costs €99/month (its own number and rules).

**Why one plan instead of three:**
- With three tiers, owners compare and hesitate. With one, the only question is "yes or no", which makes the decision faster.
- Every member gets the full product, so every customer is a good example of Harbor working.
- It's simpler to explain on a cold call: "€149 a month, everything included, no contract."
- The risk is a very busy business using lots of calls. The 600-minute allowance and €0.20 per extra minute cover your costs, and the €99 per extra location handles multi-site businesses.

**Your costs:** in Lithuania the phone line is about €0.15 a minute all-in (Twilio lists $0.092/min to receive on a local Lithuanian number, plus the live voice service); the AI is under a cent per call. A member using all 600 minutes costs about €100, leaving about €50; a typical member leaves €90 to €110. Buy local numbers, never Twilio mobile-type numbers ($0.355/min), and ask a Lithuanian VoIP carrier about bringing your own line (BYOC). Full comparison: the Harbor Market Report.

A setup fee (€99–€299 one-off, waived on yearly plans) is common in the EU and pays for your setup time. Add it once you have 3–5 happy customers.

## 3. Go-to-market: pick one niche first

Don't sell to all 57 types at once. Pick one niche you can reach in person, close 5 customers there, then expand.

Good first niches for you:
1. **Leisure and waterparks.** You already have the Vichy example. Weekends are busy, they get lots of repeat questions, and there's clear upsell (tickets, parties).
2. **Dental and beauty clinics.** They book all day, every missed call is lost revenue, and owners are hands-busy.
3. **Trades (plumbers, electricians, HVAC).** Lots of emergency calls and they're always on a job.

For each niche: use the matching industry page as your landing page, record one example call in that niche, and send that page to prospects.

## 4. Your next 10 steps, in order

1. **Fill in the legal placeholders** (`[Company name]`, code, address, email) on every legal page and in the footer. You can't take money until this is done.
2. **Buy the domain** and deploy (Vercel). Replace `harbor-ai.example` everywhere.
3. **Get a real demo number** (Twilio, see GO_LIVE.md) with your own business on it. Put it in the hero: "Call it now: +370 …". This is the strongest sales tool you have.
4. **Create the Stripe payment links** for the 3 plans and put them in `config/plans.json`.
5. **Finish Vichy properly**: run it free for 30 days, export their call summaries, and ask for a **real, written testimonial** you're allowed to publish. That's your first proof.
6. **Make a 60-second screen recording** of a real call plus the text the owner gets. Post it on LinkedIn, Instagram and Facebook groups for local business owners.
7. **Cold outreach, 20 a day** in your niche: call them after hours. If they don't pick up, that's your pitch: "I called you at 8pm and nobody answered. Harbor would have." Then send them the industry page.
8. **Run the 30-day promise** honestly: if Harbor catches fewer than 30 missed calls, they don't pay the first month.
9. **Each month, show every customer what they got**: calls answered after hours, bookings made, and an estimate of the money saved. This is what stops people cancelling.
10. **After 5 paying customers**, add the setup fee, a Lithuanian-language site and one more niche.

## 5. What not to do

- Don't put up fake reviews, logos or "10,000 businesses trust us". It's illegal in the EU (unfair commercial practices) and it kills trust.
- Don't promise it never makes mistakes. Promise it hands the hard calls to a person.
- Don't compete on being the cheapest. Compete on being the one that is **set up for them, speaks their language, and sends them a text after every call**.

## 6. Why people should choose Harbor (your pitch)

**One line:** "Most AI receptionists take messages. Harbor wins you customers, in your customers' language."

**The six things that make Harbor different** (now on the homepage under "Why Harbor"):
1. **It sells, not just answers.** It recommends the right ticket, package or plan and handles price objections.
2. **It speaks your customers' language.** Lithuanian, English, Russian, Polish and more.
3. **It hears how the caller feels.** Short answers for rushed callers, reassurance for worried ones, a person for angry ones.
4. **You teach it in plain words.** No flows, prompts or developers.
5. **It's honest and made for the EU.** It always says it's an AI, prices are in euros, and data is covered by a GDPR agreement.
6. **It's set up for you, by a person.** You (the founder) build it, test it with them, and stay one message away.

**The Harbor promise:** 30 calls caught or the first month is free. Hear it before you pay. No contract. You stay in control.

Say these in this order on every sales call: their problem (missed calls), then the promise, then let them hear it, then the price.

## 7. What happens when a business signs up (how Harbor knows who it works for)

1. **The owner fills in the form**: business name, website, the languages customers speak. No payment yet.
2. **You create their profile** on the member setup page (`/setup.html`): paste their website, and Harbor drafts services, prices, hours and rules. You check it with them.
3. **You buy them their own Twilio number** and put it in the profile's "Harbor number" field. That number is how Harbor knows whose call it is: a call to that number loads only that business's name, facts, rules, voice and language.
4. **A 20-minute welcome call** to set what counts as urgent, who gets transferred, woman or man voice, and the main language. Harbor replies in other languages automatically.
5. **They test-call their number.** Fix anything the same day.
6. **They forward their calls** (busy, no answer, or always) to the Harbor number, and take payment through Stripe. They're live.

They don't have to text anything. They can change things any time in plain words on their member page, or by messaging you.
