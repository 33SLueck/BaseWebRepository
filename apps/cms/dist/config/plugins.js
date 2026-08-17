module.exports = ({ env }) => ({
    'users-permissions': {
        config: {
            jwtSecret: env('JWT_SECRET', 'defaultJwtSecretKey1234567890'),
        },
    },
});
