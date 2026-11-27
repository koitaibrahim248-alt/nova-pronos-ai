
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "NOVA PRONOS AI"
  });
});

app.get("/api/fixtures", async (req, res) => {
  try {
    const date = req.query.date ||
      new Date().toISOString().slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        error: "Date invalide. Format attendu : YYYY-MM-DD"
      });
    }

    const apiKey = process.env.API_FOOTBALL_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Clé API non configurée sur le serveur"
      });
    }

    const response = await fetch(
      `https://v3.football.api-sports.io/fixtures?date=${date}`,
      {
        headers: {
          "x-apisports-key": apiKey
        }
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Erreur de connexion à API-Football"
      });
    }

    const data = await response.json();

    if (data.errors && Object.keys(data.errors).length) {
      return res.status(502).json({
        error: "API-Football a retourné une erreur",
        details: data.errors
      });
    }

    const matches = (data.response || []).map(item => ({
      id: item.fixture.id,
      date: item.fixture.date,
      status: item.fixture.status.short,
      league: item.league.name,
      country: item.league.country,
      home: item.teams.home.name,
      away: item.teams.away.name,
      homeLogo: item.teams.home.logo,
      awayLogo: item.teams.away.logo,
      homeGoals: item.goals.home,
      awayGoals: item.goals.away
    }));

    res.json({
      total: matches.length,
      matches
    });

  } catch (error) {
    res.status(500).json({
      error: "Erreur interne du serveur"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`NOVA PRONOS AI lancé sur le port ${PORT}`);
});
    
