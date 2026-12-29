// Local development server (Vercel uses the api/ functions + public/ automatically)
const http = require("http"), fs = require("fs"), path = require("path");
const routes = { "/api/products": require("./api/products"),
  "/api/orders": require("./api/orders"), "/api/health": require("./api/health"),
  "/api/login": require("./api/login") };
const types = {".html":"text/html",".js":"text/javascript",".css":"text/css",".jpg":"image/jpeg",".json":"application/json"};
http.createServer(async (req,res) => {
  const url = req.url.split("?")[0];
  if (routes[url]) return routes[url](req,res);
  let file = path.join(__dirname,"public", url==="/" ? "index.html" : url);
  if (!file.startsWith(path.join(__dirname,"public")) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
    file = path.join(__dirname,"public","index.html");
  res.setHeader("Content-Type", types[path.extname(file)] || "text/html");
  fs.createReadStream(file).pipe(res);
}).listen(process.env.PORT || 3000, () => console.log("The North Gifts at http://localhost:" + (process.env.PORT||3000)));
