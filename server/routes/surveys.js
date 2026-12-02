const express = require("express");
const survey_router = express.Router();

module.exports = (pool) => {
  const getAllQuestionnaires = async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM questionnaire");
      res.status(200).json(result.rows);
    } catch (err) {
      console.error("Error fetching questionnaires from YugabyteDB:", err);
      res.status(500).json({ error: "Failed to fetch questionnaires" });
    }
  };

  // Add a new questionnaire
  const addQuestionnaire = async (req, res) => {
    try {
      const {
        patient_id,
        vision_loss,
        vision_loss_eye,
        vision_loss_onset,
        vision_loss_pain,
        vision_loss_duration,
        redness,
        redness_eye,
        redness_onset,
        redness_pain,
        redness_duration,
        watering,
        watering_eye,
        watering_onset,
        watering_pain,
        watering_duration,
        watering_discharge,
        itching,
        itching_eye,
        itching_duration,
        pain,
        pain_eye,
        pain_onset,
        pain_duration,
        htn,
        diabetes,
        heart,
        drops_allergy,
        medicine_allergy,
        seasonal_allergy,
        contacts,
        contacts_duration,
        contacts_frequency,
        cataract,
        retinal,
      } = req.body;

      if (!patient_id) {
        return res.status(400).json({ error: "Patient ID is required" });
      }

      const query = `
            INSERT INTO questionnaire (
                patient_id, vision_loss, vision_loss_eye, vision_loss_onset, vision_loss_pain, vision_loss_duration,
                redness, redness_eye, redness_onset, redness_pain, redness_duration,
                watering, watering_eye, watering_onset, watering_pain, watering_duration, watering_discharge,
                itching, itching_eye, itching_duration,
                pain, pain_eye, pain_onset, pain_duration,
                htn, diabetes, heart,
                drops_allergy, medicine_allergy, seasonal_allergy,
                contacts, contacts_duration, contacts_frequency,
                cataract, retinal
            ) VALUES ($1, $2, $3, $4, $5, $6,
                      $7, $8, $9, $10, $11,
                      $12, $13, $14, $15, $16, $17, $18,
                      $19, $20, $21,
                      $22, $23, $24, $25,
                      $26, $27, $28,
                      $29, $30, $31,
                      $32, $33, $34,
                      $35)
            RETURNING id;
        `;

      const values = [
        patient_id,
        vision_loss,
        vision_loss_eye,
        vision_loss_onset,
        vision_loss_pain,
        vision_loss_duration,
        redness,
        redness_eye,
        redness_onset,
        redness_pain,
        redness_duration,
        watering,
        watering_eye,
        watering_onset,
        watering_pain,
        watering_duration,
        watering_discharge,
        itching,
        itching_eye,
        itching_duration,
        pain,
        pain_eye,
        pain_onset,
        pain_duration,
        htn,
        diabetes,
        heart,
        drops_allergy,
        medicine_allergy,
        seasonal_allergy,
        contacts,
        contacts_duration,
        contacts_frequency,
        cataract,
        retinal,
      ];

      const result = await pool.query(query, values);
      res
        .status(201)
        .json({ message: "Questionnaire added", id: result.rows[0].id });
    } catch (err) {
      console.error("Error adding questionnaire to YugabyteDB:", err);
      res.status(500).json({ error: "Failed to add questionnaire" });
    }
  };

  const deleteQuestionnaire = async (req, res) => {
    try {
      const { id } = req.params;

      const query = `
            DELETE FROM questionnaire 
            WHERE id = $1
            RETURNING id;
        `;

      const result = await pool.query(query, [id]);

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Questionnaire not found" });
      }

      res.status(200).json({ message: "Questionnaire deleted successfully" });
    } catch (err) {
      console.error("Error deleting questionnaire:", err);
      res.status(500).json({ error: "Failed to delete questionnaire" });
    }
  };

  // Get questionnaires by patient ID
  const getPatientQuestionnaires = async (req, res) => {
    try {
      const { patient_id } = req.params;

      const query = `
            SELECT * FROM questionnaire 
            WHERE patient_id = $1
            ORDER BY id DESC;
        `;

      const result = await pool.query(query, [patient_id]);
      res.status(200).json(result.rows);
    } catch (err) {
      console.error("Error fetching patient questionnaires:", err);
      res.status(500).json({ error: "Failed to fetch patient questionnaires" });
    }
  };

  survey_router.route("/").get(getAllQuestionnaires).post(addQuestionnaire);

  survey_router.route("/:id").delete(deleteQuestionnaire);

  // Add new route for fetching questionnaires by patient ID
  survey_router.route("/patient/:patient_id").get(getPatientQuestionnaires);

  return survey_router;
};
