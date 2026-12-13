import Anthropic from '@anthropic-ai/sdk';
export const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
export function client(){ return process.env.ANTHROPIC_API_KEY ? new Anthropic() : null; }
export function parseJSON(text){ const m=text.match(/\{[\s\S]*\}|\[[\s\S]*\]/); return m?JSON.parse(m[0]):null; }
