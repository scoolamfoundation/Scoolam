import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import sql from '@/app/api/utils/sql';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json({ admin: false }, { status: 401 });
  }

  const rows = await sql`
    SELECT is_admin FROM "user" WHERE id = ${session.user.id}
  `;

  if (!rows[0]?.is_admin) {
    return Response.json({ admin: false }, { status: 403 });
  }

  return Response.json({
    admin: true,
    user: { id: session.user.id, name: session.user.name, email: session.user.email },
  });
}
