// app/api/admin/users/route.js
import { NextResponse } from 'next/server';
import { authenticateAdmin, getAdminUsers, createAdminUser, deleteAdminUser } from '@/lib/queries';

// Verify super_admin role
async function verifySuperAdmin(request) {
  const username = request.headers.get('x-admin-user');
  const password = request.headers.get('x-admin-pass');
  if (!username || !password) return null;
  const user = await authenticateAdmin(username, password);
  if (!user || user.role !== 'super_admin') return null;
  return user;
}

// GET — list all admin users
export async function GET(request) {
  const admin = await verifySuperAdmin(request);
  if (!admin) return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });

  try {
    const users = await getAdminUsers();
    return NextResponse.json(users);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// POST — create new admin user
export async function POST(request) {
  const admin = await verifySuperAdmin(request);
  if (!admin) return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });

  try {
    const data = await request.json();
    if (!data.username || !data.password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }
    if (typeof data.username !== 'string' || typeof data.password !== 'string' || data.password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }
    if (data.role && !['admin', 'super_admin'].includes(data.role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    const result = await createAdminUser(data);
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

// DELETE — remove admin user
export async function DELETE(request) {
  const admin = await verifySuperAdmin(request);
  if (!admin) return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await deleteAdminUser(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
