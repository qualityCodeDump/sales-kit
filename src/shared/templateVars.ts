export type TemplateVars = Record<string, string | undefined>;

const TOKEN_PATTERN = /\{([a-zA-Z0-9_]+)\}/g;

/**
 * Replaces `{token}` placeholders with trimmed values from `vars`.
 * Missing or blank values are left as their literal `{token}` string.
 */
export function applyTemplateVars(body: string, vars: TemplateVars): string {
  return body.replace(TOKEN_PATTERN, (match, token: string) => {
    const raw = vars[token];
    const value = typeof raw === 'string' ? raw.trim() : '';
    return value.length > 0 ? value : match;
  });
}

/**
 * Extracts unique `{token}` names from a template body in order of appearance.
 */
export function extractTemplateVars(body: string): string[] {
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const match of body.matchAll(TOKEN_PATTERN)) {
    const token = match[1];
    if (token && !seen.has(token)) {
      seen.add(token);
      tokens.push(token);
    }
  }
  return tokens;
}
