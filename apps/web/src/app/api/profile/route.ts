import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import sql from '@/app/api/utils/sql';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const rows = await sql`
    SELECT id, name, email, phone, state, country, favourite_subjects, is_active, is_premium, "createdAt"
    FROM "user" WHERE id = ${session.user.id}
  `;
  if (!rows[0]) return Response.json({ error: 'User not found' }, { status: 404 });
  return Response.json({ user: rows[0] });
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { name, phone, state, country, favourite_subjects } = body;

  const setClauses: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (name !== undefined) {
    if (!String(name).trim())
      return Response.json({ error: 'Name cannot be empty' }, { status: 400 });
    setClauses.push(`name = $${idx++}`);
    values.push(String(name).trim());
  }
  if (phone !== undefined) {
    setClauses.push(`phone = $${idx++}`);
    values.push(phone);
  }
  if (state !== undefined) {
    setClauses.push(`state = $${idx++}`);
    values.push(state);
  }
  if (country !== undefined) {
    setClauses.push(`country = $${idx++}`);
    values.push(country);
  }
  if (favourite_subjects !== undefined) {
    setClauses.push(`favourite_subjects = $${idx++}`);
    values.push(favourite_subjects);
  }

  if (!setClauses.length) return Response.json({ error: 'No fields to update' }, { status: 400 });

  setClauses.push(`"updatedAt" = NOW()`);
  values.push(session.user.id);

  const result = await sql(
    `UPDATE "user" SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING id, name, email, phone, state, country, favourite_subjects, is_active`,
    values
  );
  return Response.json({ user: result[0] });
}

export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Soft delete — marks account inactive, data is preserved
  await sql`UPDATE "user" SET is_active = false, "updatedAt" = NOW() WHERE id = ${session.user.id}`;
  return Response.json({ success: true });
}
