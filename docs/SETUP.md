# Setting up Vour for the pilot

You need three free (or nearly free) accounts. Each one gives you a few values, called **keys**. You'll paste the keys into Vercel's settings page, **never into a chat, email or the code**.

Do them in this order. Plan about 30 minutes.

---

## 1. Supabase (the database)

This is where tours, visits and feedback are saved.

1. Go to https://supabase.com and sign up (free plan is fine).
2. Click **New project**. Name it `vour`, make up a database password (save it in your password manager), pick the region closest to you, and click **Create**.
3. When it finishes, open **SQL Editor** in the left menu → **New query**.
4. Open the file `supabase/schema.sql` from this repository on GitHub, copy all of it, paste it into the query box and press **Run**. You should see "Success".
5. Open **Project Settings → API**. Keep this tab open. You'll need two values from it in step 3:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **service_role** key (under "Project API keys", click Reveal). Treat this like a password.

## 2. Twilio (text messages)

This sends the verification codes to visitors and alerts to Liana.

1. Go to https://www.twilio.com and sign up. You'll verify your own email and phone.
2. In the Twilio Console, click **Get a phone number** (or Phone Numbers → Buy a number). Pick one with SMS. It's about $1.15/month plus about a cent per text.
3. On the Console home page, find **Account SID** and **Auth Token**. Keep this tab open.
4. US numbers need **A2P 10DLC registration** before texts reliably reach people. In the Console go to **Messaging → Regulatory Compliance** and follow the "Sole proprietor" or "Low volume standard" steps. Approval can take a few days, so start this early.
   - While you wait, a trial account can text numbers you verify under **Phone Numbers → Verified Caller IDs** (good for testing with your own and Liana's phone).

## 3. Vercel (hosting, the public web address)

1. Go to https://vercel.com and sign up **with your GitHub account**.
2. Click **Add New → Project**, find the `Vour` repository and click **Import**. Don't press Deploy yet.
3. Open **Environment Variables** on that screen and add each of these (name on the left, value on the right):

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL from Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key from Supabase |
| `TWILIO_ACCOUNT_SID` | Account SID from Twilio |
| `TWILIO_AUTH_TOKEN` | Auth Token from Twilio |
| `TWILIO_FROM_NUMBER` | Your Twilio number, like `+18015550123` |
| `AGENT_PASSCODE` | A passcode Liana will use to open the dashboard (at least 12 characters) |
| `SESSION_SECRET` | Any long random text (e.g. mash the keyboard for 40+ characters) |
| `APP_URL` | Leave blank for now |

4. Press **Deploy**. When it's done Vercel shows your address, like `https://vour-xyz.vercel.app`.
5. Go to the project's **Settings → Environment Variables**, set `APP_URL` to that address, then **Deployments → ⋯ → Redeploy**.

## 4. Get Liana ready

1. Open `https://<your address>/agent` on Liana's phone and log in with the `AGENT_PASSCODE`. Add it to her home screen (Share → Add to Home Screen).
2. **Manage tours → 12010 N Grenoble Way** (or Create tour for the real listing):
   - Set the **door or lockbox code**, the **tour window**, and **her mobile for alerts**, then Save.
   - **Edit cards** to write fun facts for the real home.
   - Turn **Open for tours** on.
3. **Print sign** and put the QR code by the front door.
4. Do a test run yourself with your own phone before the first real visitor.

## Costs for the pilot

- Supabase: free
- Vercel: free (Hobby plan)
- Twilio: about $1–3/month for the number plus about 1¢ per text, and a one-time registration fee for 10DLC

## If something goes wrong

- **Visitors don't get the code:** check the Twilio Console → Monitor → Logs → Messaging. Undelivered texts usually mean 10DLC registration isn't finished yet.
- **"The agent passcode hasn't been set up":** `AGENT_PASSCODE` is missing in Vercel. Add it and redeploy.
- **Anything else:** in Vercel, open the latest deployment → **Logs**.
