// Starts a Casper-style sitting. Scenarios are chosen on the server (once) so
// the client runner gets a stable list; the attempt row is created on Start.
import { redirect } from 'next/navigation';
import { currentUser, getSeenScenarioIds } from '@/lib/casper/server';
import { MOCKS, getScenarios, pickScenarios } from '@/lib/casper/content';
import { transcriptionConfigured } from '@/lib/mmi/transcribe';
import CasperRunner from './CasperRunner';

export const metadata = { title: 'Casper-style test — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function CasperSession({ searchParams }: { searchParams: Promise<{ mode?: string; scenario?: string }> }) {
  const params = await searchParams;
  const { user } = await currentUser();
  if (!user) return null;
  const pool = getScenarios();

  if (params.scenario) {
    const sc = pool.find((s) => s.id === params.scenario);
    if (!sc) redirect('/app/casper');
    return <CasperRunner userId={user.id} kind="single" label="Single scenario practice" scenarios={[sc]} serverTranscribe={transcriptionConfigured()} />;
  }
  const kind = params.mode === 'half' ? 'half' : 'full';
  const scenarios = pickScenarios(pool, kind, await getSeenScenarioIds(user.id));
  if (!scenarios.length) redirect('/app/casper');
  return <CasperRunner userId={user.id} kind={kind} label={MOCKS[kind].label} scenarios={scenarios} serverTranscribe={transcriptionConfigured()} />;
}
