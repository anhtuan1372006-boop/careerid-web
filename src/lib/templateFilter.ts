import { normalizeSearch } from '@/lib/vietnamese';
import type { TemplateMeta } from '@/types/cv';

export type FilterGroup = 'tat-ca' | 'sinh-vien' | 'chuyen-nghiep' | 'sang-tao';

export function filterTemplates(
  templates: TemplateMeta[],
  query: string,
  group: FilterGroup,
): TemplateMeta[] {
  const normQ = normalizeSearch(query);
  return templates.filter((tpl) => {
    const matchesGroup = group === 'tat-ca' || tpl.categories.includes(group);
    if (!matchesGroup) return false;
    if (!normQ) return true;
    const haystack = normalizeSearch(
      `${tpl.name} ${tpl.homeName} ${tpl.description} ${tpl.featuredRole} ${tpl.keywords.join(' ')}`,
    );
    return haystack.includes(normQ);
  });
}
