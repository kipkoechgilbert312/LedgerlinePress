/**
 * PM2 process file — keeps Ledgerline online across crashes and reboots.
 *
 * First-time setup on the VPS (run once):
 *   npm install -g pm2
 *   npm run build
 *   npm run pm2:start
 *   pm2 save
 *   pm2 startup
 *   # then paste and run the "sudo ..." line that pm2 prints
 *
 * Later:
 *   npm run pm2:restart
 *   pm2 logs ledgerline
 */
module.exports = {
  apps: [
    {
      name: "ledgerline",
      cwd: __dirname,
      script: "npm",
      args: "start",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      min_uptime: "10s",
      max_restarts: 20,
      restart_delay: 3000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "/var/log/ledgerline-error.log",
      out_file: "/var/log/ledgerline-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
