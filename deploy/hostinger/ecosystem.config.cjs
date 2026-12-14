/**
 * Hostinger PM2 Production Process Configuration
 * Usage: pm2 start deploy/hostinger/ecosystem.config.cjs
 */

module.exports = {
  apps: [
    {
      name: 'pratyaksh-ayurveda-api',
      script: 'server/index.js',
      cwd: './',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '800M',
      env: {
        NODE_ENV: 'production',
        APP_ENV: 'production',
        DB_CONNECTION: 'mysql'
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/pm2-err.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      autorestart: true,
      restart_delay: 4000
    }
  ]
};

