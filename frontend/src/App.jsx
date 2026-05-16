
import { useState, useEffect } from "react";
import { XMLParser } from "fast-xml-parser";

import logo from "./assets/Spring Creek.jpg";
import maisImage from "./assets/Mais.png";

function App() {

  // =========================
  // NAVIGATION
  // =========================
  const [page, setPage] =
    useState("homepage");

  const menuItems = [
    "Homepage",
    "Velden in bezit",
    "Taken",
    "Opbrengst per veld",
    "Geld",
    "1",
    "2",
    "3",
    "4",
    "5",
    "Log"
  ];

  // =========================
  // MONTHS
  // =========================
  const months = [
    "Januari",
    "Februari",
    "Maart",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Augustus",
    "September",
    "Oktober",
    "November",
    "December"
  ];

  // =========================
  // HARVEST MONTHS
  // =========================
  const harvestMonths = {
    tarwe: [8, 9],
    gerst: [8, 9],
    haver: [6, 7],
    koolzaad: [7, 8],
    sorghum: [7, 8],
    zonnebloem: [9, 10],
    sojabonen: [9, 10],
    mais: [9, 10],
    maize: [9, 10]
  };

  // =========================
  // SAVEGAME
  // =========================
  const [gameData, setGameData] =
    useState({

      monthIndex: 0,

      year: 1994,

      money: 10000,

      log: [],

      taskStates: {},

      counters: {},

      fields: [],

      lastSaved: null
    });

  // =========================
  // SAVE LOADED
  // =========================
  const [saveLoaded, setSaveLoaded] =
    useState(false);

  // =========================
  // XML FIELD DATA
  // =========================
  const [fieldsData, setFieldsData] =
    useState([]);

  // =========================
  // LOAD SAVEGAME
  // =========================
  useEffect(() => {

    async function loadSave() {

      try {

        const response =
          await fetch(
            "https://fs22-dashboard.onrender.com/api/save"
          );

        const save =
          await response.json();

        setGameData(save);

        setSaveLoaded(true);

      } catch (error) {

        console.error(
          "Save laden mislukt",
          error
        );
      }
    }

    loadSave();

  }, []);

  // =========================
  // LOAD XML LIVE
  // =========================
  useEffect(() => {

    async function loadFields() {

      try {

        const response =
          await fetch(
            `/data/fields.xml?t=${Date.now()}`
          );

        const xmlText =
          await response.text();

        const parser =
          new XMLParser({

            ignoreAttributes:
              false,

            attributeNamePrefix:
              ""
          });

        const result =
          parser.parse(xmlText);

        const fields =
          result.fields.field || [];

        setFieldsData(fields);

      } catch (error) {

        console.error(
          "XML laden mislukt",
          error
        );
      }
    }

    loadFields();

    const interval =
      setInterval(loadFields, 1000);

    return () =>
      clearInterval(interval);

  }, []);

  // =========================
  // AUTOSAVE
  // =========================
  useEffect(() => {

    if (!saveLoaded) return;

    const timeout =
      setTimeout(async () => {

        try {

          const updatedSave = {

            ...gameData,

            lastSaved:
              new Date().toLocaleString()
          };

          await fetch(
            "https://fs22-dashboard.onrender.com/api/save",
            {

              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body: JSON.stringify(
                updatedSave
              )
            }
          );

        } catch (error) {

          console.error(
            "Save opslaan mislukt",
            error
          );
        }

      }, 300);

    return () =>
      clearTimeout(timeout);

  }, [gameData, saveLoaded]);

  // =========================
  // PREVIOUS MONTH
  // =========================
  function previousMonth() {

    setGameData(prev => {

      let newMonth =
        prev.monthIndex - 1;

      let newYear =
        prev.year;

      if (newMonth < 0) {

        newMonth = 11;

        newYear -= 1;
      }

      return {

        ...prev,

        monthIndex:
          newMonth,

        year:
          newYear
      };
    });
  }

  // =========================
  // NEXT MONTH
  // =========================
  function nextMonth() {

    setGameData(prev => {

      let newMonth =
        prev.monthIndex + 1;

      let newYear =
        prev.year;

      if (newMonth > 11) {

        newMonth = 0;

        newYear += 1;
      }

      return {

        ...prev,

        monthIndex:
          newMonth,

        year:
          newYear
      };
    });
  }

  // =========================
  // TASKS
  // =========================
  const tasks = [];

  fieldsData.forEach((field) => {

    const fruit =
      field.plannedFruit
        ?.toLowerCase()
        ?.trim();

    const allowedMonths =
      harvestMonths[fruit];

    const taskKey =
      `${field.id}-${fruit}`;

    // =========================
    // COMPLETED YEAR
    // =========================
    const completedYear =
      gameData.taskStates?.[
        `completed-${taskKey}`
      ];

    const isCompleted =
      completedYear ===
      gameData.year;

    // =========================
    // HARVEST TASK
    // =========================
    if (
      allowedMonths &&
      allowedMonths.includes(
        gameData.monthIndex
      ) &&
      !isCompleted
    ) {

      tasks.push({

        type: "Oogsten",

        fieldId:
          field.id,

        fruit,

        taskKey
      });
    }

    // =========================
    // LIMING TASK
    // =========================
    const counter =
      gameData.counters?.[
        field.id
      ] || 0;

    const limeCompleted =
      gameData.taskStates?.[
        `lime-completed-${field.id}`
      ];

    if (
      counter >= 3 &&
      !limeCompleted
    ) {

      tasks.push({

        type: "Kalken",

        fieldId:
          field.id,

        fruit,

        taskKey:
          `lime-${field.id}`,

        limeTask:
          true
      });
    }
  });

  // =========================
  // RENDER
  // =========================
  return (
    <div className="app">

      {/* HEADER */}
      <div className="header">

        <img
          className="logo"
          src={logo}
          alt="Logo"
        />

        {/* TOPBAR */}
        <div className="topbar">

          <div className="save-section">

            <div className="save-info">

              Laatst opgeslagen:
              {" "}

              {gameData.lastSaved ||
                "Nog niet opgeslagen"}

            </div>

            <div className="date-row">

              <div className="datebox">

                {months[
                  gameData.monthIndex
                ]}

                {" "}

                {gameData.year}

              </div>

              <div className="month-buttons">

                <button
                  className="next-btn"
                  onClick={previousMonth}
                >
                  Vorige maand
                </button>

                <button
                  className="next-btn"
                  onClick={nextMonth}
                >
                  Volgende maand
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* BODY */}
      <div className="body">

        {/* SIDEBAR */}
        <div className="sidebar">

          {menuItems.map((item) => {

            const key =
              item.toLowerCase();

            return (

              <button
                key={item}

                className={`menu-btn ${
                  page === key
                    ? "active"
                    : ""
                }`}

                onClick={() =>
                  setPage(key)
                }
              >
                {item}
              </button>
            );
          })}

        </div>

        {/* CONTENT */}
        <div className="content">

          {/* TITLE */}
          {page !== "log" && (

            <h1 className="title">
              {page}
            </h1>

          )}

          {/* FIELDS */}
          {page ===
            "velden in bezit" && (

            <div className="fields-list">

              {fieldsData.map(
                (field, index) => (

                  <div
                    key={index}
                    className="field-card"
                  >

                    {/* IMAGE */}
                    {(field.plannedFruit?.toLowerCase() === "maize" ||
                      field.plannedFruit?.toLowerCase() === "mais") && (

                      <img
                        src={maisImage}
                        alt="Mais"
                        className="field-image"
                      />

                    )}

                    {/* FIELD INFO */}
                    <div className="field-info">

                      <strong>
                        Veld {field.id}
                      </strong>

                      <div>
                        Gepland gewas:
                        {" "}
                        {field.plannedFruit}
                      </div>

                      <div>
                        Oogst teller:
                        {" "}

                        {gameData.counters?.[
                          field.id
                        ] || 0}

                        /3
                      </div>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

          {/* TASKS */}
          {page === "taken" && (

            <div className="tasks-list">

              {tasks.length === 0 && (

                <div className="task-card">
                  Geen taken deze maand
                </div>

              )}

              {tasks.map((task, index) => {

                const isStarted =
                  gameData.taskStates?.[
                    task.taskKey
                  ];

                return (

                  <div
                    key={index}
                    className="task-card"
                  >

                    <strong>
                      {task.type}
                    </strong>

                    <div>
                      Veld {task.fieldId}
                    </div>

                    <div>
                      Gewas: {
                        task.fruit.charAt(0).toUpperCase() +
                        task.fruit.slice(1)
                      }
                    </div>

                    {/* BUTTON ROW */}
                    <div className="task-buttons">

                      {/* START BUTTON */}
                      <button
                        className={`work-btn ${
                          isStarted
                            ? "started"
                            : ""
                        }`}

                        onClick={() => {

                          setGameData(prev => ({

                            ...prev,

                            taskStates: {

                              ...prev.taskStates,

                              [task.taskKey]:
                                !prev.taskStates?.[
                                  task.taskKey
                                ]
                            }
                          }));
                        }}
                      >

                        {isStarted
                          ? "Werk gestart"
                          : "Werk starten"}

                      </button>

                      {/* COMPLETE BUTTON */}
                      <button
                        className="complete-btn"

                        onClick={() => {

                          setGameData(prev => {

                            // =========================
                            // LIMING TASK
                            // =========================
                            if (task.limeTask) {

                              const newTaskStates = {

                                ...prev.taskStates
                              };

                              delete newTaskStates[
                                task.taskKey
                              ];

                              return {

                                ...prev,

                                counters: {

                                  ...prev.counters,

                                  [task.fieldId]:
                                    0
                                },

                                taskStates: {

                                  ...newTaskStates,

                                  [`lime-completed-${task.fieldId}`]:
                                    true
                                }
                              };
                            }

                            // =========================
                            // HARVEST TASK
                            // =========================
                            const currentCount =
                              prev.counters?.[
                                task.fieldId
                              ] || 0;

                            const newCount =
                              Math.min(
                                currentCount + 1,
                                3
                              );

                            const newTaskStates = {

                              ...prev.taskStates,

                              [`completed-${task.taskKey}`]:
                                gameData.year,

                              [`lime-completed-${task.fieldId}`]:
                                false
                            };

                            // RESET START STATUS
                            delete newTaskStates[
                              task.taskKey
                            ];

                            return {

                              ...prev,

                              counters: {

                                ...prev.counters,

                                [task.fieldId]:
                                  newCount
                              },

                              taskStates:
                                newTaskStates
                            };
                          });
                        }}
                      >

                        Werk afgerond

                      </button>

                    </div>

                  </div>
                );
              })}

            </div>

          )}

          {/* LOG */}
          {page === "log" && (

            <div className="log">

              <h2>
                Activity Log
              </h2>

              {gameData.log.length ===
                0 && (

                <p>
                  Geen activiteiten
                </p>

              )}

              {gameData.log.map(
                (item, index) => (

                  <div
                    key={index}
                    className="log-item"
                  >

                    <strong>
                      {item.time}
                    </strong>

                    <div>
                      {item.message}
                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default App;