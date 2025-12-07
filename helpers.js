const { ObjectId } = require("mongodb");

//функция получения данных пользователя по id
const findUserById = (task, users) => {
    const findedUser = users.find((u) =>
        u._id.equals(new ObjectId(task.userId))
    );
    return findedUser ? `${findedUser.firstname} ${findedUser.lastname}` : null;
};

module.exports = findUserById;
