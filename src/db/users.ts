import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

function getConfiguredAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const configuredAdmins = getConfiguredAdminEmails();

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const shouldBeAdmin =
        configuredAdmins.includes(normalizedEmail) || current.role === 'admin';
      const [updated] = await db
        .update(users)
        .set({
          email: normalizedEmail,
          displayName: displayName ?? current.displayName,
          role: shouldBeAdmin ? 'admin' : current.role,
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated;
    }

    // Check if any admin exists yet; if none and no ADMIN_EMAILS configured, first user becomes initial admin
    const adminCountResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, 'admin'));
    const adminCount = adminCountResult[0]?.count ?? 0;

    const assignAdmin =
      configuredAdmins.includes(normalizedEmail) ||
      (configuredAdmins.length === 0 && adminCount === 0);

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName ?? null,
        role: assignAdmin ? 'admin' : 'viewer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName: displayName ?? null,
        },
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Failed to sync user record:', error);
    throw new Error('Unable to verify user account right now.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to fetch user by uid:', error);
    throw new Error('Unable to load user profile.', { cause: error });
  }
}
