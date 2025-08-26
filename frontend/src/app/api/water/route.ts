import { NextResponse } from 'next/server';
export const runtime = 'nodejs';

// Simple in-memory store for demo purposes (shared via global)
type WaterUsage = {
	 id: string;
	 amountLiters: number;
	 notes?: string;
	 date: string; // ISO string
};

const globalAny = global as unknown as { __waterStore?: WaterUsage[] };
if (!globalAny.__waterStore) {
	globalAny.__waterStore = [];
}
const usagesStore: WaterUsage[] = globalAny.__waterStore;

export async function GET() {
	return NextResponse.json({ usages: usagesStore });
}

export async function POST(request: Request) {
	try {
		const body = await request.json();
		const amountLiters = Number(body.amountLiters);
		if (Number.isNaN(amountLiters) || amountLiters < 0) {
			return NextResponse.json({ msg: 'Invalid amountLiters' }, { status: 400 });
		}
		const nowIso = new Date().toISOString();
		const usage: WaterUsage = {
			id: crypto.randomUUID(),
			amountLiters,
			notes: body.notes || '',
			date: body.date || nowIso,
		};
		usagesStore.push(usage);
		return NextResponse.json({ msg: 'Usage added', usage }, { status: 201 });
	} catch (error) {
		return NextResponse.json({ msg: 'Failed to add usage' }, { status: 500 });
	}
}

export async function DELETE(request: Request) {
	const { pathname } = new URL(request.url);
	const parts = pathname.split('/');
	const id = parts[parts.length - 1];
	const index = usagesStore.findIndex((u) => u.id === id);
	if (index === -1) {
		return NextResponse.json({ msg: 'Not found' }, { status: 404 });
	}
	const removed = usagesStore.splice(index, 1)[0];
	return NextResponse.json({ msg: 'Deleted', usage: removed });
}


