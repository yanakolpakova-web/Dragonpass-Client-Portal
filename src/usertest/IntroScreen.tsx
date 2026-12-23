// The screen a participant lands on, before the portal.
//
// Deliberately says nothing about plans, badges, upgrades or anything costing
// money. The first thing the study measures is whether a mark is noticed
// unprompted, and a sentence here naming it would answer the question before
// the session starts. Scenario and think-aloud instruction only.
export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen w-screen bg-[color:var(--surface-page)] px-6">
      <div className="w-full max-w-[560px] bg-[color:var(--surface-default)] rounded-xl border border-[color:var(--border-default)] px-10 py-9">
        <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">
          Before you start
        </h1>

        <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-[color:var(--text-primary)]">
          <p>
            You look after the airport lounge programme your company offers its
            customers. Part of your job is keeping an eye on how the programme
            is doing and reporting on it to your team.
          </p>
          <p>
            On the next screen you'll see the portal where you do that. Take a
            moment to look around before the first task.
          </p>
        </div>

        <div className="mt-5 pt-5 border-t border-[color:var(--border-default)] text-[14px] leading-relaxed text-[color:var(--text-secondary)]">
          <p>
            Please keep talking as you go — what you're looking at, what you
            expect to happen, and anything that surprises you.
          </p>
          <p className="mt-3">
            This is an early prototype, so parts of it aren't finished. If
            something doesn't respond, say what you expected and carry on.
            There are no wrong answers here; we're testing the design, not you.
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="cursor-pointer mt-7 h-9 px-4 rounded-lg bg-[color:var(--primary-default)] text-[color:var(--text-inverse)] font-medium text-[14px] hover:bg-[color:var(--primary-hover)] transition-colors"
        >
          Start
        </button>
      </div>
    </div>
  );
}
