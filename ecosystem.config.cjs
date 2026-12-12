// pm2: cele două procese de pe VPS (aplicația web și worker-ul). Pornire: pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    { name: "ovrlap-web", script: "npm", args: "start", env: { NODE_ENV: "production" } },
    { name: "ovrlap-worker", script: "npm", args: "run worker", env: { NODE_ENV: "production" } },
  ],
};
