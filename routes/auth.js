const express = require("express");
const router = express.Router();
const { db } = require("../db");

//регистрация(аналогично добавлению)
router.post("/register", async (req, res) => {
    try {
        const user = req.body; //получаем данные пользователя из тела запроса
        //проверяем количество пользователей в коллекции
        const countUsers = await db.collection("users").countDocuments();
        //если пользователей нет, то первый получит роль админа, иначе юзера
        countUsers == 0 ? (user.role = "admin") : (user.role = "user");
        const result = await db.collection("users").insertOne(user);
        //в ответе отправляем id добавленной записи (нового пользователя)
        res.json({
            message: "Новый пользователь успешно зарегистрирован",
            body: result.insertedId,
        });
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при регистрации пользователя",
        });
    }
});

//вход(проверка существования пользователя)
router.post("/login", async (req, res) => {
    try {
        const user = req.body; //получаем данные пользователя из тела запроса
        //находим пользователя по email и паролю
        const findUser = await db.collection("users").findOne({
            email: user.email,
            password: user.password,
        });
        if (user) {
            res.json({
                message: `Вход успешно выполнен`,
                body: {
                    id: findUser._id,
                    firstname: findUser.firstname,
                    lastname: findUser.lastname,
                    email: findUser.email,
                    age: findUser.age,
                    role: findUser.role,
                },
            });
        } else {
            res.status(404).json({
                message: `Пользователь с id ${id} не найден`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при входе",
        });
    }
});

module.exports = router;
