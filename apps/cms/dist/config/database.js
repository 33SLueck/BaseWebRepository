module.exports = ({ env }) => ({
    connection: {
        client: env('DATABASE_CLIENT', 'postgres'),
        connection: {
            host: env('DATABASE_HOST', 'localhost'),
            port: env.int('DATABASE_PORT', 5432),
            database: env('DATABASE_NAME', 'basewebdb'),
            user: env('DATABASE_USERNAME', 'postgres'),
            password: env('DATABASE_PASSWORD', 'postgres'),
            ssl: env.bool('DATABASE_SSL', false),
            schema: env('DATABASE_SCHEMA', 'public'),
        },
        useNullAsDefault: true,
    },
});
