
/**
 * @typedef {import('mongodb').MongoClient} MongoClient
 * @typedef {import('mongodb').Db} Db
 * @typedef {import('mongodb').MongoClientOptions} MongoConfig
 * @typedef {{url: string, config?: MongoConfig}} MongoConnectionOptions
 * @typedef {Record<string, MongoConnectionOptions|MongoConfig|string|undefined> & {url?: string, config?: MongoConfig, packagePath?: string}} MongoPluginOptions
 * @typedef {{debug: (...args: unknown[]) => void, error: (...args: unknown[]) => void, info: (...args: unknown[]) => void, [level: string]: (...args: unknown[]) => void}} MongoLogger
 * @typedef {{log: import('architect-log4js').Log4js}} MongoPluginImports
 * @typedef {{db: Db, dataTypes: typeof import('mongodb'), clients?: never} | {db: Record<string, Db>, clients: Record<string, MongoClient>, dataTypes: typeof import('mongodb')}} MongoService
 * @typedef {{mongo: MongoService, onDestroy: () => void}} MongoPluginExport
 * @typedef {(error: Error|null, services?: MongoPluginExport) => void} MongoRegister
 */

/**
 * @param {MongoPluginOptions} options
 * @param {MongoPluginImports} imports
 * @param {MongoRegister} register
 * @returns {Promise<void>|void}
 */
function setup(options, imports, register) {
    const mongodb = require('mongodb');
    const MongoClient = mongodb.MongoClient;
    const dbconfig = Object.assign({}, options.config);
    const log = imports.log.getLogger('mongo');

    if (options.url) {
        const client = new MongoClient(options.url, dbconfig);
        return client.connect().then(() => {
            register(null, {
                mongo: {
                    db: client.db(),
                    dataTypes: mongodb
                },
                onDestroy: function destroy() {
                    if (client) {
                        client.close(true);
                    }
                }
            });
        }).catch(err => {
            log.error(err.message, err.stack);
            return register(err);
        });
    }

    const reg = {
        mongo: {
            db: {},
            clients: {},
            dataTypes: mongodb
        },
        onDestroy: function destroy() {
            Object.keys(reg.mongo.clients).forEach((name) => {
                if (reg.mongo.clients[name]) {
                    reg.mongo.clients[name].close(true);
                }
            });
        }
    };

    const connections = Object.keys(options)
        .filter(function (o) {
            const connection = /** @type {MongoConnectionOptions|undefined} */ (options[o]);
            return connection && connection.url;
        })
        .map((dbName) => {
            const db = /** @type {MongoConnectionOptions} */ (options[dbName]);
            const config = Object.assign({}, dbconfig, db.config);
            const client = new MongoClient(db.url, config);
            return client.connect().then(client => {
                const urlParts = db.url.split('@');
                const urlNoCreds = urlParts.length > 1 ? urlParts[1] : urlParts[0];
                log.debug(dbName, 'connected @', urlNoCreds);
                reg.mongo.clients[dbName] = client;
                reg.mongo.db[dbName] = client.db();
            });
        });

    Promise.all(connections)
        .then(function () {
            register(null, reg);
        })
        .catch(function (err) {
            log.error(err.message, err.stack);
            register(err);
        });
};

setup.consumes = ['log'];
setup.provides = ['mongo'];

module.exports = setup;