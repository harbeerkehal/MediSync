const express = require('express');
const patient_router = express.Router();


module.exports = (pool) => {

    const getAllPatients = async (req, res) => {
        try {
            const result = await pool.query('SELECT * FROM patients');
            res.status(200).json(result.rows);
        } catch (err) {
            console.error('Error fetching patients:', err);
            res.status(500).json({ error: 'Failed to fetch patients' });
        }
    }

    
    const addPatient = async (req, res) => {
        try {
            const {name, dob, family_member_name, phone_number, email, address, latitude, longitude } = req.body;
            
            if (!name || !dob) {
                return res.status(400).json({ error: 'Name and date of birth are required' });
            }

            const query = `
                INSERT INTO patients (name, dob, family_member_name, phone_number, email, address, latitude, longitude)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                RETURNING *;
            `;

            const values = [name, dob, family_member_name, phone_number, email, address, latitude, longitude];

            const result = await pool.query(query, values);
            res.status(201).json({ message: 'Patient added successfully', patient: result.rows[0] });
        } catch (err) {
            console.error('Error adding patient:', err);
            res.status(500).json({ error: 'Failed to add patient' });
        }
    }
    
    patient_router.route('/')
        .get(
            getAllPatients
        )
        .post(
            addPatient
        )


    const editPatient = async (req, res) => {
        try {
            const { id } = req.params;
            const { name, dob, family_member_name, phone_number, email, address, latitude, longitude } = req.body;
    
            const query = `
                UPDATE patients 
                SET name = COALESCE($1, name), 
                    dob = COALESCE($2, dob), 
                    family_member_name = COALESCE($3, family_member_name), 
                    phone_number = COALESCE($4, phone_number), 
                    email = COALESCE($5, email), 
                    address = COALESCE($6, address), 
                    latitude = COALESCE($7, latitude), 
                    longitude = COALESCE($8, longitude) 
                WHERE id = $9 
                RETURNING *;
            `;
    
            const values = [name, dob, family_member_name, phone_number, email, address, latitude, longitude, id];
    
            const result = await pool.query(query, values);
    
            if (result.rows.length === 0) {
                return res.status(404).json({ error: "Patient not found" });
            }
    
            res.status(200).json({ message: "Patient updated successfully", patient: result.rows[0] });
        } catch (error) {
            console.error("Error updating patient:", error);
            res.status(500).json({ error: "Failed to update patient" });
        }
    }
    const deletePatient = async (req, res) => {
        try {
            const { id } = req.params;
    
            const query = `DELETE FROM patients WHERE id = $1 RETURNING *;`;
            const values = [id];
    
            const result = await pool.query(query, values);
    
            if (result.rows.length === 0) {
                return res.status(404).json({ error: "Patient not found" });
            }
    
            res.status(200).json({ message: "Patient deleted successfully", deletedPatient: result.rows[0] });
        } catch (error) {
            console.error("Error deleting patient:", error);
            res.status(500).json({ error: "Failed to delete patient" });
        }
    }

    patient_router.route('/:id')
        .put(
            editPatient
        )
        .delete(
            deletePatient
        )

    

    const patientLogin = async (req, res) => {
        const { patient_id } = req.body;
        if (!patient_id) {
            return res.status(400).json({ error: "Patient ID is required" });
        }
        try {
            const result = await pool.query("SELECT * FROM patients WHERE id = $1", [patient_id]);
            if (result.rows.length === 0) {
            return res.status(401).json({ error: "Invalid patient ID" });
            }
            res.status(200).json({ message: "Patient login successful", patient: result.rows[0] });
        } catch (err) {
            console.error("Error during patient login:", err);
            res.status(500).json({ error: "Internal server error" });
        }
        };

    patient_router.post("/login", patientLogin);
    return patient_router;
}