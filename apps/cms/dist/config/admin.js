module.exports = ({ env }) => ({
    auth: {
        secret: env('ADMIN_JWT_SECRET', 'adminJwtSecretDefaultKey12345'),
    },
    apiToken: {
        salt: env('API_TOKEN_SALT', 'apiTokenSaltDefaultKey12345'),
    },
    transfer: {
        token: {
            salt: env('TRANSFER_TOKEN_SALT', 'transferTokenSaltDefaultKey12345'),
        },
    },
});
