const express = require('express');
const app = express();
app.use(express.json());
const pool = require("./Config/db");
const jwt = require("jsonwebtoken");


app.get("/user", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM users");
        return res.status(200).json(result.rows);
    } catch (err) {
        return res.status(500).json({
            error: err,
            msg: "Database-error!!"
        })
    }
})



app.post("/signup", async (req, res) => {
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    try {
        const response = await pool.query(
            `INSERT INTO users (username, email, password)
             VALUES ($1, $2, $3) RETURNING id`,
            [username, email, password]
        );

        return res.status(202).json({
            id: response.rows[0].id,
            msg: "User on boarding is sucessfull!!"
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            msg: "Database error",
            err: err.message
        })
    }
})


//------------signin-----------------

app.post("/signin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    try {
        const userexist = await pool.query(`SELECT * FROM users
             WHERE USERNAME = $1 and password = $2` ,
            [username, password]);

        if (userexist.rows.length === 0) {
            return res.status(403).json({
                msg: "user not found!!"
            })
        }
        console.log(userexist);
        const userId = userexist.rows[0].id;

        const payload = {
            username: username,
            userId: userId
        }
        const secret = process.env.JWT_SECRET;
        const options = { expiresIn: '1h' };

        const token = jwt.sign(payload, secret, options);

        return res.status(202).json({
            msg: "Login sucessfull",
            token: token
        })
    } catch (err) {
        return res.status(500).json({
            msg: "Internal server error!!!",
            err: err.message
        })
    }
})


app.delete("/delete", async (req, res) => {
    const username = req.body.username;
    try {
        const user = await pool.query(`SELECT * FROM users
            WHERE USERNAME = '${username}' Returning id`)


        await pool.query(`DELETE FROM users 
            WHERE USERNAME = '${username}'
        `)

        return res.status(200).json({
            id: user.rows[0].id,
            msg: "Delete request is sucessfull!!"
        })
    } catch (err) {
        return res.json({
            err: err.message,
            msg: "Delete request failed"

        })
    }

})
const PORT = process.env.PORT || 3000;

app.listen(PORT);
console.log(`app.listen on ${PORT}`);
