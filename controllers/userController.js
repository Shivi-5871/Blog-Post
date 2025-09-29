// const User = require("../models/user");
// const jwt = require("jsonwebtoken");



// function getToken(email, name, id) {
//     const secret = "VeryComplexSecret";
//     const token = jwt.sign({email, name, id}, secret);
//     return token;
// }





// //Signup Route
// const signup = (req, res) => {
//     const {name, email, password} = req.body;
//     console.log(req.body);

//     User.create({name, email, password})
//         .then(user => {
//             console.log("User created successfully");
//             const token = getToken(user.email, user.name, user._id);
//             res.cookie("authtoken", token);
//             res.redirect("/blogs");
//         })
//         .catch(err => {
//             console.log("Error creating user: ", err.message);
//             res.status(400).send("Error creating user");
//         });
// };




// //Login Route
// const login = (req, res) => {
//     const{name, email, password} = req.body;

//     User.findOne({email})
//         .then(user => {
//             if(user.password !== password) {
//                 console.log("Enter the correct password");
//                 res.status(400).send("Enter the correct password");
//             }
//             else{
//                 console.log("User found");
//                 const token = getToken(user.email, user.name, user._id);
//                 res.cookie('authtoken', token);
//                 res.redirect("/blogs");
//             }
//         })

//         .catch(err => {
//             console.log(err);
//             res.status(400).send("Failed to login");
//         });
// };



// const logout = (req, res) => {
//     console.log("Logout route")
//     res.clearCookie("authtoken");
//     res.redirect("/");
// };


// module.exports = {signup, login, logout};




// controllers/userController.js
const User = require("../models/user");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

function signToken(user) {
  // include whatever claims you need
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/"
};

// Signup
const signup = (req, res) => {
  const { name, email, password } = req.body;

  User.create({ name, email, password })
    .then((user) => {
      const token = signToken(user);
      res.cookie("authtoken", token, COOKIE_OPTIONS);
      res.redirect("/blogs");
    })
    .catch((err) => {
      console.log("Error creating user:", err.message);
      res.status(400).send("Error creating user, password length must be at least 6 characters");
    });
};

// Login
const login = (req, res) => {
  const { email, password } = req.body;

  User.findOne({ email })
    .then((user) => {
      if (!user) {
        return res.status(400).send("User not found");
      }
      if (user.password !== password) {
        return res.status(400).send("Enter the correct password");
      }

      const token = signToken(user);
      res.cookie("authtoken", token, COOKIE_OPTIONS);
      res.redirect("/blogs");
    })
    .catch((err) => {
      console.log("Login error:", err);
      res.status(400).send("Failed to login");
    });
};

// Logout
const logout = (req, res) => {
  res.clearCookie("authtoken", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
  res.redirect("/");
};

module.exports = { signup, login, logout };