module.exports = {
    apps: [
        {
            name: 'zuopin-frontend',
            script: './api/routes.js',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: process.env.FRONTEND_PORT || 3001
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: process.env.FRONTEND_PORT || 3001
            },
            error_file: './logs/frontend-err.log',
            out_file: './logs/frontend-out.log',
            log_file: './logs/frontend-combined.log',
            time: true
        },
        {
            name: 'zuopin-admin',
            script: './api/admin.js',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: process.env.ADMIN_PORT || 3002
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: process.env.ADMIN_PORT || 3002
            },
            error_file: './logs/admin-err.log',
            out_file: './logs/admin-out.log',
            log_file: './logs/admin-combined.log',
            time: true
        },
        {
            name: 'zuopin-api',
            script: './api/api.js',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: process.env.API_PORT || 3003
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: process.env.API_PORT || 3003
            },
            error_file: './logs/api-err.log',
            out_file: './logs/api-out.log',
            log_file: './logs/api-combined.log',
            time: true
        }
    ],

    deploy: {
        production: {
            user: 'node',
            host: 'your-server-ip',
            ref: 'origin/main',
            repo: 'git@github.com:your-repo/zuopin_my.git',
            path: '/var/www/zuopin_my',
            'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
            env: {
                NODE_ENV: 'production'
            }
        }
    }
};