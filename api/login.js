const db = require("../lib/db");
// POST {user, password} -> {ok:true, token} for remember-login.
// Credentials are checked against Vercel env ADMIN_USER / ADMIN_PASSWORD only;
// the password itself is never stored in the browser, only the signed token.
module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") return db.send(res, 405, { error: "Method not allowed" });
    const b = await db.body(req);
    if (!db.checkAdminCredentials(b.user, b.password))
      return db.send(res, 401, { error: "Username ya password ghalat hai." });
    return db.send(res, 200, { ok: true, token: db.issueAdminToken() });
  } catch (e) { return db.send(res, 500, { error: e.message }); }
};
