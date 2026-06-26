export type AIInsightSectionId = 'summary' | 'risks' | 'recommendations' | 'opportunities';

export interface AIInsightSection {
  id: AIInsightSectionId;
  title: string;
  icon: string;
  body: string;
  bullets: string[];
}

const SECTION_DEFS: Array<{
  id: AIInsightSectionId;
  title: string;
  icon: string;
  pattern: RegExp;
}> = [
  {
    id: 'summary',
    title: 'Resumen ejecutivo',
    icon: 'summarize',
    pattern: /(?:\*\*)?(?:1\.\s*)?Resumen ejecutivo(?:\*\*)?/i,
  },
  {
    id: 'risks',
    title: 'Riesgos',
    icon: 'warning_amber',
    pattern: /(?:\*\*)?(?:2\.\s*)?Riesgos(?:\s+detectados)?(?:\*\*)?/i,
  },
  {
    id: 'recommendations',
    title: 'Recomendaciones',
    icon: 'task_alt',
    pattern: /(?:\*\*)?(?:3\.\s*)?Recomendaciones(?:\*\*)?/i,
  },
  {
    id: 'opportunities',
    title: 'Oportunidades',
    icon: 'trending_up',
    pattern: /(?:\*\*)?(?:4\.\s*)?Oportunidades(?:\s+de\s+mejora)?(?:\*\*)?/i,
  },
];

function extractBullets(text: string): { body: string; bullets: string[] } {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const bullets: string[] = [];
  const bodyLines: string[] = [];

  for (const line of lines) {
    const bulletMatch = line.match(/^(?:[-•*]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1].replace(/\*\*/g, '').trim());
    } else {
      bodyLines.push(line.replace(/\*\*/g, '').trim());
    }
  }

  return {
    body: bodyLines.join(' ').trim(),
    bullets,
  };
}

export function parseAIInsight(analysis: string): AIInsightSection[] {
  const normalized = analysis.replace(/\r\n/g, '\n').trim();
  const markers: Array<{ index: number; def: (typeof SECTION_DEFS)[number] }> = [];

  for (const def of SECTION_DEFS) {
    const match = def.pattern.exec(normalized);
    if (match?.index !== undefined) {
      markers.push({ index: match.index, def });
    }
  }

  markers.sort((a, b) => a.index - b.index);

  if (markers.length === 0) {
    const fallback = extractBullets(normalized);
    return [
      {
        id: 'summary',
        title: 'Resumen ejecutivo',
        icon: 'summarize',
        body: fallback.body || normalized,
        bullets: fallback.bullets,
      },
    ];
  }

  return markers.map((marker, idx) => {
    const start = marker.index;
    const headerMatch = marker.def.pattern.exec(normalized.slice(start));
    const contentStart = start + (headerMatch?.[0].length ?? 0);
    const end = markers[idx + 1]?.index ?? normalized.length;
    const raw = normalized.slice(contentStart, end).trim();
    const parsed = extractBullets(raw);

    return {
      id: marker.def.id,
      title: marker.def.title,
      icon: marker.def.icon,
      body: parsed.body,
      bullets: parsed.bullets,
    };
  });
}

export function formatInsightMarkdown(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const withBold = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const lines = withBold.split('\n');
  const html: string[] = [];
  let inList = false;

  const closeList = (): void => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const bullet = trimmed.match(/^(?:[-•*]|\d+\.)\s+(.+)$/);
    if (bullet) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${bullet[1]}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${trimmed}</p>`);
  }

  closeList();
  return html.join('');
}
