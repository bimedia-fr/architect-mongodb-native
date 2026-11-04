export = setup;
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
declare function setup(options: MongoPluginOptions, imports: MongoPluginImports, register: MongoRegister): Promise<void> | void;
declare namespace setup {
    export { consumes, provides, MongoClient, Db, MongoConfig, MongoConnectionOptions, MongoPluginOptions, MongoLogger, MongoPluginImports, MongoService, MongoPluginExport, MongoRegister };
}
declare var consumes: string[];
declare var provides: string[];
type MongoClient = import("mongodb").MongoClient;
type Db = import("mongodb").Db;
type MongoConfig = import("mongodb").MongoClientOptions;
type MongoConnectionOptions = {
    url: string;
    config?: MongoConfig;
};
type MongoPluginOptions = Record<string, MongoConnectionOptions | MongoConfig | string | undefined> & {
    url?: string;
    config?: MongoConfig;
    packagePath?: string;
};
type MongoLogger = {
    debug: (...args: unknown[]) => void;
    error: (...args: unknown[]) => void;
    info: (...args: unknown[]) => void;
    [level: string]: (...args: unknown[]) => void;
};
type MongoPluginImports = {
    log: import("architect-log4js").Log4js;
};
type MongoService = {
    db: Db;
    dataTypes: typeof import("mongodb");
    clients?: never;
} | {
    db: Record<string, Db>;
    clients: Record<string, MongoClient>;
    dataTypes: typeof import("mongodb");
};
type MongoPluginExport = {
    mongo: MongoService;
    onDestroy: () => void;
};
type MongoRegister = (error: Error | null, services?: MongoPluginExport) => void;
//# sourceMappingURL=index.d.ts.map