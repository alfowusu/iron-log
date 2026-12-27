// Personal Trainer — Coach Tab (Encouraging Weekly Review, Pain Flags, Appearance & Data Sync)
(function (root) {
  var PT = root.PT = root.PT || {};


  // ── Cloud Sync (Cross-Device) card ───────────────────────────────────────
  function useCloudStatus() {
    var cs = PT.cloudSync;
    var st = React.useState(function () { return cs ? cs.getStatus() : { available: false, signedIn: false }; });
    var status = st[0], setStatus = st[1];
    React.useEffect(function () {
      if (!cs) return;
      setStatus(cs.getStatus());
      var unsub = cs.subscribe(function (s) { setStatus(s); });
      var tick = setInterval(function () { setStatus(cs.getStatus()); }, 30000);
      return function () { unsub(); clearInterval(tick); };
    }, []);
    return status;
  }

  function CloudSyncCard() {
    var cs = PT.cloudSync;
    var status = useCloudStatus();
    var modeState = React.useState("signin"); // signin | create
    var mode = modeState[0], setMode = modeState[1];
    var emailState = React.useState("");
    var email = emailState[0], setEmail = emailState[1];
    var pwState = React.useState("");
    var pw = pwState[0], setPw = pwState[1];
    var busyState = React.useState("");
    var busy = busyState[0], setBusy = busyState[1];
    var localErrState = React.useState("");
    var localErr = localErrState[0], setLocalErr = localErrState[1];

    if (!cs) return null;

    function run(label, promise) {
      setLocalErr("");
      setBusy(label);
      promise.then(function () { setBusy(""); setPw(""); }).catch(function (err) {
        setBusy("");
        setLocalErr(cs.friendlyError(err));
      });
    }
    function submitEmail(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!email.trim()) { setLocalErr("Please enter your email."); return; }
      if (!pw) { setLocalErr("Please enter your password."); return; }
      if (mode === "create" && pw.length < 6) { setLocalErr("Password needs at least 6 characters."); return; }
      run("email", mode === "create" ? cs.createAccount(email, pw) : cs.signInEmail(email, pw));
    }
    function forgot() {
      if (!email.trim()) { setLocalErr("Enter your email above first, then tap Forgot password."); return; }
      run("reset", cs.resetPassword(email));
    }

    var err = localErr || status.error || "";
    var label = cs.describeStatus(status);
    var dotColor = status.phase === "synced" ? "var(--green)" : status.phase === "syncing" ? "var(--cobalt)" : status.phase === "error" ? "var(--red)" : "var(--amber)";

    return (
      <div className="cloud-sync-card stack-md" data-testid="cloud-sync-card">
        <div className="row-between" style={{ alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <div style={{ minWidth: 0 }}>
            <div className="row gap-8" style={{ alignItems: "center" }}>
              <span className="cloud-sync-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.34 8.5 4.5 4.5 0 0 0 6.5 19z" /><path d="M12 12v5" /><path d="m9.5 14.5 2.5-2.5 2.5 2.5" /></svg>
              </span>
              <div style={{ fontSize: "15px", fontWeight: 800, whiteSpace: "nowrap" }}>Cloud Sync (Cross-Device)</div>
            </div>
          </div>
          {status.signedIn && (
            <span className="cloud-sync-badge" data-testid="cloud-sync-badge">
              <span className="cloud-sync-dot" style={{ background: dotColor }} />
              {label}
            </span>
          )}
        </div>

        {!status.signedIn ? (
          <div className="stack-md">
            <div className="body-sm">Sign in once to automatically sync workouts, PRs, and notes across any phone or browser.</div>
            {!status.available && (
              <div className="body-xs" style={{ color: "var(--amber)", fontWeight: 600 }}>Cloud sync is loading or unavailable offline. Your workouts are always saved on this phone.</div>
            )}
            <button type="button" className="btn-google" data-testid="cloud-google-btn" disabled={!!busy || !status.available} onClick={function () { run("google", cs.signInGoogle()); }}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              {busy === "google" ? "Opening Google…" : "Continue with Google"}
            </button>

            <div className="cloud-sync-or"><span>or use email &amp; password</span></div>

            <div className="segmented" role="tablist" aria-label="Email sign-in mode" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <button type="button" role="tab" aria-selected={mode === "signin"} className={"seg-btn" + (mode === "signin" ? " active" : "")} data-testid="cloud-mode-signin" onClick={function () { setMode("signin"); setLocalErr(""); }}>Sign In</button>
              <button type="button" role="tab" aria-selected={mode === "create"} className={"seg-btn" + (mode === "create" ? " active" : "")} data-testid="cloud-mode-create" onClick={function () { setMode("create"); setLocalErr(""); }}>Create Account</button>
            </div>
            <form className="stack-sm" onSubmit={submitEmail} autoComplete="on">
              <input className="field" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" placeholder="Email" aria-label="Email" data-testid="cloud-email" value={email} onChange={function (e) { setEmail(e.target.value); }} />
              <input className="field" type="password" autoComplete={mode === "create" ? "new-password" : "current-password"} placeholder={mode === "create" ? "Password (6+ characters)" : "Password"} aria-label="Password" data-testid="cloud-password" value={pw} onChange={function (e) { setPw(e.target.value); }} />
              <button type="submit" className="btn-primary" data-testid="cloud-email-submit" disabled={!!busy || !status.available} style={{ minHeight: "46px" }}>
                {busy === "email" ? "Please wait…" : (mode === "create" ? "Create Account & Sync" : "Sign In & Sync")}
              </button>
            </form>
            <div className="row-between">
              <button type="button" className="btn-ghost" data-testid="cloud-forgot" style={{ minHeight: "36px", fontSize: "13px", padding: "4px 0" }} onClick={forgot}>Forgot password?</button>
              <span className="body-xs" style={{ textAlign: "right" }}>Works best inside the<br />Home Screen app</span>
            </div>
          </div>
        ) : (
          <div className="stack-md">
            <div>
              <div className="body-xs">Signed in as</div>
              <div data-testid="cloud-signed-email" style={{ fontSize: "15px", fontWeight: 700, wordBreak: "break-all" }}>{status.email}</div>
            </div>
            <div className="body-xs">Workouts save instantly on this phone, then sync to your private cloud automatically. Opening the app on another device pulls the latest.</div>
            <div className="row gap-8">
              <button type="button" className="btn-primary" data-testid="cloud-sync-now" style={{ flex: 1, minHeight: "44px", boxShadow: "none" }} disabled={status.phase === "syncing"} onClick={function () { cs.syncNow("manual"); }}>
                {status.phase === "syncing" ? "Syncing…" : "Sync Now"}
              </button>
              <button type="button" className="btn-secondary" data-testid="cloud-sign-out" style={{ flex: 1, minHeight: "44px" }} onClick={function () { cs.signOut(); }}>Sign Out</button>
            </div>
          </div>
        )}

        {err && <div className="body-sm" data-testid="cloud-error" role="alert" style={{ color: "var(--red)", fontWeight: 600 }}>{err}</div>}
        {!err && status.message && <div className="body-sm" data-testid="cloud-message" style={{ color: "var(--green)", fontWeight: 600 }}>{status.message}</div>}
      </div>
    );
  }

  function CloudStatusPill() {
    var cs = PT.cloudSync;
    var status = useCloudStatus();
    if (!cs || !status.signedIn) return null;
    var label = cs.describeStatus(status);
    var dotColor = status.phase === "synced" ? "var(--green)" : status.phase === "syncing" ? "var(--cobalt)" : status.phase === "error" ? "var(--red)" : "var(--amber)";
    return (
      <span className="cloud-sync-badge cloud-sync-badge-subtle" data-testid="today-cloud-status" title={label}>
        <span className="cloud-sync-dot" style={{ background: dotColor }} />
        {status.phase === "synced" ? "Cloud synced" : label}
      </span>
    );
  }

  function CoachTab(props) {
    var Icons = PT.Icons;
    var state = props.state;
    var review = PT.generateWeeklyReview(state);
    var intel = PT.getCoachingIntelligence ? PT.getCoachingIntelligence(state) : { stepDowns: [], reintroductions: [], needsExposure: [] };
    var activeFlags = (state.painFlags || []).filter(function (f) { return f.active; });
    var theme = (state.profile && state.profile.theme) || "light";
    var soundEnabled = !(state.profile && state.profile.soundEnabled === false);
    var askQState = React.useState("why_weights");
    var askQ = askQState[0], setAskQ = askQState[1];
    var askAnswer = PT.answerCoachQuestion(state, askQ);
    var quickMsgState = React.useState("");
    var quickMsg = quickMsgState[0], setQuickMsg = quickMsgState[1];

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
    var resetConfirmState = React.useState(null); // null | "block" | "setup" | "clear"
    var resetConfirm = resetConfirmState[0], setResetConfirm = resetConfirmState[1];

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

        {/* Encouraging Weekly Coach Review Hero Card */}
        <div className="hero-workout-card" data-testid="weekly-coach-review">
          <div className="hero-banner hero-banner-B">
            <div className="row-between" style={{ position: "relative", zIndex: 1 }}>
              <span className="hero-pill">Weekly Check-In</span>
              <span className="hero-pill tabular">{review.sessionsDone} / {review.weeklyTarget} this wk</span>
            </div>
            <h2 className="h2" style={{ color: "#FFFFFF", marginTop: "10px", position: "relative", zIndex: 1 }}>
              Weekly Coach Review
            </h2>
          </div>

          <div className="hero-body stack-md">
            <div className="coach-note coach-note-green stack-sm" style={{ gap: "4px" }}>
              <div className="eyebrow" style={{ color: "var(--green)" }}>Wins This Week</div>
              {review.wins.map(function (w, i) {
                return <div key={i} style={{ fontSize: "14px", fontWeight: 600 }}>{w}</div>;
              })}
            </div>

            <div className="stack-sm" style={{ gap: "6px" }}>
              <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Focus Areas</div>
              {review.focus.map(function (f, i) {
                return <div key={i} className="body-sm" style={{ color: "var(--text)" }}>{f}</div>;
              })}
            </div>

            <div className="coach-note">
              <strong>Next Target:</strong> {review.nextTarget}
            </div>

            {review.adaptiveHint && (
              <div className="card" style={{ padding: "14px", background: "var(--accent-soft)", borderColor: "var(--accent-border)" }}>
                <div style={{ fontWeight: 700, fontSize: "15px" }}>{review.adaptiveHint.title}</div>
                <div className="body-xs" style={{ marginTop: "4px", color: "var(--text-2)" }}>{review.adaptiveHint.message}</div>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minHeight: "44px", marginTop: "10px", fontSize: "14px", boxShadow: "none" }}
                  onClick={function () { props.onUpdateProfile({ weeklyTarget: review.adaptiveHint.suggestedTarget }); }}
                >
                  Adjust target to {review.adaptiveHint.suggestedTarget} days/week
                </button>
              </div>
            )}
          </div>
        </div>


        {/* Multi-Session Coaching Intelligence: Step-Downs, Re-Introductions & Exposure */}
        <div className="card-elevated stack-md" data-testid="coach-intelligence-card">
          <div className="row-between">
            <div>
              <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Adaptive PT Memory</div>
              <h2 className="h2" style={{ fontSize: "18px", marginTop: "2px" }}>Struggle &amp; Exposure Intelligence</h2>
            </div>
            <span className="badge badge-cobalt tabular">
              {intel.stepDowns.length + intel.reintroductions.length + intel.needsExposure.length} active
            </span>
          </div>

          {intel.stepDowns.length === 0 && intel.reintroductions.length === 0 && intel.needsExposure.length === 0 ? (
            <div className="coach-note coach-note-green">
              Every core movement is progressing cleanly right now—no struggle streaks or neglected patterns detected. If any lift feels like a grind two sessions in a row, I'll step you to a smoother alternative and re-introduce it automatically.
            </div>
          ) : (
            <div className="stack-sm">
              {intel.stepDowns.map(function (sd) {
                return (
                  <div key={"csd_" + sd.origExId} className="card stack-sm" data-testid={"coach-stepdown-" + sd.origExId} style={{ padding: "13px", borderColor: "var(--accent-border)", background: "var(--accent-soft)", boxShadow: "none", gap: "6px" }}>
                    <div className="row-between">
                      <span className="badge badge-accent">Step-Down · {sd.sessionsLeft} session{sd.sessionsLeft === 1 ? "" : "s"} left</span>
                      <button
                        type="button"
                        className="btn-ghost"
                        data-testid={"coach-keep-orig-" + sd.origExId}
                        style={{ fontSize: "12.5px", padding: "3px 8px", fontWeight: 700 }}
                        onClick={function () { if (props.onKeepOriginalExercise) props.onKeepOriginalExercise(sd.origExId); }}
                      >
                        Keep original
                      </button>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 700 }}>{sd.origName} → {sd.altName}</div>
                    <div className="body-xs" style={{ color: "var(--text)" }}>{sd.reason}</div>
                  </div>
                );
              })}

              {intel.reintroductions.map(function (re) {
                return (
                  <div key={"cre_" + re.origExId} className="card stack-sm" data-testid={"coach-reintro-" + re.origExId} style={{ padding: "13px", borderColor: "var(--green-border)", background: "var(--green-soft)", boxShadow: "none", gap: "6px" }}>
                    <div className="row-between">
                      <span className="badge badge-green">Re-Introducing</span>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ fontSize: "12.5px", padding: "3px 8px" }}
                        onClick={function () { if (props.onDismissReintro) props.onDismissReintro(re.origExId); }}
                      >
                        Dismiss
                      </button>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 700 }}>
                      {re.origName}{re.calibratedWeight > 0 ? (" @ " + re.calibratedWeight + " lb") : ""}
                    </div>
                    <div className="body-xs" style={{ color: "var(--text)" }}>{re.reason}</div>
                  </div>
                );
              })}

              {intel.needsExposure.map(function (ne) {
                return (
                  <div key={"cne_" + ne.exId} className="card stack-sm" data-testid={"coach-exposure-" + ne.exId} style={{ padding: "13px", background: "var(--surface-2)", boxShadow: "none", gap: "6px" }}>
                    <div className="row-between">
                      <span className="badge badge-cobalt">Needs More Exposure</span>
                      <div className="row gap-6">
                        {props.onInspectExercise && (
                          <button
                            type="button"
                            className="ex-info-btn ex-info-btn-sm"
                            aria-label={"Details for " + ne.name}
                            onClick={function () { props.onInspectExercise(ne.exId, "summary"); }}
                          >
                            i
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ fontSize: "12px", padding: "2px 6px" }}
                          onClick={function () { if (props.onDismissExposure) props.onDismissExposure(ne.exId); }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 700 }}>{ne.name} <span className="body-xs">({ne.patternLabel})</span></div>
                    <div className="body-xs" style={{ color: "var(--text-2)" }}>{ne.reason}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Interactive Smart Coach Q&A / Quick Adjust */}
        <div className="card-elevated stack-md" data-testid="ask-coach-card">
          <div>
            <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Smart PT Desk</div>
            <h2 className="h3" style={{ marginTop: "2px" }}>Ask Coach / Quick Adjust</h2>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
            {[
              { id: "why_weights",      label: "Why these weights?" },
              { id: "sore_body",        label: "I'm feeling sore" },
              { id: "two_days",         label: "Only 2 days this week" },
              { id: "muscle_balance",   label: "Muscle balance?" },
              { id: "fat_loss_protein", label: "Fat-loss & protein" }
            ].map(function (q) {
              var on = askQ === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  data-testid={"ask-q-" + q.id}
                  className={"pill" + (on ? " active" : "")}
                  style={{ fontSize: "12.5px", minHeight: "34px", padding: "5px 11px" }}
                  onClick={function () { setAskQ(q.id); setQuickMsg(""); }}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
          <div className="coach-note stack-sm" data-testid="ask-coach-answer" style={{ gap: "8px" }}>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text)" }}>{askAnswer.title}</div>
            <div style={{ fontSize: "13.5px", lineHeight: 1.5, color: "var(--text-2)" }}>{askAnswer.body}</div>
            {askAnswer.action && (
              <button
                type="button"
                className="btn-primary"
                data-testid="ask-coach-action-btn"
                style={{ minHeight: "40px", fontSize: "13.5px", marginTop: "2px" }}
                onClick={function () {
                  if (askAnswer.action.type === "set_readiness_low" && props.onQuickReadinessLow) {
                    props.onQuickReadinessLow();
                    setQuickMsg("Today switched to Low Energy mode — lighter load & 1 fewer set.");
                  } else if (askAnswer.action.type === "set_target_2") {
                    props.onUpdateProfile({ weeklyTarget: 2 });
                    setQuickMsg("Weekly target updated to 2 days/week.");
                  }
                }}
              >
                {askAnswer.action.label}
              </button>
            )}
            {quickMsg && <div className="body-xs" style={{ color: "var(--green)", fontWeight: 700 }}>{quickMsg}</div>}
          </div>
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
                  <div key={f.id} className="row-between" style={{ padding: "12px 14px", borderRadius: "14px", background: "var(--amber-soft)", border: "1px solid var(--amber-border)" }}>
                    <div>
                      <div style={{ fontSize: "15px", fontWeight: 700, textTransform: "capitalize" }}>
                        {f.joint.replace("_", " ")} · {f.severity}
                      </div>
                      <div className="body-xs">{f.note} ({f.createdAt})</div>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ width: "auto", minHeight: "38px", padding: "6px 14px", fontSize: "13px" }}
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

        {/* Coaching Preferences + Appearance Toggle */}
        <div className="card stack-md">
          <h2 className="h3">Coaching Preferences</h2>

          <div className="stack-sm" style={{ gap: "6px" }}>
            <div className="eyebrow">Appearance</div>
            <div className="segmented" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                data-testid="theme-light"
                className={"seg-btn" + (theme === "light" ? " active-accent" : "")}
                onClick={function () { props.onUpdateProfile({ theme: "light" }); }}
              >
                <Icons.Sun size={16} /> Light Athletic
              </button>
              <button
                type="button"
                data-testid="theme-dark"
                className={"seg-btn" + (theme === "dark" ? " active-accent" : "")}
                onClick={function () { props.onUpdateProfile({ theme: "dark" }); }}
              >
                <Icons.Moon size={16} /> Dark
              </button>
            </div>
          </div>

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

          <CloudSyncCard />

          <div className="divider" />
          <div className="eyebrow">Other backup options</div>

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

          {importMsg && <div className="body-sm" style={{ color: "var(--green)", fontWeight: 600 }}>{importMsg}</div>}

          <div className="divider" />

          <button
            type="button"
            className="row-between"
            style={{ width: "100%", minHeight: "44px" }}
            onClick={function () { setGhOpen(!ghOpen); }}
          >
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "14px", fontWeight: 700 }}>GitHub Backup (Optional Fallback)</div>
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
                <button type="button" className="btn-primary" style={{ minHeight: "44px", boxShadow: "none" }} onClick={handleGitHubSync}>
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

        {/* Reset & Setup */}
        <div className="card stack-sm" data-testid="reset-setup-section">
          <div>
            <h2 className="h3">Reset &amp; Setup</h2>
            <div className="body-xs" style={{ marginTop: "3px" }}>Every reset asks you to confirm first, so nothing gets wiped by accident.</div>
          </div>

          <button type="button" className="exit-option" data-testid="restart-block-btn" onClick={function () { setResetConfirm(resetConfirm === "block" ? null : "block"); }}>
            <span className="exit-option-icon" style={{ background: "var(--cobalt-soft)", color: "var(--cobalt)" }}><Icons.Plan size={18} /></span>
            <span>
              <span className="exit-option-title">Restart 6-Week Block</span>
              <span className="exit-option-sub">Go back to Week 1 · Day A. Keeps all workout history and PRs.</span>
            </span>
          </button>
          {resetConfirm === "block" && (
            <div className="stack-sm" data-testid="restart-block-confirm" style={{ padding: "10px 12px", borderRadius: "12px", background: "var(--cobalt-soft)" }}>
              <div className="body-xs" style={{ color: "var(--text)" }}>Restart your block at Week 1, Day A? Your {(state.workouts || []).length} logged {(state.workouts || []).length === 1 ? "session stays" : "sessions stay"} saved, along with your PRs.</div>
              <div className="row gap-8">
                <button type="button" className="btn-primary" data-testid="restart-block-confirm-btn" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); props.onRestartBlock(); }}>Yes, Restart Block</button>
                <button type="button" className="btn-secondary" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); }}>Cancel</button>
              </div>
            </div>
          )}

          <button type="button" className="exit-option" data-testid="rerun-setup-btn" onClick={function () { setResetConfirm(resetConfirm === "setup" ? null : "setup"); }}>
            <span className="exit-option-icon" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}><Icons.Sparkle size={18} /></span>
            <span>
              <span className="exit-option-title">Re-run Initial Setup</span>
              <span className="exit-option-sub">Redo the 4-step intake, prefilled with your current goals and preferences.</span>
            </span>
          </button>
          {resetConfirm === "setup" && (
            <div className="stack-sm" data-testid="rerun-setup-confirm" style={{ padding: "10px 12px", borderRadius: "12px", background: "var(--accent-soft)" }}>
              <div className="body-xs" style={{ color: "var(--text)" }}>Open the setup questions again? Your workout history stays exactly as it is.</div>
              <div className="row gap-8">
                <button type="button" className="btn-primary" data-testid="rerun-setup-confirm-btn" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); props.onRerunSetup(); }}>Yes, Open Setup</button>
                <button type="button" className="btn-secondary" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); }}>Cancel</button>
              </div>
            </div>
          )}

          <button type="button" className="exit-option" data-testid="clear-all-data-btn" onClick={function () { setResetConfirm(resetConfirm === "clear" ? null : "clear"); }}>
            <span className="exit-option-icon" style={{ background: "var(--red-soft)", color: "var(--red)" }}><Icons.Close size={18} /></span>
            <span>
              <span className="exit-option-title" style={{ color: "var(--red)" }}>Clear All Data</span>
              <span className="exit-option-sub">Factory reset: removes every workout, PR, and setting. Handy for wiping test runs.</span>
            </span>
          </button>
          {resetConfirm === "clear" && (
            <div className="stack-sm" data-testid="clear-all-confirm" style={{ padding: "10px 12px", borderRadius: "12px", background: "var(--red-soft)" }}>
              <div className="body-xs" style={{ color: "var(--text)", fontWeight: 600 }}>This permanently deletes all {(state.workouts || []).length} logged sessions, PRs, body metrics, and preferences, and starts fresh from setup. Export a JSON backup first if you might want it back.</div>
              <div className="row gap-8">
                <button type="button" className="btn-danger" data-testid="clear-all-confirm-btn" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); props.onClearAllData(); }}>Delete Everything</button>
                <button type="button" className="btn-secondary" style={{ flex: 1, minHeight: "40px", fontSize: "13px" }} onClick={function () { setResetConfirm(null); }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  PT.CoachTab = CoachTab;
  PT.CloudStatusPill = CloudStatusPill;
})(typeof window !== "undefined" ? window : globalThis);
