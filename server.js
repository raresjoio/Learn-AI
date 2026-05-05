const express = require("express");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const path = require("path");

const app = express();
app.use(express.json());

// ── Variabile de mediu ──────────────────────────────────────────
const GROQ_API_KEY     = process.env.GROQ_API_KEY     || "";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_SECRET    = process.env.GOOGLE_CLIENT_SECRET || "";
const SESSION_SECRET   = process.env.SESSION_SECRET   || "learn-ai-secret-123";
const PORT             = process.env.PORT              || 3000;
// Railway pune automat URL-ul aplicatiei in RAILWAY_STATIC_URL
const BASE_URL         = process.env.RAILWAY_PUBLIC_DOMAIN
  ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
  : `http://localhost:${PORT}`;

// ── Sesiune ────────────────────────────────────────────────────
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } // 7 zile
}));

// ── Passport Google OAuth ──────────────────────────────────────
passport.use(new GoogleStrategy({
  clientID:     GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_SECRET,
  callbackURL:  `${BASE_URL}/auth/google/callback`,
}, (accessToken, refreshToken, profile, done) => {
  const user = {
    id:     profile.id,
    name:   profile.displayName,
    email:  profile.emails?.[0]?.value || "",
    avatar: profile.photos?.[0]?.value || "",
  };
  return done(null, user);
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

app.use(passport.initialize());
app.use(passport.session());

// ── Middleware autentificare ────────────────────────────────────
function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

// ── Rute autentificare ─────────────────────────────────────────
app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get("/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login?error=1" }),
  (req, res) => res.redirect("/")
);

app.get("/logout", (req, res) => {
  req.logout(() => res.redirect("/login"));
});

app.get("/api/me", (req, res) => {
  if (!req.isAuthenticated()) return res.json({ loggedIn: false });
  res.json({ loggedIn: true, user: req.user });
});

// ── Pagina de login ────────────────────────────────────────────
app.get("/login", (req, res) => {
  if (req.isAuthenticated()) return res.redirect("/");
  res.send(`<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Learn AI — Login</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      font-family:'Syne',sans-serif;
      background:#0a0a0f;
      color:#f0eeff;
      min-height:100vh;
      display:flex;align-items:center;justify-content:center;
      background-image:
        radial-gradient(ellipse 60% 40% at 20% 20%,rgba(124,106,255,.13) 0%,transparent 60%),
        radial-gradient(ellipse 40% 60% at 80% 80%,rgba(106,255,218,.08) 0%,transparent 60%);
    }
    .card{
      background:rgba(18,18,26,.9);
      border:1px solid rgba(255,255,255,.07);
      border-radius:24px;
      padding:48px 40px;
      width:100%;max-width:380px;
      text-align:center;
      backdrop-filter:blur(20px);
      box-shadow:0 0 60px rgba(124,106,255,.15);
    }
    .logo{
      width:60px;height:60px;
      background:linear-gradient(135deg,#7c6aff,#ff6a9b);
      border-radius:16px;
      font-size:28px;
      display:flex;align-items:center;justify-content:center;
      margin:0 auto 20px;
      box-shadow:0 0 30px rgba(124,106,255,.4);
    }
    h1{font-size:26px;font-weight:800;letter-spacing:-.02em;
      background:linear-gradient(90deg,#f0eeff,#7c6aff);
      -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
    }
    p{font-size:13px;color:rgba(240,238,255,.5);margin:8px 0 32px;line-height:1.6}
    .btn-google{
      display:flex;align-items:center;justify-content:center;gap:12px;
      background:#fff;color:#1a1a26;
      border:none;border-radius:12px;
      padding:13px 24px;width:100%;
      font-size:15px;font-weight:700;font-family:'Syne',sans-serif;
      cursor:pointer;text-decoration:none;
      transition:all .15s;
      box-shadow:0 4px 20px rgba(0,0,0,.3);
    }
    .btn-google:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.4)}
    .btn-google svg{width:20px;height:20px;flex-shrink:0}
    .error{color:#ff6a9b;font-size:12px;margin-top:16px}
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">📚</div>
    <h1>Learn AI</h1>
    <p>Tutorul tău școlar inteligent.<br/>Loghează-te pentru a începe!</p>
    <a href="/auth/google" class="btn-google">
      <svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
      Continuă cu Google
    </a>
    ${req.query.error ? '<p class="error">❌ Autentificare eșuată. Încearcă din nou.</p>' : ''}
  </div>
</body>
</html>`);
});

// ── Pagina principala (protejata) ──────────────────────────────
app.get("/", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ── API Chat cu Groq ───────────────────────────────────────────
app.post("/api/chat", requireLogin, async (req, res) => {
  try {
    const { messages, system } = req.body;
    console.log(`📨 Mesaj de la ${req.user.name}, trimit la Groq...`);

    const groqMessages = [{ role: "system", content: system }, ...messages];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1000,
        messages: groqMessages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.log("❌ Eroare Groq:", data);
      return res.status(500).json({ error: data.error?.message || "Eroare Groq" });
    }

    console.log(`✅ Raspuns trimis lui ${req.user.name}`);
    const reply = data.choices?.[0]?.message?.content || "Nu am putut genera un raspuns.";
    res.json({ content: [{ text: reply }] });

  } catch (err) {
    console.log("❌ Eroare server:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── Pornire server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Learn AI rulează la: ${BASE_URL}`);
  console.log(`   Google OAuth callback: ${BASE_URL}/auth/google/callback`);
});
