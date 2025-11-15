const db = require("../../db2");

async function createGroup({ name, description, exotelNumber, whatsappNumber, createdBy }) {
  const { rows } = await db.query(
    `
    INSERT INTO groups (name, description, exotel_number, whatsapp_number, created_at, updated_at, created_by)
    VALUES ($1, $2, $3, $4, NOW(), NOW(), $5)
    RETURNING *
    `,
    [name, description, exotelNumber, whatsappNumber, createdBy]
  );
  return rows[0];
}

async function getGroups() {
  const { rows } = await db.query(
    `
    SELECT g.*, 
           COALESCE(
             json_agg(
               json_build_object(
                 'id', a.id,
                 'name', a.name,
                 'email', a.email,
                 'mobile_number', a.mobile_number,
                 'role', a.role
               )
             ) FILTER (WHERE a.id IS NOT NULL), '[]'
           ) AS agents
    FROM groups g
    LEFT JOIN group_agent ga ON g.id = ga.group_id
    LEFT JOIN agents a ON ga.agent_id = a.id
    GROUP BY g.id
    ORDER BY g.created_at DESC
    `
  );
  return rows;
}

async function getGroupById(groupId) {
  const { rows } = await db.query(
    `
    SELECT g.*, 
           COALESCE(
             json_agg(
               json_build_object(
                 'id', a.id,
                 'name', a.name,
                 'email', a.email,
                 'mobile_number', a.mobile_number,
                 'role', a.role
               )
             ) FILTER (WHERE a.id IS NOT NULL), '[]'
           ) AS agents
    FROM groups g
    LEFT JOIN group_agent ga ON g.id = ga.group_id
    LEFT JOIN agents a ON ga.agent_id = a.id
    WHERE g.id = $1
    GROUP BY g.id
    `,
    [groupId]
  );
  return rows[0];
}

async function updateGroup(groupId, { name, description, exotelNumber, whatsappNumber }) {
  const { rows } = await db.query(
    `
    UPDATE groups
    SET name = COALESCE($1, name),
        description = COALESCE($2, description),
        exotel_number = COALESCE($3, exotel_number),
        whatsapp_number = COALESCE($4, whatsapp_number),
        updated_at = NOW()
    WHERE id = $5
    RETURNING *
    `,
    [name, description, exotelNumber, whatsappNumber, groupId]
  );
  return rows[0];
}

async function deleteGroup(groupId) {
  const { rows } = await db.query(
    `DELETE FROM groups WHERE id = $1 RETURNING *`,
    [groupId]
  );
  return rows[0];
}

async function addAgentToGroup(groupId, agentId) {
  const { rows } = await db.query(
    `
    INSERT INTO group_agent (group_id, agent_id, created_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT (group_id, agent_id) DO NOTHING
    RETURNING *
    `,
    [groupId, agentId]
  );
  return rows[0];
}

async function removeAgentFromGroup(groupId, agentId) {
  const { rows } = await db.query(
    `DELETE FROM group_agent WHERE group_id = $1 AND agent_id = $2 RETURNING *`,
    [groupId, agentId]
  );
  return rows[0];
}

module.exports = {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  addAgentToGroup,
  removeAgentFromGroup,
};
