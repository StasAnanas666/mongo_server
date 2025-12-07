const MongoClient = require("mongodb").MongoClient;

//объект подключения к БД
const conn = new MongoClient("mongodb://127.0.0.1:27017");
const db = conn.db("usersdb"); //база данных

module.exports = { conn, db };
