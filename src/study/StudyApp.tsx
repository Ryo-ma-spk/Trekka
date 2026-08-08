import { useEffect, useMemo, useState } from "react";
import { BottomNav, type Tab } from "./components/BottomNav";
import { SetupScreen } from "./components/SetupScreen";
import { SwipeSession } from "./components/SwipeSession";
import { TodayScreen } from "./screens/TodayScreen";
import { MapScreen } from "./screens/MapScreen";
import { StatsScreen } from "./screens/StatsScreen";
import { useStudyStore } from "./hooks/useStudyStore";
import { buildStatuses } from "./logic/mastery";
import { pickNext, summarize } from "./logic/pace";
import { POINTS, findFaculty } from "./data/curriculum";
import type { KnowledgePoint } from "./types";
import "./study.css";

export function StudyApp() {
  const { state, setTarget, recordAttempt, reset, seedDemo } = useStudyStore();
  const [tab, setTab] = useState<Tab>("today");
  const [session, setSession] = useState<KnowledgePoint[] | null>(null);
  const [editingTarget, setEditingTarget] = useState(false);

  // 既存アプリの body スタイル（flex 中央寄せ）を打ち消す
  useEffect(() => {
    document.body.classList.add("study-mode");
    return () => document.body.classList.remove("study-mode");
  }, []);

  const faculty = state.target
    ? findFaculty(state.target.universityId, state.target.facultyId).faculty
    : null;

  const statuses = useMemo(
    () => buildStatuses(POINTS, state.attempts, faculty),
    [state.attempts, faculty]
  );

  const summary = useMemo(
    () =>
      summarize(
        statuses,
        state.attempts,
        state.target?.examDate ?? new Date().toISOString().slice(0, 10)
      ),
    [statuses, state.attempts, state.target]
  );

  const next = useMemo(() => pickNext(statuses), [statuses]);

  if (!state.target || editingTarget) {
    return (
      <div className="study-app">
        <SetupScreen
          initial={state.target}
          onSave={(target) => {
            setTarget(target);
            setEditingTarget(false);
          }}
          onCancel={state.target ? () => setEditingTarget(false) : undefined}
        />
      </div>
    );
  }

  if (session) {
    return (
      <div className="study-app">
        <SwipeSession
          points={session}
          onRecord={recordAttempt}
          onClose={() => setSession(null)}
        />
      </div>
    );
  }

  const start = (points: KnowledgePoint[]) => {
    if (points.length > 0) setSession(points);
  };

  return (
    <div className="study-app">
      <main className="study-main">
        {tab === "today" && (
          <>
            <TodayScreen
              statuses={statuses}
              summary={summary}
              next={next}
              onStart={start}
            />
            {state.attempts.length === 0 && (
              <button className="btn-ghost wide" onClick={seedDemo}>
                動作確認用のデモ履歴を入れる
              </button>
            )}
          </>
        )}

        {tab === "map" && <MapScreen statuses={statuses} onStart={start} />}

        {tab === "me" && (
          <StatsScreen
            statuses={statuses}
            summary={summary}
            target={state.target}
            onEditTarget={() => setEditingTarget(true)}
            onReset={reset}
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
