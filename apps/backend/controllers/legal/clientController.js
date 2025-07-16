import Client from "../../models/legal/Client.js";


// Create a new client
export const createClient = async (req, res) => {
  try {
    const client = new Client({
      ...req.body,
      created_by: req.user._id,
      associated_lawyers: [req.user._id]
    });
    await client.save();
    res.status(201).json(client);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all clients
export const getClients = async (req, res) => {
  try {
    const clients = await Client.find().populate("associated_lawyers", "name email");
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get a client by ID
export const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id).populate("associated_lawyers", "name email");
    if (!client) return res.status(404).json({ error: "Client not found" });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a client
export const updateClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!client) return res.status(404).json({ error: "Client not found" });
    res.json(client);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a client
export const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ error: "Client not found" });
    res.json({ message: "Client deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
