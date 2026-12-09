// The screen a participant lands on, before the portal.
//
// Deliberately says nothing about plans, badges, upgrades or anything costing
// money. The first thing the study measures is whether a mark is noticed
// unprompted, and a sentence here naming it would answer the question before
// the session starts. Scenario and think-aloud instruction only.
export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen w-screen bg-[#f9fafb] px-6">
      <div className="w-full max-w-[560px] bg-white rounded-xl border border-[#e5e7eb] px-10 py-9">
        <h1 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">
          Before you start
        </h1>

        <div className="mt-5 space-y-4 font-['Cabin',sans-serif] text-[14px] leading-relaxed text-[#0a2333]">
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

        <div className="mt-5 pt-5 border-t border-[#e5e7eb] font-['Cabin',sans-serif] text-[13px] leading-relaxed text-[#586e7d]">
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
          className="cursor-pointer mt-7 h-9 px-4 rounded-lg bg-[#0a2333] text-white font-['Cabin',sans-serif] font-medium text-[13px] hover:bg-[#152c3c] transition-colors"
        >
          Start
        </button>
      </div>
    </div>
  );
}
