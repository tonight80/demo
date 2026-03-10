-- 1. Таблица Статусов
-- Используем обычный INT вместо SERIAL, так как мы заранее знаем конкретные ID (1, 2, 3)
CREATE TABLE status (
    id_status INT PRIMARY KEY,
    name_status VARCHAR(50) NOT NULL
);

-- Заполняем таблицу Status базовыми значениями
INSERT INTO status (id_status, name_status) VALUES
(1, 'Новая'),
(2, 'Идет обучение'),
(3, 'Обучение завершено');


-- 2. Таблица Пользователей
-- Слово "User" является зарезервированным в PostgreSQL, поэтому берем его в двойные кавычки
CREATE TABLE "User" (
    id_user SERIAL PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    pass VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    surname VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(100) NOT NULL UNIQUE
);


-- 3. Таблица Курсов
CREATE TABLE courses (
    id_cours SERIAL PRIMARY KEY,
    course_name VARCHAR(255) NOT NULL
);


-- 4. Таблица Заказов (связывает Пользователя, Курс и Статус)
CREATE TABLE orders (
    id_order SERIAL PRIMARY KEY,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_cours INT NOT NULL,
    pay DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    id_status INT NOT NULL DEFAULT 1,
    id_user INT NOT NULL,
    feedback TEXT,
    start_date VARCHAR(20),
    payment_method VARCHAR(50),

    FOREIGN KEY (id_cours) REFERENCES courses(id_cours) ON DELETE CASCADE,
    FOREIGN KEY (id_status) REFERENCES status(id_status) ON DELETE RESTRICT,
    FOREIGN KEY (id_user) REFERENCES "User"(id_user) ON DELETE CASCADE,

    CONSTRAINT check_feedback_status CHECK (
        feedback IS NULL OR id_status = 3
    )
);
