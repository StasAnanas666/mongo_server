const express = require("express");
const router = express.Router();
const objectId = require("mongodb").ObjectId;
const { db } = require("../db");
const findUserById = require("../helpers");

//получение всех задач
router.get("/", async (req, res) => {
    try {
        //ищем документы в коллекции и преобразуем результат в массив
        const tasks = await db.collection("tasks").find().toArray();
        const users = await db.collection("users").find().toArray();
        const resultTasks = tasks.map((task) => {
            return {
                _id: task._id,
                title: task.title,
                deadline: task.deadline,
                priority: task.priority,
                status: task.status,
                userId: task.userId,
                user: findUserById(task, users),
            };
        });
        res.json({
            message: "Получен список задач",
            body: resultTasks,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Произошла ошибка при получении списка задач",
        });
    }
});

//поиск по id
router.get("/:id", async (req, res) => {
    try {
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        const task = await db.collection("tasks").findOne({ _id: id }); //ищем в коллекции задачу по переданному id
        if (task) {
            res.json({
                message: `Получена задача с id: ${id}`,
                body: task,
            });
        } else {
            res.status(404).json({
                message: `Задача не найдена`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при получении задачи по id",
        });
    }
});

//добавление
router.post("/", async (req, res) => {
    try {
        const task = req.body; //получаем данные задачи из тела запроса
        const result = await db.collection("tasks").insertOne(task);
        //в ответе отправляем id добавленной записи (новой задачи)
        res.json({
            message: "Новая задача добавлена",
            body: task,
        });
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при добавлении задачи",
        });
    }
});

//изменение
router.put("/:id", async (req, res) => {
    try {
        const editedTask = req.body; //получаем измененную задачу из тела запроса
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        //находим задачу по id, меняем данные задачи на переданные и возвращаем задачу после изменения
        const task = await db.collection("tasks").findOneAndUpdate(
            { _id: id },
            {
                $set: {
                    title: editedTask.title,
                    deadline: editedTask.deadline,
                    priority: editedTask.priority,
                },
            },
            { returnDocument: "after" }
        );
        if (task) {
            res.json({
                message: `Задача обновлена`,
                body: {
                    _id: task._id,
                    title: task.title,
                    deadline: task.deadline,
                    priority: task.priority,
                },
            });
        } else {
            res.status(404).json({
                message: `Задача не найдена`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при изменении задачи",
        });
    }
});

//взять задачу в работу, закрепление пользователя
router.put("/:userId/take/:todoId", async (req, res) => {
    try {
        let { todoId, userId } = req.params; //извлекаем данне из адресной строки
        //преобразуем id задачи и пользователя в тип ObjectId
        todoId = new objectId(todoId);
        userId = new objectId(userId);
        //находим пользователя по id
        const user = await db.collection("users").findOne({ _id: userId });
        //если пользователь не найден
        if (!user)
            return res.status(404).json({ message: "Пользователь не найден" });
        //находим задачу по id, меняем статус задачи, закрепляем пользователя и возвращаем задачу после изменения
        const task = await db.collection("tasks").findOneAndUpdate(
            { _id: todoId },
            {
                $set: {
                    status: "in-progress",
                    userId: userId,
                },
            },
            { returnDocument: "after" }
        );
        if (task) {
            res.json({
                message: `Задача взята в работу`,
                body: {
                    _id: task._id,
                    status: task.status,
                    userId: task.userId,
                },
            });
        } else {
            res.status(404).json({
                message: `Задача не найдена`,
            });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Произошла ошибка при взятии в работу задачи",
        });
    }
});

//завершение задачи
router.put("/complete/:id", async (req, res) => {
    try {
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        //находим задачу по id, меняем статус задачи и возвращаем задачу после изменения
        const task = await db.collection("tasks").findOneAndUpdate(
            { _id: id },
            {
                $set: {
                    status: "done",
                },
            },
            { returnDocument: "after" }
        );
        if (task) {
            res.json({
                message: `Задача завершена`,
                body: { _id: task._id, status: task.status },
            });
        } else {
            res.status(404).json({
                message: `Задача не найдена`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при завершении задачи",
        });
    }
});

//удаление задачи
router.delete("/:id", async (req, res) => {
    try {
        const id = new objectId(req.params.id); //извлекаем id из адресной строки и преобразуем в тип ObjectId
        //ищем задачу по id в БД, если нашли - удаляем
        const task = await db.collection("tasks").findOneAndDelete({ _id: id });
        if (task) {
            res.json({
                message: `Задача удалена`,
                body: task._id,
            });
        } else {
            res.status(404).json({
                message: `Задача не найдена`,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Произошла ошибка при удалении задачи",
        });
    }
});

module.exports = router;
