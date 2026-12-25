// Personal Trainer — Coach Tab (Weekly Review, Pain Flags, Preferences & Data/Cloud Sync)
(function (root) {
  var PT = root.PT = root.PT || {};

  function CoachTab(props) {
    var Icons = PT.Icons;
    var state = props.state;
    var review = PT.generateWeeklyReview(state);
    var activeFlags = (state.painFlags || []).filter(function (f) { return f.active; });

    var ghOpenState = React.useState(false);
    var ghOpen = ghOpenState[0], setGhOpen = ghOpenState[1];
    var ghTokenState = React.useState("");
    var ghToken = ghTokenState[0], setGhToken = ghTokenState[1];
    var ghMsgState = React.useState("");
    var ghMsg = ghMsgState[0], setGhMsg = ghMsgState[1];
    var importMsgState = React.useState("");
    var importMsg = importMsgState[0], setImportMsg = importMsgState[1];

    var ghStatus = PT.getGitHubStatus();
    var fileRef = React.useRef(null);

    function handleImportFile(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var imported = PT.parseImportedJSON(String(reader.result || ""));
          props.onImportState(imported);
          setImportMsg("Backup restored cleanly.");
        } catch (err) {
          setImportMsg("Import failed: " + err.message);
        }
      };
      reader.readAsText(file);
    }

    function handleGitHubSync() {
      setGhMsg("Syncing...");
      PT.syncToGitHub(state, ghToken || undefined).then(function () {
        setGhToken("");
        setGhMsg("Backed up to GitHub.");
      }).catch(function (err) {
        setGhMsg(err.message || "Sync failed.");
      });
    }

    return (
      <div className="screen-scroll stack-lg">
        <div>
          <div className="eyebrow">Coaching &amp; Settings</div>
          <h1 className="h1" style={{ marginTop: "2px" }}>Coach</h1>
        </div>

        {/* Auto-Generated Weekly Coach Review */}
        <div className="card-accent stack-md" data-testid="weekly-coach-review">
          <div className="row-between">
            <h2 className="h2">Weekly Coach Review</h2>
            <span className="badge badge-accent tabular">{review.sessionsDone} / {review.weeklyTarget} this wk</span>
          </div>

          <div className="stack-sm">
            <div className="eyebrow" style={{ color: "var(--green)" }}>Wins</div>
            {review.wins.map(function (w, i) {
              return <div key={i} style={{ fontSize: "15px" }}>{w}</div>;
            })}
          </div>

          <div className="divider" />

          <div className="stack-sm">
            <div className="eyebrow" style={{ color: "var(--accent)" }}>Focus Areas</div>
            {review.focus.map(function (f, i) {
              return <div key={i} className="body-sm" style={{ color: "var(--text)" }}>{f}</div>;
            })}
          </div>

          <div className="coach-note">
            <strong>Next Target:</strong> {review.nextTarget}
          </div>

          {review.adaptiveHint && (
            <div className="card" style={{ padding: "12px 14px", background: "var(--surface)" }}>
              <div style={{ fontWeight: 600, fontSize: "14px" }}>{review.adaptiveHint.title}</div>
              <div className="body-xs" style={{ marginTop: "4px" }}>{review.adaptiveHint.message}</div>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: "40px", marginTop: "10px", fontSize: "13px", color: "var(--accent)", borderColor: "var(--accent-border)" }}
                onClick={function () { props.onUpdateProfile({ weeklyTarget: review.adaptiveHint.suggestedTarget }); }}
              >
                Adjust target to {review.adaptiveHint.suggestedTarget} days/week
              </button>
            </div>
          )}
        </div>

        {/* Active Joint / Pain Flags */}
        <div className="card stack-md">
          <div className="row-between">
            <h2 className="h3">Active Joint &amp; Ache Flags</h2>
            <span className={"badge " + (activeFlags.length ? "badge-amber" : "badge-green")}>
              {activeFlags.length ? (activeFlags.length + " active") : "All clear"}
            </span>
          </div>
          {activeFlags.length === 0 ? (
            <div className="body-sm">
              No active pain flags. Tap "Something Hurts" during any workout if a joint feels off and we'll adapt immediately.
            </div>
          ) : (
            <div className="stack-sm">
              {activeFlags.map(function (f) {
                return (
                  <div key={f.id} className="row-between" style={{ padding: "10px 12px", borderRadius: "12px", background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                    <div>
                      <div style={{ fontSize: "15px", fontWeight: 600, textTransform: "capitalize" }}>
                        {f.joint.replace("_", " ")} · {f.severity}
                      </div>
                      <div className="body-xs">{f.note} ({f.createdAt})</div>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ width: "auto", minHeight: "38px", padding: "6px 12px", fontSize: "13px" }}
                      onClick={function () { props.onClearPainFlag(f.id); }}
                    >
                      Clear
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Coaching Preferences */}
        <div className="card stack-md">
          <h2 className="h3">Coaching Preferences</h2>

          <div className="stack-sm" style={{ gap: "6px" }}>
            <div className="eyebrow">Weekly Target</div>
            <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              {[2, 3, 4].map(function (n) {
                return (
                  <button
                    key={n}
                    type="button"
                    className={"seg-btn" + (state.profile.weeklyTarget === n ? " active-accent" : "")}
                    onClick={function () { props.onUpdateProfile({ weeklyTarget: n }); }}
                  >
                    {n} days / wk
                  </button>
                );
              })}
            </div>
          </div>

          <div className="stack-sm" style={{ gap: "6px" }}>
            <div className="eyebrow">Default Location</div>
            <div className="segmented" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                className={"seg-btn" + (state.profile.defaultLocation === "gym" ? " active-accent" : "")}
                onClick={function () { props.onUpdateProfile({ defaultLocation: "gym" }); }}
              >
                <Icons.Dumbbell size={16} /> Gym
              </button>
              <button
                type="button"
                className={"seg-btn" + (state.profile.defaultLocation === "home" ? " active-accent" : "")}
                onClick={function () { props.onUpdateProfile({ defaultLocation: "home" }); }}
              >
                <Icons.Home size={16} /> Home
              </button>
            </div>
          </div>
        </div>

        {/* Data & Cloud Sync */}
        <div className="card stack-md">
          <div>
            <h2 className="h3">Data &amp; Cloud Sync</h2>
            <div className="body-xs" style={{ marginTop: "3px" }}>
              100% offline-first: every workout saves instantly on your iPhone. Add to Home Screen to keep storage permanent.
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <button type="button" className="btn-secondary" onClick={function () { PT.exportJSON(state); }}>
              <Icons.Download size={16} /> Export JSON
            </button>
            <button type="button" className="btn-secondary" onClick={function () { fileRef.current && fileRef.current.click(); }}>
              <Icons.Upload size={16} /> Import JSON
            </button>
          </div>
          <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: "none" }} onChange={handleImportFile} />

          <button type="button" className="btn-secondary" onClick={function () { PT.exportCSV(state); }}>
            <Icons.Download size={16} /> Export Workout History (CSV)
          </button>

          {importMsg && <div className="body-sm" style={{ color: "var(--green)" }}>{importMsg}</div>}

          <div className="divider" />

          <button
            type="button"
            className="row-between"
            style={{ width: "100%", minHeight: "44px" }}
            onClick={function () { setGhOpen(!ghOpen); }}
          >
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "14px", fontWeight: 600 }}>GitHub Backup (Optional Fallback)</div>
              <div className="body-xs">{ghStatus.connected ? ("Connected to " + ghStatus.repo) : "Not connected"}</div>
            </div>
            <Icons.ChevronRight size={18} />
          </button>

          {ghOpen && (
            <div className="stack-sm" style={{ paddingTop: "4px" }}>
              <input
                type="password"
                className="field"
                placeholder="Paste GitHub personal access token"
                value={ghToken}
                onChange={function (e) { setGhToken(e.target.value); }}
              />
              <div className="row gap-8">
                <button type="button" className="btn-primary" style={{ minHeight: "44px" }} onClick={handleGitHubSync}>
                  Back Up Now
                </button>
                {ghStatus.connected && (
                  <button type="button" className="btn-danger-soft" onClick={function () { PT.disconnectGitHub(); setGhMsg("Disconnected."); }}>
                    Disconnect
                  </button>
                )}
              </div>
              {ghMsg && <div className="body-xs">{ghMsg}</div>}
            </div>
          )}
        </div>
      </div>
    );
  }

  PT.CoachTab = CoachTab;
})(typeof window !== "undefined" ? window : globalThis);
