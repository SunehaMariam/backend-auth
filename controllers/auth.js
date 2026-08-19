const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const filePath = path.join(
  process.cwd(),
  "data",
  "users.json"
);

const readData = () => {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, "utf8", (err, data) => {
      if (err) {
        reject(err);
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
  });
};

const writeData = (data) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(
      filePath,
      JSON.stringify(data, null, 2),
      "utf8",
      (err) => {
        if (err) {
          reject(err);
          return;
        }

        resolve();
      }
    );
  });
};


// ================= SIGNUP =================

exports.signup = async (req, res) => {
  try {
    console.log("SIGNUP BODY:", req.body);

    const {
      email,
      password,
      month,
      date,
      year,
      uname,
      username
    } = req.body;

    const users = await readData();

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      email,
      password: hashedPassword,
      month,
      date,
      year,
      uname,
      username
    };

    users.push(newUser);

    await writeData(users);

    res.status(201).json({
      message: "User created successfully",
      user: newUser
    });

  } catch (error) {
    console.log("SIGNUP ERROR:", error);

    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }
};


// ================= LOGIN =================

exports.login = async (req, res) => {

  try {

    const { email, password } = req.body;

    console.log("LOGIN BODY:", req.body);

    const users = await readData();

    const user = users.find(
      (user) => user.email === email
    );

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Incorrect password"
      });
    }

    // JWT TOKEN
    const token = jwt.sign(
      {
        email: user.email,
        username: user.username
      },
      "Secret123",
      {
        expiresIn: "1h"
      }
    );

    res.status(200).json({
      message: "Login successful",
      token: token,
      user: {
        email: user.email,
        username: user.username
      }
    });

  } catch (error) {

    console.log("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }
};