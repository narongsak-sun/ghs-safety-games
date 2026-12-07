// ดึงคะแนน Top 5: GET /api/scores?game=quiz&level=easy
export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const game = url.searchParams.get("game");
    const level = url.searchParams.get("level");

    if (!game || !level) {
        return Response.json({ error: "Missing game or level" }, { status: 400 });
    }

    const { results } = await context.env.DB.prepare(
        "SELECT name, score, completed, created_at FROM scores WHERE game = ? AND level = ? ORDER BY score DESC, id ASC LIMIT 5"
    ).bind(game, level).all();

    return Response.json(results);
}

// บันทึกคะแนนใหม่: POST /api/scores
export async function onRequestPost(context) {
    try {
        const body = await context.request.json();
        const { game, level, name, score, completed } = body;

        if (!game || !level || !name || typeof score !== "number") {
            return Response.json({ error: "Invalid payload" }, { status: 400 });
        }

        const cleanName = String(name).trim().slice(0, 24) || "ผู้เล่นนิรนาม";

        await context.env.DB.prepare(
            "INSERT INTO scores (game, level, name, score, completed) VALUES (?, ?, ?, ?, ?)"
        ).bind(game, level, cleanName, Math.floor(score), completed ? 1 : 0).run();

        return Response.json({ success: true });
    } catch (err) {
        return Response.json({ error: err.message }, { status: 500 });
    }
}