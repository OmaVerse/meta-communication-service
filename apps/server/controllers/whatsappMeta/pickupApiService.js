const axios = require('axios');
require("dotenv").config();

const PICKUP_API_BASE_URL = process.env.PICKUP_API_BASE_URL || 'http://localhost:3003';
const PICKUP_API_TOKEN = process.env.PICKUP_API_TOKEN;

const api = axios.create({
  baseURL: PICKUP_API_BASE_URL,
  headers: {
    'Authorization': `Bearer ${PICKUP_API_TOKEN}`,
    'Content-Type': 'application/json'
  }
});

const checkPincode = async (pincode) => {
  try {
    const { data } = await api.get(`https://backend.jobairoin.com/pincode/with-coordinates/wa/wa/${pincode}`);
    return data.success;
  } catch (error) {
    console.error(`Pincode ${pincode} is not operational or API error:`, error.response?.data || error.message);
    return false;
  }
};

const createDraftPickup = async (mobileNo) => {
  const { data } = await api.post('https://backend.jobairoin.com/pickups/draftWhatsapp', { mobileNo });
  return data;
};

const updatePickup = async (pickupId, updateData) => {
  const { data } = await api.put(`https://backend.jobairoin.com/pickups/${pickupId}`, updateData);
  return data;
};

const getPickup = async (pickupId) => {
  const { data } = await api.get(`https://backend.jobairoin.com/pickups/${pickupId}`);
  return data.data;
};

const getAvailableSlots = async (pincode, date) => {
  const formattedDate = date.split('-').join('%2F');
  const { data } = await api.get(`https://backend.jobairoin.com/v1/slot/available-slots?pincode=${pincode}&date=${formattedDate}`);
  return data?.data?.slot;
};

module.exports = {
  checkPincode,
  createDraftPickup,
  updatePickup,
  getPickup,
  getAvailableSlots,
};
