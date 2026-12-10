// Story bank: the student's own experiences, structured for personal questions.
import { currentUser } from '@/lib/mmi/server';
import { getBank, isEdition, type Edition } from '@/lib/mmi/content';
import { ATTRIBUTE_KEYS } from '@/lib/mmi/train/stories';
import { getPlan, listStories } from '@/lib/mmi/train/server';
import StoryBank from './StoryBank';

export const metadata = { title: 'Story bank — MMI Train — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function StoriesPage({ searchParams }: { searchParams: Promise<{ edition?: string }> }) {
  const sp = await searchParams;
  const edition: Edition = isEdition(sp.edition) ? sp.edition : 'nz';
  const { user } = await currentUser();
  if (!user) return null;
  const [plan, stories] = await Promise.all([getPlan(user.id), listStories(user.id)]);
  const bank = getBank(edition, { staging: false });
  const attributes = ATTRIBUTE_KEYS.map((k) => ({ key: k, label: bank.attributes[k].label, description: bank.attributes[k].description }));
  return (
    <StoryBank
      edition={edition}
      pro={plan === 'pro'}
      attributes={attributes}
      initial={stories.map((s) => ({ id: s.id, title: s.title, situation: s.situation, action: s.action, result: s.result, reflection: s.reflection, attributes: s.attributes, tightened: s.tightened }))}
    />
  );
}
