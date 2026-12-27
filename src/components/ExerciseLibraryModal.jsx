// Personal Trainer — Hevy-Inspired Searchable Exercise Library (+ Create Custom Exercise)
(function (root) {
  var PT = root.PT = root.PT || {};

  var EQUIPMENT_FILTERS = [
    "All Equipment", "Barbell", "Dumbbell", "Machine", "Cable", "Bodyweight", "Kettlebell", "Band", "Cardio"
  ];

  function matchesEquipment(ex, filterVal) {
    if (!filterVal || filterVal === "All Equipment") return true;
    var eq = String(ex.equipment || "").toLowerCase();
    var f = filterVal.toLowerCase();
    if (f === "bodyweight") return !!ex.isBodyweight || eq.indexOf("bodyweight") !== -1;
    if (f === "cardio") return ex.pattern === "conditioning" || eq.indexOf("bike") !== -1 || eq.indexOf("treadmill") !== -1 || eq.indexOf("walk") !== -1;
    return eq.indexOf(f) !== -1;
  }

  function ExerciseThumb(props) {
    var ex = props.ex;
    var Icons = props.Icons;
    var src = PT.demoImageSrc ? PT.demoImageSrc(ex.id, 0) : null;
    var failedState = React.useState(false);
    var failed = failedState[0], setFailed = failedState[1];
    React.useEffect(function () { setFailed(false); }, [src]);
    var showPhoto = !!src && !failed;
    return (
      <div className={"ex-lib-avatar" + (showPhoto ? " has-photo" : "") + (props.isSelected ? " is-selected" : "")} data-testid={"lib-thumb-" + ex.id}>
        {props.isSelected ? <Icons.Check size={18} /> : (
          showPhoto
            ? <img src={src} alt="" loading="lazy" decoding="async" className="ex-lib-thumb-img" data-testid={"lib-thumb-img-" + ex.id} onError={function () { setFailed(true); }} />
            : <Icons.Dumbbell size={17} />
        )}
      </div>
    );
  }

  function ExerciseLibraryModal(props) {
    var Icons = PT.Icons;
    var state = props.state;
    var mode = props.mode || "browse"; // browse | swap | add
    var allExsMap = PT.getAllExercises(state);
    var allExs = Object.keys(allExsMap).map(function (k) { return allExsMap[k]; });
    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};

    var searchState = React.useState("");
    var query = searchState[0], setQuery = searchState[1];

    var equipState = React.useState("All Equipment");
    var equipFilter = equipState[0], setEquipFilter = equipState[1];

    var muscleState = React.useState("All Muscles");
    var muscleFilter = muscleState[0], setMuscleFilter = muscleState[1];

    var filterDrawerState = React.useState(null); // null | "equip" | "muscle"
    var filterDrawer = filterDrawerState[0], setFilterDrawer = filterDrawerState[1];

    var selectedState = React.useState(null);
    var selectedEx = selectedState[0], setSelectedEx = selectedState[1];

    var creatingState = React.useState(false);
    var creating = creatingState[0], setCreating = creatingState[1];

    // Custom exercise form state
    var cNameState = React.useState("");
    var cName = cNameState[0], setCName = cNameState[1];
    var cPatState = React.useState("horizontal_push");
    var cPat = cPatState[0], setCPat = cPatState[1];
    var cEquipState = React.useState("Dumbbell");
    var cEquip = cEquipState[0], setCEquip = cEquipState[1];
    var cMuscleState = React.useState("chest");
    var cMuscle = cMuscleState[0], setCMuscle = cMuscleState[1];
    var cCueState = React.useState("");
    var cCue = cCueState[0], setCCue = cCueState[1];
    var cErrState = React.useState("");
    var cErr = cErrState[0], setCErr = cErrState[1];

    // Recent exercises from user's workouts (or top 4 starter moves if new)
    var recentIds = [];
    var workouts = (state && state.workouts) || [];
    for (var wi = workouts.length - 1; wi >= 0 && recentIds.length < 4; wi--) {
      var exs = workouts[wi].exercises || [];
      for (var ei = 0; ei < exs.length && recentIds.length < 4; ei++) {
        var id = exs[ei].exId || exs[ei].exerciseId;
        if (id && allExsMap[id] && recentIds.indexOf(id) === -1) recentIds.push(id);
      }
    }
    if (recentIds.length === 0) {
      recentIds = ["gym_goblet_squat", "gym_db_bench", "gym_lat_pulldown", "home_pushup"].filter(function (id) { return !!allExsMap[id]; });
    }
    var recentExs = recentIds.map(function (id) { return allExsMap[id]; });

    var q = query.trim().toLowerCase();
    var filtered = allExs.filter(function (ex) {
      if (q) {
        var mNames = (ex.primaryMuscles || []).concat(ex.secondaryMuscles || []).map(function (m) {
          return MUSCLE_GROUPS[m] ? MUSCLE_GROUPS[m].label.toLowerCase() : m;
        }).join(" ");
        var hay = (ex.name + " " + ex.equipment + " " + ex.pattern + " " + mNames).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (!matchesEquipment(ex, equipFilter)) return false;
      if (muscleFilter !== "All Muscles") {
        var prim = ex.primaryMuscles || [];
        var sec = ex.secondaryMuscles || [];
        if (prim.indexOf(muscleFilter) === -1 && sec.indexOf(muscleFilter) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (a.custom && !b.custom) return -1;
      if (!a.custom && b.custom) return 1;
      return a.name.localeCompare(b.name);
    });

    function handleCreateSubmit(e) {
      e.preventDefault();
      if (!cName.trim()) {
        setCErr("Enter an exercise name.");
        return;
      }
      var newEx = props.onCreateCustom({
        name: cName.trim(),
        pattern: cPat,
        equipment: cEquip,
        isBodyweight: cEquip === "Bodyweight",
        primaryMuscles: [cMuscle],
        cue: cCue.trim()
      });
      setCreating(false);
      setCName("");
      setCCue("");
      setCErr("");
      if (newEx && mode !== "browse") {
        setSelectedEx(newEx);
      }
    }

    function renderRow(ex) {
      var isSelected = selectedEx && selectedEx.id === ex.id;
      var primLabel = (ex.primaryMuscles || []).slice(0, 2).map(function (m) {
        return MUSCLE_GROUPS[m] ? MUSCLE_GROUPS[m].label : m;
      }).join(" · ");

      return (
        <div
          key={ex.id}
          className={"ex-lib-row" + (isSelected ? " is-selected" : "")}
          data-testid={"lib-row-" + ex.id}
          onClick={function () {
            if (mode === "browse") {
              if (props.onInspect) props.onInspect(ex.id);
            } else {
              setSelectedEx(isSelected ? null : ex);
            }
          }}
        >
          <ExerciseThumb ex={ex} isSelected={isSelected} Icons={Icons} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="row gap-6" style={{ flexWrap: "wrap" }}>
              <span style={{ fontSize: "15px", fontWeight: 700, color: "var(--text)" }}>{ex.name}</span>
              {ex.custom && <span className="badge badge-green" style={{ fontSize: "10px", padding: "1px 6px" }}>Custom</span>}
            </div>
            <div className="body-xs" style={{ marginTop: "1px" }}>
              {primLabel || ex.pattern} · {ex.equipment}
            </div>
          </div>
          <button
            type="button"
            className="ex-info-btn"
            data-testid={"ex-info-" + ex.id}
            aria-label={"Exercise details for " + ex.name}
            onClick={function (e) {
              e.stopPropagation();
              if (props.onInspect) props.onInspect(ex.id);
            }}
          >
            i
          </button>
        </div>
      );
    }

    return (
      <div className="sheet-backdrop" data-testid="exercise-library-modal" onClick={props.onClose}>
        <div className="sheet-panel stack-md" style={{ maxHeight: "92vh", paddingBottom: selectedEx && mode !== "browse" ? "92px" : "24px" }} onClick={function (e) { e.stopPropagation(); }}>
          {/* Top Bar: Cancel | Title | + Create */}
          <div className="row-between">
            <button type="button" className="btn-ghost" data-testid="close-library-modal" style={{ paddingLeft: 0, fontSize: "14px", fontWeight: 600 }} onClick={props.onClose}>
              {creating ? "Back" : "Cancel"}
            </button>
            <div className="h3" style={{ fontSize: "16px" }}>
              {creating ? "Create Exercise" : (props.title || (mode === "swap" ? "Swap Exercise" : mode === "add" ? "Add Exercise" : "Exercise Library"))}
            </div>
            {!creating ? (
              <button
                type="button"
                className="btn-ghost"
                data-testid="open-create-exercise-btn"
                style={{ paddingRight: 0, fontSize: "14px", fontWeight: 700, color: "var(--accent)" }}
                onClick={function () { setCreating(true); }}
              >
                + Create
              </button>
            ) : (
              <span style={{ width: "54px" }} />
            )}
          </div>

          {creating ? (
            <form className="stack-md" onSubmit={handleCreateSubmit} data-testid="create-exercise-form">
              <div>
                <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Exercise Name</div>
                <input
                  type="text"
                  className="input"
                  data-testid="custom-ex-name"
                  placeholder="e.g. Cable Lateral Raise"
                  value={cName}
                  onChange={function (e) { setCName(e.target.value); setCErr(""); }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Equipment</div>
                  <select className="input" data-testid="custom-ex-equipment" value={cEquip} onChange={function (e) { setCEquip(e.target.value); }}>
                    {EQUIPMENT_FILTERS.slice(1).map(function (eq) {
                      return <option key={eq} value={eq}>{eq}</option>;
                    })}
                  </select>
                </div>
                <div>
                  <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Primary Muscle</div>
                  <select className="input" data-testid="custom-ex-muscle" value={cMuscle} onChange={function (e) { setCMuscle(e.target.value); }}>
                    {Object.keys(MUSCLE_GROUPS).map(function (mId) {
                      return <option key={mId} value={mId}>{MUSCLE_GROUPS[mId].label}</option>;
                    })}
                  </select>
                </div>
              </div>

              <div>
                <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Movement Pattern</div>
                <select className="input" data-testid="custom-ex-pattern" value={cPat} onChange={function (e) { setCPat(e.target.value); }}>
                  {Object.keys(PT.PATTERNS || {}).map(function (pId) {
                    return <option key={pId} value={pId}>{PT.PATTERNS[pId].label}</option>;
                  })}
                </select>
              </div>

              <div>
                <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Form Cue (optional)</div>
                <input
                  type="text"
                  className="input"
                  data-testid="custom-ex-cue"
                  placeholder="e.g. Lead with elbows; pause 1 second at shoulder height"
                  value={cCue}
                  onChange={function (e) { setCCue(e.target.value); }}
                />
              </div>

              {cErr && <div className="body-xs" style={{ color: "var(--red)", fontWeight: 700 }}>{cErr}</div>}

              <div className="row gap-10">
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={function () { setCreating(false); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" data-testid="submit-custom-exercise" style={{ flex: 2 }}>
                  Save Exercise
                </button>
              </div>
            </form>
          ) : (
            <div className="stack-md">
              {/* Search Bar */}
              <div style={{ position: "relative" }}>
                <input
                  type="search"
                  className="input"
                  data-testid="library-search-input"
                  placeholder="Search exercise"
                  value={query}
                  onChange={function (e) { setQuery(e.target.value); }}
                />
              </div>

              {/* 2-Column Filter Pills: All Equipment | All Muscles */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <button
                  type="button"
                  data-testid="filter-equipment-pill"
                  className={"pill" + (equipFilter !== "All Equipment" || filterDrawer === "equip" ? " active" : "")}
                  style={{ minHeight: "38px", fontSize: "13px", justifyContent: "space-between", padding: "0 14px" }}
                  onClick={function () { setFilterDrawer(filterDrawer === "equip" ? null : "equip"); }}
                >
                  <span>{equipFilter}</span>
                  <span style={{ fontSize: "10px" }}>▾</span>
                </button>
                <button
                  type="button"
                  data-testid="filter-muscle-pill"
                  className={"pill" + (muscleFilter !== "All Muscles" || filterDrawer === "muscle" ? " active" : "")}
                  style={{ minHeight: "38px", fontSize: "13px", justifyContent: "space-between", padding: "0 14px" }}
                  onClick={function () { setFilterDrawer(filterDrawer === "muscle" ? null : "muscle"); }}
                >
                  <span>{muscleFilter === "All Muscles" ? "All Muscles" : (MUSCLE_GROUPS[muscleFilter] ? MUSCLE_GROUPS[muscleFilter].label : muscleFilter)}</span>
                  <span style={{ fontSize: "10px" }}>▾</span>
                </button>
              </div>

              {/* Filter Chip Drawer */}
              {filterDrawer === "equip" && (
                <div className="card" style={{ padding: "10px", background: "var(--surface-2)", boxShadow: "none", display: "flex", flexWrap: "wrap", gap: "6px" }} data-testid="equipment-filter-list">
                  {EQUIPMENT_FILTERS.map(function (eq) {
                    return (
                      <button
                        key={eq}
                        type="button"
                        data-testid={"equip-opt-" + eq.toLowerCase().replace(/\s+/g, "_")}
                        className={"pill" + (equipFilter === eq ? " active" : "")}
                        style={{ minHeight: "32px", padding: "4px 10px", fontSize: "12px" }}
                        onClick={function () { setEquipFilter(eq); setFilterDrawer(null); }}
                      >
                        {eq}
                      </button>
                    );
                  })}
                </div>
              )}

              {filterDrawer === "muscle" && (
                <div className="card" style={{ padding: "10px", background: "var(--surface-2)", boxShadow: "none", display: "flex", flexWrap: "wrap", gap: "6px" }} data-testid="muscle-filter-list">
                  <button
                    type="button"
                    data-testid="muscle-opt-all"
                    className={"pill" + (muscleFilter === "All Muscles" ? " active" : "")}
                    style={{ minHeight: "32px", padding: "4px 10px", fontSize: "12px" }}
                    onClick={function () { setMuscleFilter("All Muscles"); setFilterDrawer(null); }}
                  >
                    All Muscles
                  </button>
                  {Object.keys(MUSCLE_GROUPS).map(function (mId) {
                    return (
                      <button
                        key={mId}
                        type="button"
                        data-testid={"muscle-opt-" + mId}
                        className={"pill" + (muscleFilter === mId ? " active" : "")}
                        style={{ minHeight: "32px", padding: "4px 10px", fontSize: "12px" }}
                        onClick={function () { setMuscleFilter(mId); setFilterDrawer(null); }}
                      >
                        {MUSCLE_GROUPS[mId].label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Recent Exercises Section (when not filtering) */}
              {!q && equipFilter === "All Equipment" && muscleFilter === "All Muscles" && recentExs.length > 0 && (
                <div className="stack-sm" style={{ gap: "6px" }}>
                  <div className="eyebrow">Recent Exercises</div>
                  {recentExs.map(renderRow)}
                </div>
              )}

              {/* All Matching Exercises */}
              <div className="stack-sm" style={{ gap: "6px" }}>
                <div className="row-between">
                  <span className="eyebrow">All Exercises</span>
                  <span className="body-xs tabular">{filtered.length} shown</span>
                </div>
                {filtered.length === 0 ? (
                  <div className="card" style={{ padding: "20px", textAlign: "center" }}>
                    <div style={{ fontSize: "15px", fontWeight: 700 }}>No matching exercises</div>
                    <div className="body-xs" style={{ marginTop: "4px" }}>Try clearing a filter or tap + Create to add your own.</div>
                  </div>
                ) : (
                  filtered.map(renderRow)
                )}
              </div>
            </div>
          )}

          {/* Sticky Bottom Selection Confirm Bar (Swap / Add Mode) */}
          {!creating && selectedEx && mode !== "browse" && (
            <div className="lib-sticky-bar">
              <button
                type="button"
                className="btn-primary"
                data-testid="confirm-library-selection"
                onClick={function () {
                  if (props.onSelect) props.onSelect(selectedEx);
                }}
              >
                {mode === "swap" ? ("Swap to " + selectedEx.name) : ("Add " + selectedEx.name)}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  PT.ExerciseLibraryModal = ExerciseLibraryModal;
})(typeof window !== "undefined" ? window : globalThis);
