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
export = setup;
export type MongoClient = import('mongodb').MongoClient;
export type Db = import('mongodb').Db;
export type MongoConfig = import('mongodb').MongoClientOptions;
export type MongoConnectionOptions = {
    url: string;
    config?: MongoConfig;
};
export type MongoPluginOptions = Record<string, MongoConnectionOptions | MongoConfig | string | undefined> & {
    url?: string;
    config?: MongoConfig;
    packagePath?: string;
};
export type MongoLogger = {
    debug: (...args: unknown[]) => void;
    error: (...args: unknown[]) => void;
    info: (...args: unknown[]) => void;
    [level: string]: (...args: unknown[]) => void;
};
export type MongoPluginImports = {
    log: import('architect-log4js').Log4js;
};
export type MongoService = {
    db: Db;
    dataTypes: typeof import('mongodb');
    clients?: never;
} | {
    db: Record<string, Db>;
    clients: Record<string, MongoClient>;
    dataTypes: typeof import('mongodb');
};
export type MongoPluginExport = {
    mongo: MongoService;
    onDestroy: () => void;
};
export type MongoRegister = (error: Error | null, services?: MongoPluginExport) => void;
/**
 * @param {MongoPluginOptions} options
 * @param {MongoPluginImports} imports
 * @param {MongoRegister} register
 * @returns {Promise<void>|void}
 */
declare function setup(options: MongoPluginOptions, imports: MongoPluginImports, register: MongoRegister): Promise<void> | void;
declare namespace setup {
    var consumes: string[];
    var provides: string[];
}
//# sourceMappingURL=index.d.ts.map