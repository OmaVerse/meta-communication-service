const cron = require("node-cron");
const db = require("../db2"); 

function startAgentCountJob() {
  cron.schedule("30 19 * * *", async () => {
    console.log("Running Exotel count reset job at 7:30 PM");

    const query = `
      UPDATE exotel_agent
      SET total = total + count,
          count = 0
    `;

    try {
      await db.query(query); 
      console.log(" Exotel counts updated successfully.");
    } catch (error) {
      console.error(" Error updating Exotel counts:", error);
    }
  });
}

module.exports = { startAgentCountJob };
