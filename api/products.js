const db = require("../lib/db");
module.exports = async (req, res) => {
  try {
    if (req.method === "GET") return db.send(res, 200, { products: await db.listProducts(), database: db.dbConfigured() });
    if (!db.isAdmin(req)) return db.send(res, 401, { error: "Admin login required. Set ADMIN_USER and ADMIN_PASSWORD in Vercel." });
    const b = await db.body(req);
    if (req.method === "POST" || req.method === "PUT") {
      if (!b.id || !b.name) return db.send(res, 400, { error: "id and name required" });
      if (b.img && String(b.img).length > 2000000) return db.send(res, 413, { error: "Picture too large. Upload a smaller picture." });
      const ok = await db.upsertProduct(b);
      return db.send(res, ok?200:503, ok?{ok:true}:{error:"Database not connected yet. Add Neon Postgres in Vercel."});
    }
    if (req.method === "DELETE") {
      const ok = await db.deleteProduct(b.id);
      return db.send(res, ok?200:503, ok?{ok:true}:{error:"Database not connected yet."});
    }
    return db.send(res, 405, { error: "Method not allowed" });
  } catch (e) { return db.send(res, 500, { error: e.message }); }
};
