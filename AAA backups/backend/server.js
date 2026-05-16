const express = require("express");
const cors = require("cors");

const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// =========================
// SAVE LOCATION
// =========================
const SAVE_FOLDER = path.join(
  __dirname,
  "saves"
);

const SAVE_PATH = path.join(
  SAVE_FOLDER,
  "save.json"
);

// =========================
// CREATE SAVE FOLDER
// =========================
if (!fs.existsSync(SAVE_FOLDER)) {
  fs.mkdirSync(SAVE_FOLDER);
}

// =========================
// DEFAULT SAVE
// =========================
function createDefaultSave() {

  return {

    monthIndex: 0,

    year: 1994,

    money: 10000,

    log: [],

    counters: {},

    fields: [],

    lastSaved: null
  };
}

// =========================
// LOAD SAVE
// =========================
app.get("/api/save", (req, res) => {

  try {

    // Create save automatically
    if (!fs.existsSync(SAVE_PATH)) {

      const defaultSave =
        createDefaultSave();

      fs.writeFileSync(
        SAVE_PATH,
        JSON.stringify(
          defaultSave,
          null,
          2
        )
      );

      return res.json(defaultSave);
    }

    const data = fs.readFileSync(
      SAVE_PATH,
      "utf8"
    );

    res.json(JSON.parse(data));

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Save laden mislukt"
    });

  }
});

// =========================
// SAVE GAME
// =========================
app.post("/api/save", (req, res) => {

  try {

    fs.writeFileSync(
      SAVE_PATH,
      JSON.stringify(
        req.body,
        null,
        2
      )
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
app.listen(5000, () => {

  console.log(
    "Backend draait op http://localhost:5000"
  );

});