const assert = require('assert');
const mock = require('mock-require');

describe('architect-mongodb-native', function () {
    let setup;
    let clients;
    let loggerCalls;
    let log;
    let mongodb;

    beforeEach(function () {
        clients = [];
        loggerCalls = [];
        log = {
            debug: (...args) => loggerCalls.push(['debug', ...args]),
            error: (...args) => loggerCalls.push(['error', ...args]),
            info: (...args) => loggerCalls.push(['info', ...args])
        };

        class MongoClient {
            constructor(url, config) {
                this.url = url;
                this.config = config;
                this.closeCalls = [];
                clients.push(this);
            }

            connect() {
                return this.connectResult || Promise.resolve(this);
            }

            db() {
                return { url: this.url };
            }

            close(force) {
                this.closeCalls.push(force);
            }
        }

        mongodb = {
            MongoClient
        };

        mock('mongodb', mongodb);
        delete require.cache[require.resolve('../src')];
        setup = require('../src');
    });

    afterEach(function () {
        mock.stop('mongodb');
        delete require.cache[require.resolve('../src')];
    });

    function imports() {
        return { log: { getLogger: name => name === 'mongo' ? log : null } };
    }

    function runSetup(options) {
        return new Promise(resolve => {
            setup(options, imports(), (error, services) => resolve({ error, services }));
        });
    }

    it('connects to one database and exposes the driver types', async function () {
        const { error, services } = await runSetup({
            url: 'mongodb://localhost:27017/catalog',
            config: { connectTimeoutMS: 1000 }
        });

        assert.ifError(error);
        assert.deepStrictEqual(clients[0].config, { connectTimeoutMS: 1000 });
        assert.deepStrictEqual(services.mongo.db, { url: clients[0].url });
        assert.strictEqual(services.mongo.dataTypes, mongodb);

        services.onDestroy();
        assert.deepStrictEqual(clients[0].closeCalls, [true]);
    });

    it('connects to named databases with merged configuration', async function () {
        const { error, services } = await runSetup({
            config: { connectTimeoutMS: 1000 },
            primary: {
                url: 'mongodb://user:secret@localhost:27017/primary',
                config: { appName: 'primary' }
            },
            archive: { url: 'mongodb://localhost:27017/archive' }
        });

        assert.ifError(error);
        assert.strictEqual(clients.length, 2);
        assert.deepStrictEqual(clients[0].config, { connectTimeoutMS: 1000, appName: 'primary' });
        assert.deepStrictEqual(clients[1].config, { connectTimeoutMS: 1000 });
        assert.strictEqual(services.mongo.clients.primary, clients[0]);
        assert.deepStrictEqual(services.mongo.db.archive, { url: clients[1].url });
        assert.deepStrictEqual(loggerCalls[0], ['debug', 'primary', 'connected @', 'localhost:27017/primary']);

        services.onDestroy();
        assert.deepStrictEqual(clients.map(client => client.closeCalls), [[true], [true]]);
    });

    it('registers empty database maps when no connection URL is supplied', async function () {
        const { error, services } = await runSetup({ config: {} });

        assert.ifError(error);
        assert.deepStrictEqual(services.mongo.db, {});
        assert.deepStrictEqual(services.mongo.clients, {});
        assert.strictEqual(services.mongo.dataTypes, mongodb);
        assert.strictEqual(clients.length, 0);
    });

    it('registers connection errors and logs them', async function () {
        const failure = new Error('connection failed');
        const { MongoClient } = mongodb;
        mongodb.MongoClient = class extends MongoClient {
            connect() {
                return Promise.reject(failure);
            }
        };

        const { error, services } = await runSetup({ url: 'mongodb://localhost:27017/catalog' });

        assert.strictEqual(error, failure);
        assert.strictEqual(services, undefined);
        assert.deepStrictEqual(loggerCalls[0], ['error', failure.message, failure.stack]);
    });

    it('registers and logs errors from named database connections', async function () {
        const failure = new Error('named connection failed');
        const { MongoClient } = mongodb;
        mongodb.MongoClient = class extends MongoClient {
            connect() {
                return Promise.reject(failure);
            }
        };

        const { error, services } = await runSetup({
            primary: { url: 'mongodb://localhost:27017/primary' }
        });

        assert.strictEqual(error, failure);
        assert.strictEqual(services, undefined);
        assert.deepStrictEqual(loggerCalls[0], ['error', failure.message, failure.stack]);
    });

});