const seed = require("./products.json");
let pool = null;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    const { Pool } = require("pg");
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });
  }
  return pool;
}
let ready = null;
async function init() {
  const p = getPool(); if (!p) return false;
  if (!ready) ready = (async () => {
    await p.query(`CREATE TABLE IF NOT EXISTS products(
      id TEXT PRIMARY KEY, cat TEXT, img TEXT, name TEXT, urdu TEXT, price INT,
      unit TEXT, weight TEXT, "baseG" INT, descr TEXT, origin TEXT, shelf TEXT, stock INT DEFAULT 50)`);
    await p.query(`CREATE TABLE IF NOT EXISTS orders(
      id SERIAL PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now(), customer JSONB,
      items JSONB, subtotal INT, delivery INT, total INT, payment TEXT,
      status TEXT DEFAULT 'new', note TEXT)`);
    const { rows } = await p.query("SELECT COUNT(*)::int AS c FROM products");
    if (rows[0].c === 0) {
      for (const x of seed) await p.query(
        `INSERT INTO products(id,cat,img,name,urdu,price,unit,weight,"baseG",descr,origin,shelf,stock)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT(id) DO NOTHING`,
        [x.id,x.cat,x.img,x.name,x.urdu,x.price,x.unit,x.weight,x.baseG||null,x.desc,x.origin,x.shelf,x.stock||50]);
    }
  })();
  await ready; return true;
}
async function listProducts() {
  if (!(await init())) return seed;
  const { rows } = await getPool().query("SELECT *, descr AS desc FROM products ORDER BY cat, name");
  return rows;
}
async function saveOrder(o) {
  if (!(await init())) return null;
  const { rows } = await getPool().query(
    `INSERT INTO orders(customer,items,subtotal,delivery,total,payment,note)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id, created_at, status`,
    [JSON.stringify(o.customer), JSON.stringify(o.items), o.subtotal, o.delivery, o.total, o.payment, o.note||""]);
  return rows[0];
}
async function listOrders() {
  if (!(await init())) return [];
  const { rows } = await getPool().query("SELECT * FROM orders ORDER BY id DESC LIMIT 200");
  return rows;
}
async function setOrderStatus(id, status) {
  if (!(await init())) return false;
  await getPool().query("UPDATE orders SET status=$1 WHERE id=$2", [status, id]); return true;
}
async function upsertProduct(x) {
  if (!(await init())) return false;
  await getPool().query(
    `INSERT INTO products(id,cat,img,name,urdu,price,unit,weight,"baseG",descr,origin,shelf,stock)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     ON CONFLICT(id) DO UPDATE SET cat=$2,img=$3,name=$4,urdu=$5,price=$6,unit=$7,weight=$8,
       "baseG"=$9,descr=$10,origin=$11,shelf=$12,stock=$13`,
    [x.id,x.cat||"dry",x.img||x.id,x.name,x.urdu||"",+x.price||0,x.unit||"each",x.weight||"",
     x.baseG||null,x.desc||"",x.origin||"",x.shelf||"",+x.stock||0]);
  return true;
}
async function deleteProduct(id) {
  if (!(await init())) return false;
  await getPool().query("DELETE FROM products WHERE id=$1",[id]); return true;
}
function isAdmin(req) {
  const u = process.env.ADMIN_USER, pw = process.env.ADMIN_PASSWORD;
  if (!u || !pw) return false;
  return req.headers["x-admin-user"] === u && req.headers["x-admin-password"] === pw;
}
function send(res, code, obj) { res.statusCode = code; res.setHeader("Content-Type","application/json"); res.end(JSON.stringify(obj)); }
async function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let s=""; for await (const c of req) s+=c;
  try { return JSON.parse(s||"{}"); } catch { return {}; }
}
module.exports = { listProducts, saveOrder, listOrders, setOrderStatus, upsertProduct, deleteProduct, isAdmin, send, body,
  dbConfigured: () => !!process.env.DATABASE_URL };
