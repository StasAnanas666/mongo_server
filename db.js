const MongoClient = require("mongodb").MongoClient;

//объект подключения к БД
const conn = new MongoClient(
    "mongodb://gen_user:4lzUc)KE(mRyzD@192.168.0.4:27017/default_db?authSource=admin&directConnection=true"
);
const db = conn.db("usersdb"); //база данных

module.exports = { conn, db };
