import { NextResponse } from 'next/server';
export const runtime = 'nodejs';

type WaterUsage = {
	id: string;
	amountLiters: number;
	notes?: string;
	date: string;
};

const globalAny = global as unknown as { __waterStore?: WaterUsage[] };
if (!globalAny.__waterStore) {
	globalAny.__waterStore = [];
}
const usagesStore: WaterUsage[] = globalAny.__waterStore;

export async function DELETE(
	_request: Request,
	{ params }: { params: { id: string } }
) {
	const { id } = params;
	const index = usagesStore.findIndex((u) => u.id === id);
	if (index === -1) {
		return NextResponse.json({ msg: 'Not found' }, { status: 404 });
	}
	const removed = usagesStore.splice(index, 1)[0];
	return NextResponse.json({ msg: 'Deleted', usage: removed });
}


