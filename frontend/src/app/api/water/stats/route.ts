import { NextResponse } from 'next/server';
export const runtime = 'nodejs';

// Import the in-memory store from sibling route by using a module-level singleton pattern
// We duplicate minimal logic here to avoid circular imports in App Router handlers.
type WaterUsage = {
	 id: string;
	 amountLiters: number;
	 notes?: string;
	 date: string;
};

// Module-scoped cache attached to global to share between route files in dev
const globalAny = global as unknown as { __waterStore?: WaterUsage[] };
if (!globalAny.__waterStore) {
	globalAny.__waterStore = [];
}
const usagesStore: WaterUsage[] = globalAny.__waterStore;

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const from = searchParams.get('from');
	const to = searchParams.get('to');

	let filtered = usagesStore;
	if (from) {
		filtered = filtered.filter((u) => new Date(u.date).toISOString().split('T')[0] >= from);
	}
	if (to) {
		filtered = filtered.filter((u) => new Date(u.date).toISOString().split('T')[0] <= to);
	}

	const totalLiters = filtered.reduce((sum, u) => sum + u.amountLiters, 0);
	const entries = filtered.length;

	return NextResponse.json({ totalLiters, entries });
}


