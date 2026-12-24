export const onRequestPost = async ({ request }) => { await request.arrayBuffer(); return Response.json({ ok: true, id: crypto.randomUUID() }); };
