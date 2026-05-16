const express = require("express");
const cors = require("cors");
const fs = require("fs-extra");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const SAVE_PATH =
  path.join(__dirname, "save.json");

// =========================
// GET SAVE
// =========================
app.get("/api/save", async (req, res) => {

  try {

    const exists =
      await fs.pathExists(SAVE_PATH);

    if (!exists) {

      return res.json({

        monthIndex: 0,
        year: 1994,
        money: 10000,
        log: [],
        taskStates: {},
        counters: {},
        fields: [],
        lastSaved: null
      });
    }

    const data =
      await fs.readJson(SAVE_PATH);

    res.json(data);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Save laden mislukt"
    });
  }
});

// =========================
// POST SAVE
// =========================
app.post("/api/save", async (req, res) => {

  try {

    await fs.writeJson(
      SAVE_PATH,
      req.body,
      { spaces: 2 }
    );

    res.json({
      success: true
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Save opslaan mislukt"
    });
  }
});

// =========================
// START SERVER
// =========================
app.listen(PORT, () => {

  console.log(
    `Server draait op ${PORT}`
  );
});