const express = require("express");
const cors = require("cors");
let { conn } = require("./db");
const authRoutes = require("./routes/auth.js");
const usersRoutes = require("./routes/users.js");
const tasksRoutes = require("./routes/tasks.js");

const app = express();
app.use(express.json());
app.use(cors());

//подключение к БД и запуск сервера
async function run() {
    try {
        //подключение к серверу БД
        await conn.connect();
        console.log("Подключение к серверу MongoDb установлено");
        //запуск сервера
        app.listen(8888, () => {
            console.log("Сервер запущен по адресу: http://localhost:8888");
        });
        console.log("Сервер ожидает подключения....");
    } catch (error) {
        console.log(error);
    }
}

// конечные точки для выполнения запросов к коллекции пользователей

//********** аутентификация *************
app.use("/", authRoutes);

//********** CRUD. Пользователи **********
app.use("/api/users", usersRoutes);

//********** CRUD. Задачи **********
app.use("/api/tasks", tasksRoutes);

//прослушивание остановки сервера(Ctrl + C)
process.on("SIGINT", async () => {
    await conn.close();
    console.log("Отключение от сервера MongoDb...");
    console.log("Остановка сервера...");
    process.exit(0);
});

run();
