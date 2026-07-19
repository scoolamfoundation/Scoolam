import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/requireAdmin';

export async function GET(request: Request) {
  const adminCheck = await requireAdmin(request);
  if (adminCheck) return adminCheck;

  const plans = await sql`SELECT * FROM subscription_plans ORDER BY sort_order ASC`;
  return Response.json({ plans });
}

export async function POST(request: Request) {
  const adminCheck = await requireAdmin(request);
  if (adminCheck) return adminCheck;

  const body = (await request.json()) as {
    name: string;
    price: number;
    billing_period: string;
    features: string[];
    is_featured: boolean;
    sort_order: number;
  };
  const result = await sql`
    INSERT INTO subscription_plans (name, price, billing_period, features, is_featured, sort_order)
    VALUES (${body.name}, ${body.price}, ${body.billing_period}, ${JSON.stringify(body.features)}, ${body.is_featured}, ${body.sort_order})
    RETURNING *
  `;
  return Response.json({ plan: result[0] });
}
