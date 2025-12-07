const express = require("express");
const router = express.Router();
const objectId = require("mongodb").ObjectId;
const { db } = require("../db");

//получение всех пользователей
router.get("/", async (req, res) => {
    try {
        //ищем документы в коллекции и преобразуем результат в массив
        const users = await db.collection("users").find().toArray();
        const resultUsers = users.map((user) => {
            return {
                _id: user._id,
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                age: user.age,
                role: user.role,
            };
        });
        res.json({
            message: "Получен список пользователей",
            body: resultUsers,
        });
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при получении списка пользователей",
        });
    }
});

//поиск по id
router.get("/:id", async (req, res) => {
    try {
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        const user = await db.collection("users").findOne({ _id: id }); //ищем в коллекции пользователя по переданному id
        if (user) {
            res.json({
                message: `Получен пользователь с id: ${id}`,
                body: {
                    _id: user._id,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    email: user.email,
                    age: user.age,
                    role: user.role,
                },
            });
        } else {
            res.status(404).json({
                message: `Пользователь с id ${id} не найден`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при получении пользователя по id",
        });
    }
});

//добавление
router.post("/", async (req, res) => {
    try {
        const user = req.body; //получаем данные пользователя из тела запроса
        const result = await db.collection("users").insertOne(user);
        //в ответе отправляем id добавленной записи (нового пользователя)
        res.json({
            message: "Новый пользователь добавлен",
            body: result.insertedId,
        });
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при добавлении пользователя",
        });
    }
});

//изменение
router.put("/:id", async (req, res) => {
    try {
        const editedUser = req.body; //получаем измененного пользователя из тела запроса
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        //находим пользователя по id, меняем имя и возраст на переданные и возвращаем пользователя после изменения
        const user = await db.collection("users").findOneAndUpdate(
            { _id: id },
            {
                $set: {
                    firstname: editedUser.firstname,
                    lastname: editedUser.lastname,
                    email: editedUser.email,
                    age: editedUser.age,
                },
            },
            { returnDocument: "after" }
        );
        if (user) {
            res.json({ message: `Пользователь с id ${id} обновлен` });
        } else {
            res.status(404).json({
                message: `Пользователь с id ${id} не найден`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при изменении пользователя",
        });
    }
});

//удаление пользователя
router.delete("/:id", async (req, res) => {
    try {
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        //ищем пользователя по id в БД, если нашли - удаляем
        const user = await db.collection("users").findOneAndDelete({ _id: id });
        if (user) {
            res.json({ message: `Пользователь с id ${id} удален` });
        } else {
            res.status(404).json({
                message: `Пользователь с id ${id} не найден`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при удалении пользователя",
        });
    }
});

module.exports = router;
