// Results for one Casper-style attempt: answers, AI feedback and the answer guide.
import { notFound } from 'next/navigation';
import { currentUser, getCasperResponses, getOwnedCasperAttempt } from '@/lib/casper/server';
import { COMPETENCIES, MOCKS, getScenario } from '@/lib/casper/content';
import CasperResults, { type ResultItem } from './CasperResults';

export const metadata = { title: 'Casper-style results — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function CasperResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await currentUser();
  if (!user) return null;
  const attempt = await getOwnedCasperAttempt(id, user.id);
  if (!attempt) notFound();
  const rows = await getCasperResponses(id);

  const paths = rows.flatMap((r) => r.answers.map((a) => a.mediaPath).filter((p): p is string => !!p));
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data } = await supabase.storage.from('mmi-recordings').createSignedUrls(paths, 60 * 60 * 2);
    for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
  }

  const items: ResultItem[] = rows.flatMap((r) => {
    const sc = getScenario(r.scenarioId);
    if (!sc) return [];
    return [{
      id: r.id,
      position: r.position,
      title: sc.title,
      format: sc.format,
      role: sc.role ?? null,
      scene: sc.scene,
      questions: sc.questions,
      competencies: sc.competencies.map((k) => ({ key: k, label: COMPETENCIES[k].label })),
      keyPoints: sc.keyPoints,
      guide: sc.guide,
      exemplars: sc.exemplars ?? [],
      answers: r.answers.map((a) => ({ text: a.text, words: a.words, durationS: a.durationS, allowedS: a.allowedS, mediaUrl: a.mediaPath ? urls.get(a.mediaPath) ?? null : null, mediaKind: a.mime?.startsWith('audio') ? 'audio' : 'video' })),
      aiStatus: r.aiStatus,
      aiFeedback: r.aiFeedback,
      createdAt: r.createdAt.toISOString(),
    }];
  });

  return (
    <CasperResults
      attemptId={id}
      label={attempt.kind === 'single' ? 'Single scenario' : MOCKS[attempt.kind].label}
      expected={attempt.scenarioIds.length}
      startedAt={attempt.startedAt.toISOString()}
      items={items}
    />
  );
}
