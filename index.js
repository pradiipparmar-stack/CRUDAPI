require("dotenv").config(); // This lets your app read the .env file
const mongoose = require("mongoose");
const express = require("express");

const app = express();
const PORT = process?.env?.PORT || 5000;
app.use(express.json());
const MONGO_URI = process?.env?.MONGO_URI;
// Connect to the database
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log(err));

// A flexible blueprint that accepts any data structure
const DataSchema = new mongoose.Schema({}, { strict: false });
const DataModel = mongoose.model("Data", DataSchema);

app.get("/", async (req, res) => {
  try {
    const data = await DataModel.find();
    console.log("data", data, DataModel);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

app.post("/", async (req, res) => {
  try {
    const newData = await DataModel.create(req.body);
    res.status(201).json(newData);
  } catch (error) {}
});

app.put("/:id", async (req, res) => {
  try {
    const updatedData = await DataModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );

    if (!updatedData) {
      return res.status(404).json({ error: "Record not found" });
    }

    res.status(200).json(updatedData);
  } catch (e) {
    res.status(500).json({ error: "Failed to update data" });
  }
});

app.delete("/:id", async (req, res) => {
  try {
    const deletedData = await DataModel.findByIdAndDelete(req.params.id);

    if (!deletedData) {
      return res.status(404).json({ error: "Record not found" });
    }

    res.status(200).json({ message: "Deleted successfully", deletedData });
  } catch (e) {
    res.status(500).json({ error: "Failed to Deletw data" });
  }
});

app.listen(PORT, () => {
  console.log(DataModel, PORT, MONGO_URI);
});
