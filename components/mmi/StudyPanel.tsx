// "Study this station": the framework applied to one station, plus the written guide when there is one.
import type { StudyData } from '@/lib/mmi/train/study';

export default function StudyPanel({ data, showModel }: { data: StudyData; showModel: boolean }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep">{data.typeLabel} framework</p>
        <p className="text-navy font-semibold">{data.oneLiner}</p>
        <p className="text-[13.5px] text-ink-muted mt-1">3-minute plan: {data.timePlan}</p>
      </div>
      {data.whatItTests && <p className="text-ink-soft"><strong className="text-navy">What it tests:</strong> {data.whatItTests}</p>}
      <ol className="space-y-2">
        {data.steps.map((s, i) => (
          <li key={s.key} className="rounded-md bg-surface-cool p-3 text-[14.5px]">
            <div className="font-semibold text-navy">{i + 1}. {s.label} <span className="font-normal text-ink-muted">· {s.ask}</span></div>
            {s.say && <p className="mt-1 text-ink-soft">{s.say}</p>}
          </li>
        ))}
      </ol>
      {data.goodLooksLike.length > 0 && (
        <div>
          <p className="font-semibold text-navy mb-1">What an assessor would credit</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">{data.goodLooksLike.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}
      {data.pitfalls.length > 0 && (
        <div>
          <p className="font-semibold text-navy mb-1">Common weak moves</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">{data.pitfalls.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}
      {data.followUps.length > 0 && (
        <div>
          <p className="font-semibold text-navy mb-1">Follow-up questions to try</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">{data.followUps.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}
      {showModel && data.modelAnswer && (
        <details className="rounded-md border border-line p-3">
          <summary className="cursor-pointer font-semibold text-navy">Show a model answer</summary>
          <p className="mt-2 text-[13px] text-ink-muted">One good answer, not the only one.</p>
          <p className="mt-2 whitespace-pre-wrap text-[14.5px] text-ink-soft">{data.modelAnswer}</p>
        </details>
      )}
      {data.practice.length > 0 && (
        <div>
          <p className="font-semibold text-navy mb-1">Similar prompts to practise</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">{data.practice.map((p) => <li key={p.prompt}>{p.prompt} <span className="text-ink-muted">({p.twist})</span></li>)}</ul>
        </div>
      )}
    </div>
  );
}
