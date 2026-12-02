require("dotenv").config();
const express = require("express");
const user_router = express.Router();
const argon2 = require("argon2");
const jwt = require("jsonwebtoken");

const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;
module.exports = (pool) => {


    const authToken = (req, res, next) => {
      const token = req.header("Authorization")?.split(" ")[1];
      if (!token) return res.status(401).json({ error: "Denied Access" });
    
      jwt.verify(token, JWT_SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: "Token is Invalid" });
        req.user = user;
        next();
      });
    };
    
    //func to test if input is valid email addr
    const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    user_router.post("/login", async (req, res) => {
        const { email, password } = req.body;
        if (!email || !password)
          return res.status(400).json({ error: "Missing fields" });
      
        try {
          // checking if user is registered
          const result = await pool.query(
            "SELECT * FROM clinical_users WHERE email = $1",
            [email]
          );
          if (result.rows.length === 0)
            return res.status(401).json({ error: "Invalid credentials" });
      
          //if users registered checks password match
          const user = result.rows[0];
          const checkPass = await argon2.verify(user.password, password);
          if (!checkPass) return res.status(401).json({ error: "Invalid password" });
      
          // creates the jwt token for successful login
          const token = jwt.sign(
            {
              worker_id: user.worker_id,
              email: user.email,
              role: user.role,
              is_admin: user.is_admin,
            },
            JWT_SECRET_KEY,
            { expiresIn: "1h" }
          );
      
          res.json({ message: "Login successful", token });
        } catch (err) {
          console.error(err);
          res.status(500).json({ error: "Internal server error" });
        }
      });
  
  
    const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM clinical_users');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching clinical_users:', err);
        res.status(500).json({ error: 'Failed to fetch clinical_users' });
    }
    }

  
    const addUser = async (req, res) => {
        const {
            email,
            password,
            name,
            phone_number,
            role,
            specialization,
            is_admin,
            worker_id,
          } = req.body;
        
          if (!email || !password || !name || !role)
            return res.status(400).json({ error: "Missing required fields" });
        
          if (!validateEmail(email)) {
            return res.status(400).json({ error: "Invalid email format" });
          }
        
          try {
            // input validation test cases
            const existingUser = await pool.query(
              "SELECT * FROM clinical_users WHERE email = $1",
              [email]
            );
            if (existingUser.rows.length > 0) {
              return res.status(400).json({ error: "Email already in use" });
            }
        
            //if tests passed enters user into clinical users table
            const hashedPassword = await argon2.hash(password);
        
            const result = await pool.query(
              "INSERT INTO clinical_users (worker_id, name, email, phone_number, role, specialization, is_admin, password) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING worker_id, name, email, role, is_admin",
              [
                worker_id,
                name,
                email,
                phone_number,
                role,
                specialization || null,
                is_admin || false,
                hashedPassword,
              ]
            );
        
            res.status(201).json({
              message: "User has been registered successfully",
              user: result.rows[0],
            });
          } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Internal server error" });
          }
    }

    user_router.route('/')
        .get(
            getAllUsers
        )
        .post(
            addUser
        )

    
    const editUser = async (req, res) => {
        try {
            const { worker_id } = req.params;
            const { name, email, password, phone_number, role, specialization, is_admin } = req.body;
        
            const query = `
                UPDATE clinical_users 
                SET name = COALESCE($1, name), 
                    email = COALESCE($2, email), 
                    password = COALESCE($3, password), 
                    phone_number = COALESCE($4, phone_number), 
                    role = COALESCE($5, role), 
                    specialization = COALESCE($6, specialization), 
                    is_admin = COALESCE($7, is_admin)
                WHERE worker_id = $8 
                RETURNING *;
            `;
        
            const values = [name, email, password, phone_number, role, specialization, is_admin, worker_id];
        
            const result = await pool.query(query, values);
            res.json(result.rows[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Internal Server Error" });
        }
        
    }
    
    const deleteUser = async (req, res) => {
        try {
            const { worker_id } = req.params;

            const query = `DELETE FROM clinical_users WHERE worker_id = $1 RETURNING *;`;
            const values = [worker_id];

            const result = await pool.query(query, values);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: "User not found" });
            }

            res.status(200).json({ message: "User deleted successfully", deletedUser: result.rows[0] });
        } catch (error) {
            console.error("Error deleting user:", error);
            res.status(500).json({ error: "Failed to delete user" });
        }
    }
    
    user_router.route('/:worker_id')
        .put(
            editUser
        )
        .delete(
            deleteUser
        )
    return user_router;
    }