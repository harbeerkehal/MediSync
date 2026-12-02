const express = require("express");
const appointment_router = express.Router();

module.exports = (pool) => {

    const getAllAppointments = async (req, res)=> {
        try {
            const result = await pool.query('SELECT * FROM appointments');
            res.status(200).json(result.rows);
        } catch (err) {
            console.error('Error fetching appointments:', err);
            res.status(500).json({ error: 'Failed to fetch appointments' });
        }
    }


    const addAppointments = async (req, res) => {
        try {
            const {date, description, patient_id } = req.body;
            
            if (!date) {
                return res.status(400).json({ error: 'Date required' });
            }

            const query = `
                INSERT INTO appointments (date, description, patient_id)
                VALUES ($1, $2, $3)
                RETURNING *;
            `;

            const values = [date, description, patient_id];

            const result = await pool.query(query, values);
            res.status(201).json({ message: 'Appointment added successfully', appointment: result.rows[0] });
        } catch (err) {
            console.error('Error adding appointment:', err);
            res.status(500).json({ error: 'Failed to appointment' });
        }
    }

    appointment_router.route('/')
    .get(
        getAllAppointments
    )
    .post(
        addAppointments
    )


    const editAppointment = async (req, res) => {
        try {
            const { id } = req.params;
            const { date, description, patient_id } = req.body;
    
            const query = `
                UPDATE appointments 
                SET date = COALESCE($1, date), 
                    description = COALESCE($2, description), 
                    patient_id = COALESCE($3, patient_id)
                WHERE appointment_id = $4 
                RETURNING *;
            `;
    
            const values = [date, description, patient_id, id];
    
            const result = await pool.query(query, values);
    
            if (result.rows.length === 0) {
                return res.status(404).json({ error: "Appointment not found" });
            }
    
            res.status(200).json({ message: "Appointment updated successfully", appointment: result.rows[0] });
        } catch (error) {
            console.error("Error updating appointment:", error);
            res.status(500).json({ error: "Failed to update appointment" });
        }
    };

    const deleteAppointment = async (req, res) => {
        try {
            const { id } = req.params;
    
            const query = `DELETE FROM appointments WHERE appointment_id = $1 RETURNING *;`;

            const values = [id];
    
            const result = await pool.query(query, values);
    
            if (result.rows.length === 0) {
                return res.status(404).json({ error: "Patient not found" });
            }
    
            res.status(200).json({ message: "Appointment deleted successfully", deletedPatient: result.rows[0] });
        } catch (error) {
            console.error("Error deleting appointment:", error);
            res.status(500).json({ error: "Failed to delete appointment" });
        }
    }

    appointment_router.route('/:id')
    .put(
        editAppointment
    )
    .delete(
        deleteAppointment
    )

    return appointment_router;
}