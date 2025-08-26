import { NextResponse } from 'next/server';
export const runtime = 'nodejs';

type Complaint = {
  id: string;
  location: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  contact?: string;
  createdAt: string;
};

const globalAny = global as unknown as { __complaintsStore?: Complaint[] };
if (!globalAny.__complaintsStore) {
  globalAny.__complaintsStore = [];
}
const complaints: Complaint[] = globalAny.__complaintsStore;

export async function GET() {
  return NextResponse.json({ complaints });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const location = String(body.location || '').trim();
    const description = String(body.description || '').trim();
    const severity = (body.severity || 'medium') as 'low' | 'medium' | 'high';
    const contact = body.contact ? String(body.contact) : undefined;
    if (!location || !description) {
      return NextResponse.json({ msg: 'location and description are required' }, { status: 400 });
    }
    const c: Complaint = {
      id: crypto.randomUUID(),
      location,
      description,
      severity,
      contact,
      createdAt: new Date().toISOString(),
    };
    complaints.push(c);
    return NextResponse.json({ msg: 'Complaint filed', complaint: c }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ msg: 'Failed to file complaint' }, { status: 500 });
  }
}


