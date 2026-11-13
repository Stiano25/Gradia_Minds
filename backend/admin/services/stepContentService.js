// Generates, stores and approves the story contexts for skill-map steps. DeepSeek (via the shared provider) writes only the
// stories of word problems; engine/content/stepContent.js validates them. The Show me and why words are written by the engine
// itself (engine/content/engineNarration.js). Children only see approved rows (see learner/services/stepPathService.js).
import * as skillMap from '../../engine/skillMap/index.js';
import { buildStepContentPrompt, validateStepContent, storyUsage, expectedNamesFor, expectedThingsFor, hasWordStage } from '../../engine/content/stepContent.js';
import { narrationForStage, narrationProblems, whyForStep } from '../../engine/content/engineNarration.js';
import { buildActivity } from '../../engine/rules/activity.js';

export class StepContentError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const TABLE = 'step_content';

/** The real store (Supabase). The client is imported when first used. */
export const supabaseStepContentStore = {
  async list(stepIds) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).select('*').in('step_id', stepIds).order('version', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async get(id) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data || null;
  },
  async insert(row) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).insert(row).select('*').single();
    if (error) throw error;
    return data;
  },
  async update(id, patch) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select('*').single();
    if (error) throw error;
    return data;
  },
  /** The approved content for one step (what children see), or null. */
  async approvedFor(stepId) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).select('content').eq('step_id', stepId).eq('status', 'approved').maybeSingle();
    if (error) throw error;
    return data?.content || null;
  }
};

/** Style examples from the knowledge bank, as a prompt block. Empty text if none or on any failure. */
const defaultExemplars = async (step) => {
  try {
    const { retrieveLessonExemplars, formatExemplarsForPrompt } = await import('./knowledgeRetrieveService.js');
    const chunks = await retrieveLessonExemplars({
      grade: String(step.grade), subjectName: 'Mathematics', topic: step.title, queryText: `${step.title} ${step.outcome || ''}`.trim(), topK: 3
    });
    return formatExemplarsForPrompt(chunks);
  } catch (err) {
    console.warn('[step-content] exemplars unavailable:', err.message || err);
    return '';
  }
};

const defaultProvider = async () => {
  const mod = await import('../../providers/contentProvider.js');
  return { name: mod.getGenerationProvider(), generateContent: mod.generateContent };
};

/** Retries after the first attempt (3 attempts in all), each sending back the specific problems. */
const MAX_RETRIES = 2;
/** The most names, things and settings sent as "do not reuse" (the most recent), so the name list never runs out. */
const AVOID_CAP = { names: 12, settings: 20 };

const SYSTEM = 'You reply with one strict JSON object and nothing else.';

export const createStepContentService = ({ store, getExemplars = defaultExemplars } = {}) => {
  const callProvider = async (provider, prompt) => {
    const p = provider && typeof provider.generateContent === 'function' ? provider : await defaultProvider();
    const res = await p.generateContent({ prompt, system: SYSTEM, maxTokens: 2500, label: 'step-content' });
    return { text: res?.text ?? '', name: p.name || 'deepseek' };
  };

  const generateStepContent = async (stepId, { provider = null, createdBy = null, avoid = null } = {}) => {
    const step = skillMap.getStep(stepId);
    if (!step || !step.stages?.length) throw new StepContentError('ENGINE_SCOPE', `Step ${stepId} is not in the skill map or has no stages`);
    // No word stage means no story to write: the engine writes this step's words itself, so nothing is sent or saved.
    if (!hasWordStage(step)) return { stepId, ok: true, skipped: true, message: 'No stories needed: the engine writes this step\'s words.' };
    const exemplars = await getExemplars(step);
    const expectedNames = expectedNamesFor(step);
    const expectedThings = expectedThingsFor(step);
    const prompt = buildStepContentPrompt(step, { exemplars, avoid, expectedNames, expectedThings });
    let reply = await callProvider(provider, prompt);
    let result = validateStepContent(step, reply.text, { expectedNames, expectedThings });
    for (let retries = 0; !result.ok && retries < MAX_RETRIES; retries++) {
      const retry = `${prompt}\n\nYour previous reply was rejected for these problems:\n${result.problems.map((p) => `- ${p}`).join('\n')}\nReply again with corrected strict JSON only.`;
      reply = await callProvider(provider, retry);
      result = validateStepContent(step, reply.text, { expectedNames, expectedThings });
    }
    if (!result.ok) return { stepId, ok: false, problems: result.problems };
    const existing = await store.list([stepId]);
    const version = existing.reduce((m, r) => Math.max(m, r.version || 0), 0) + 1;
    const row = await store.insert({ step_id: stepId, version, status: 'draft', content: result.content, provider: reply.name, created_by: createdBy });
    return { stepId, ok: true, row };
  };

  const generateSubStrand = async (grade, subStrand, opts = {}) => {
    const all = skillMap.stepsForSubStrand(grade, subStrand).filter((s) => s.stages.length);
    if (!all.length) throw new StepContentError('ENGINE_SCOPE', `No teachable steps for grade ${grade} ${subStrand}`);
    const steps = all.filter(hasWordStage);
    const results = all.filter((s) => !hasWordStage(s)).map((s) => ({ stepId: s.id, ok: true, skipped: true, message: 'No stories needed: the engine writes this step\'s words.' }));
    for (const s of steps) {
      try {
        // Names, things and settings already used by the other steps' latest drafts (this run's drafts are in the store too).
        const rows = await store.list(steps.map((x) => x.id));
        const contents = steps.filter((x) => x.id !== s.id).map((x) => {
          const latest = rows.filter((r) => r.step_id === x.id && r.status !== 'rejected').reduce((b, r) => (!b || r.version > b.version ? r : b), null);
          return latest?.content;
        }).filter(Boolean);
        const used = storyUsage(contents);
        const avoid = { names: used.names.slice(-AVOID_CAP.names), settings: used.settings.slice(-AVOID_CAP.settings) };
        results.push(await generateStepContent(s.id, { ...opts, avoid }));
      } catch (err) {
        results.push({ stepId: s.id, ok: false, problems: [err.message || String(err)] });
      }
    }
    return results;
  };

  const listStepContent = async ({ grade, subStrand } = {}) => {
    let steps = skillMap.SKILL_STEPS.filter((s) => s.stages.length);
    if (grade !== undefined && grade !== null && grade !== '') steps = steps.filter((s) => s.grade === Number(grade));
    if (subStrand) steps = steps.filter((s) => s.subStrand === subStrand);
    if (!steps.length) return [];
    const rows = await store.list(steps.map((s) => s.id));
    return steps.map((s) => {
      const mine = rows.filter((r) => r.step_id === s.id);
      const latest = mine.reduce((best, r) => (!best || r.version > best.version ? r : best), null);
      const approved = mine.find((r) => r.status === 'approved') || null;
      return { stepId: s.id, latest, approved };
    });
  };

  const requireRow = async (id) => {
    const row = await store.get(id);
    if (!row) throw new StepContentError('NOT_FOUND', 'Step content not found', 404);
    return row;
  };

  // adminId is accepted for the caller's record; the table has no approver column, so it is not stored.
  // eslint-disable-next-line no-unused-vars
  const approve = async (id, adminId = null) => {
    const row = await requireRow(id);
    if (row.status === 'approved') return row;
    const all = await store.list([row.step_id]);
    for (const r of all.filter((x) => x.status === 'approved' && x.id !== id)) await store.update(r.id, { status: 'rejected' });
    return store.update(id, { status: 'approved', approved_at: new Date().toISOString() });
  };

  const reject = async (id) => {
    await requireRow(id);
    return store.update(id, { status: 'rejected', approved_at: null });
  };

  const updateDraft = async (id, content) => {
    const row = await requireRow(id);
    if (row.status !== 'draft') throw new StepContentError('NOT_DRAFT', 'Only drafts can be edited');
    const step = skillMap.getStep(row.step_id);
    const result = validateStepContent(step, content);
    if (!result.ok) throw Object.assign(new StepContentError('INVALID_CONTENT', result.problems.join('; ')), { problems: result.problems });
    return store.update(id, { content: result.content });
  };

  /**
   * What the engine itself writes for a step: for each stage a sample Show me activity (seed 1) with its narration, and the why
   * words. Read only; nothing is saved. Used by the admin page as a preview next to the stories.
   */
  const previewStep = (stepId) => {
    const step = skillMap.getStep(stepId);
    if (!step || !step.stages?.length) throw new StepContentError('ENGINE_SCOPE', `Step ${stepId} is not in the skill map or has no stages`, 404);
    const stages = step.stages.map((stage, stageIndex) => {
      const activity = buildActivity(step, { stageIndex, rounds: [] }, { grade: step.grade, showMe: true, seed: 1 });
      const item = activity.items.find((i) => i.mode === 'show') || null;
      const narration = item ? (item.narration || narrationForStage(step, stageIndex, item)) : null;
      return { stageIndex, kind: stage.kind, tool: stage.tool || null, storyType: stage.storyType || null, narration, problems: narration ? narrationProblems(narration) : ['no sample item'] };
    });
    return { stepId, needsStories: hasWordStage(step), stages, why: whyForStep(step) };
  };

  return { generateStepContent, generateSubStrand, listStepContent, approve, reject, updateDraft, previewStep };
};

const real = createStepContentService({ store: supabaseStepContentStore });
export const { generateStepContent, generateSubStrand, listStepContent, approve, reject, updateDraft, previewStep } = real;
