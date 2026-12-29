const db = require("../lib/db");
module.exports = async (req, res) => db.send(res, 200,
  { ok:true, store:"The North Gifts", database: db.dbConfigured(),
    adminConfigured: !!(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD) });
