const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')

module.exports = function createPrismaClient() {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL is required')
    const schema = process.env.TCA_PG_SCHEMA || new URL(connectionString).searchParams.get('schema') || undefined
    const adapter = new PrismaPg({
        connectionString,
        onConnect: async (client) => {
            if (schema) {
                await client.query("SELECT pg_catalog.set_config('search_path', pg_catalog.quote_ident($1), false)", [schema])
            }
        },
    }, { schema })
    return new PrismaClient({ adapter })
}
