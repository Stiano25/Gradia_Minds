import { supabase, getDbClient } from '../config/supabase.js';
import { oneOrNull } from '../utils/dbResult.js';

export class User {
  static tableName = 'users';

  static async findById(id, useAdmin = true, { includePasswordHash = false, includePinHash = false } = {}) {
    // Server-side lookups use service role by default (anon has no JWT → RLS blocks)
    const client = useAdmin ? getDbClient() : supabase;

    const { data, error } = await client
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .maybeSingle();

    return oneOrNull(data, error, (row) => this.mapToModel(row, { includePasswordHash, includePinHash }));
  }

  static async findByEmail(email, useAdmin = true, { includePasswordHash = useAdmin, includePinHash = false } = {}) {
    // Server-side lookups use service role by default (anon has no JWT → RLS blocks).
    const client = useAdmin ? getDbClient() : supabase;
    
    const { data, error } = await client
      .from(this.tableName)
      .select('*')
      .ilike('email', (email || '').trim())
      .maybeSingle();

    return oneOrNull(data, error, (row) =>
      this.mapToModel(row, { includePasswordHash, includePinHash })
    );
  }

  static async findAll() {
    const { data, error } = await getDbClient()
      .from(this.tableName)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => this.mapToModel(item));
  }

  static async findByIds(ids) {
    const unique = [...new Set((ids || []).filter(Boolean))];
    if (!unique.length) return [];
    const rows = [];
    for (let i = 0; i < unique.length; i += 80) {
      const slice = unique.slice(i, i + 80);
      const { data, error } = await getDbClient()
        .from(this.tableName)
        .select('*')
        .in('id', slice);
      if (error) throw error;
      rows.push(...(data || []));
    }
    return rows.map((item) => this.mapToModel(item));
  }

  static async findByRole(role) {
    const { data, error } = await getDbClient()
      .from(this.tableName)
      .select('*')
      .eq('role', role)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => this.mapToModel(item));
  }

  static async findChildrenByParentId(parentId, { includePinHash = false } = {}) {
    const { data, error } = await getDbClient()
      .from(this.tableName)
      .select('*')
      .eq('parent_id', parentId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []).map(item => this.mapToModel(item, { includePinHash }));
  }

  static async findByGradiaId(gradiaId, { includePinHash = false } = {}) {
    const normalized = String(gradiaId || '').trim().toLowerCase();
    if (!normalized) return null;
    // Gradia IDs are stored lowercase, so an exact match on the lowercased value is case-insensitive.
    const { data, error } = await getDbClient()
      .from(this.tableName)
      .select('*')
      .eq('gradia_id', normalized)
      .maybeSingle();

    return oneOrNull(data, error, (row) => this.mapToModel(row, { includePinHash }));
  }

  static async countChildrenByParentId(parentId) {
    const { count, error } = await getDbClient()
      .from(this.tableName)
      .select('id', { count: 'exact', head: true })
      .eq('parent_id', parentId);

    if (error) throw error;
    return count || 0;
  }

  static async getActiveLearners() {
    return this.findByRole('learner');
  }

  static async create(data) {
    const {
      name,
      email,
      role,
      avatar,
      grade,
      passwordHash,
      parentId,
      pinHash,
      birthMonth,
      birthYear,
      phone,
      gradeYear,
      isPilot,
      gradiaId
    } = data;

    const insertData = {
      name,
      email: email ? email.trim().toLowerCase() : null,
      role: role || 'learner',
      avatar: avatar || null,
      grade: grade !== undefined && grade !== null ? grade : null,
      password_hash: passwordHash || null,
      parent_id: parentId || null,
      pin_hash: pinHash || null,
      birth_month: birthMonth || null,
      birth_year: birthYear || null,
      phone: phone ? phone.trim() : null,
      grade_year: gradeYear || 2027,
      is_pilot: isPilot ?? false,
      gradia_id: gradiaId ? String(gradiaId).trim().toLowerCase() : null
    };

    const client = getDbClient();
    const { data: users, error } = await client
      .from(this.tableName)
      .insert(insertData)
      .select();

    if (error) {
      if (email && (error.code === 'PGRST116' || error.message?.includes('coerce'))) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        const { data: fetchedUser } = await client
          .from(this.tableName)
          .select('*')
          .eq('email', email)
          .maybeSingle();
        if (fetchedUser) return this.mapToModel(fetchedUser);
      }
      console.error('Error creating user:', error.message || error);
      throw error;
    }

    if (!users?.length) {
      if (email) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        const { data: fetchedUser } = await client
          .from(this.tableName)
          .select('*')
          .eq('email', email)
          .maybeSingle();
        if (fetchedUser) return this.mapToModel(fetchedUser);
      }
      throw new Error('User was not created - no data returned');
    }

    return this.mapToModel(users[0]);
  }

  static async updateById(id, updates) {
    const client = getDbClient();
    const { data, error } = await client
      .from(this.tableName)
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data ? this.mapToModel(data) : null;
  }

  /**
   * Update only while pin_hash is still null (first-login PIN setup).
   * Returns the updated row, or null when a PIN already exists.
   */
  static async updateIfNoPin(id, updates) {
    const client = getDbClient();
    const { data, error } = await client
      .from(this.tableName)
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .is('pin_hash', null)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data ? this.mapToModel(data) : null;
  }

  static async deleteById(id) {
    const client = getDbClient();
    const { error } = await client
      .from(this.tableName)
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  static mapToModel(data, { includePasswordHash = false, includePinHash = false } = {}) {
    const user = {
      id: data.id,
      name: data.name,
      email: data.email || null,
      role: data.role,
      avatar: data.avatar || null,
      grade: data.grade ?? null,
      parentId: data.parent_id || data.parentId || null,
      birthMonth: data.birth_month || data.birthMonth || null,
      birthYear: data.birth_year || data.birthYear || null,
      phone: data.phone || null,
      gradiaId: data.gradia_id || data.gradiaId || null,
      gradeYear: data.grade_year || data.gradeYear || 2027,
      profileFailedPins: data.profile_failed_pins ?? data.profileFailedPins ?? 0,
      profileLockedUntil: data.profile_locked_until || data.profileLockedUntil || null,
      isPilot: data.is_pilot ?? data.isPilot ?? false,
      pilotUntil: data.pilot_until || data.pilotUntil || null,
      hasUsedTrial: data.has_used_trial ?? data.hasUsedTrial ?? false,
      hasPin: Boolean(data.pin_hash || data.pinHash),
      createdAt: data.created_at || data.createdAt,
      updatedAt: data.updated_at || data.updatedAt
    };

    // Sensitive hashes only attached when explicitly requested for internal verification
    if (includePasswordHash) {
      user.passwordHash = data.password_hash || data.passwordHash;
    }
    if (includePinHash) {
      user.pinHash = data.pin_hash || data.pinHash;
    }

    return user;
  }
}

export default User;
