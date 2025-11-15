const axios = require("axios");
const db = require("../../db2");
const { emitEvent: emit } = require("../../websocket");

const addUser = async (req, res) => {
  try {
    const { 
        name, 
        contact_number, 
        country_code, 
        extension, 
        email, 
        alternate_contact_number, 
        alternate_cc, 
        panel_access, 
        receive_calls, 
        contact_type 
    } = req.body;

    if (!name || !contact_number || !country_code || !extension) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, contact_number, country_code, and extension are required fields.' 
      });
    }

    const requestBody = {
      token: process.env.MYOPERATOR_API_TOKEN,
      name,
      contact_number,
      country_code,
      extension,
    };

    if (email) requestBody.email = email;
    if (alternate_contact_number) requestBody.alternate_contact_number = alternate_contact_number;
    if (alternate_cc) requestBody.alternate_cc = alternate_cc;
    if (panel_access) requestBody.panel_access = panel_access;
    if (receive_calls) requestBody.receive_calls = receive_calls;
    if (contact_type) requestBody.contact_type = contact_type;

    const response = await axios.post(
      'https://developers.myoperator.co/user',
      requestBody
    );

    console.log('MyOperator Add User API Response:', response.data);

    emit('user_added_myoperator', { success: true, data: response.data });

    res.status(response.status).json(response.data);

  } catch (error) {
    console.error('Add User API call failed:', error.response ? error.response.data : error.message);
    emit('user_added_myoperator', { 
      success: false, 
      error: error.response ? error.response.data : error.message 
    });

    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
  }
};

const deleteUser = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({ success: false, message: 'user_id is a required field.' });
    }
    
    const requestBody = {
      access_token: process.env.MYOPERATOR_ACCESS_TOKEN,
      secret_token: process.env.MYOPERATOR_SECRET_TOKEN,
      user_id
    };

    const response = await axios.post(
      'https://api.myoperator.com/api/v1/user/delete',
      requestBody
    );

    console.log('MyOperator Delete User API Response:', response.data);

    emit('user_deleted_myoperator', { success: true, user_id, data: response.data });
    
    res.status(response.status).json(response.data);

  } catch (error) {
    console.error('Delete User API call failed:', error.response ? error.response.data : error.message);
    emit('user_deleted_myoperator', { 
      success: false, 
      user_id: req.body.user_id,
      error: error.response ? error.response.data : error.message
    });

    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
  }
};

module.exports = {
    addUser,
    deleteUser,
}