const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const FILE_PATH = path.join(__dirname, "text.json");

app.use(express.json());
const PORT = process?.env?.PORT || 5000;

const getData = async () => {
  try {
    const data = await fs.readFile(FILE_PATH, "utf8");
    return data.trim() ? JSON.parse(data) : [];
  } catch (error) {
    if (error.code === "ENOENT") return []; // File does not exist yet
    throw error;
  }
};
const saveData = async (parsedData) => {
  await fs.writeFile(FILE_PATH, JSON.stringify(parsedData, null, 2));
};

app.post("/", async (req, res) => {
  let parsedData = await getData();

  parsedData.push({
    id: parsedData.length > 0 ? parsedData[parsedData.length - 1].id + 1 : 1,
    ...req.body,
  });
  await saveData(parsedData);

  res.status(201).json(parsedData);
});

app.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    let parsedData = await getData();

    if (id) {
      parsedData = parsedData.filter((item, index) => item.id !== id);
    }
    await saveData(parsedData);

    res.json(parsedData);
  } catch (err) {
    res.status(500).json({ error: "Failed to delete record" });
  }
});

app.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    let parsedData = await getData();

    if (Number(req?.params?.id)) {
      const id = Number(req.params.id);
      const index = parsedData.findIndex((item, index) => item.id === id);

      if (index !== -1) {
        parsedData[index] = { ...parsedData[index], ...req.body };
      }
    }
    await saveData(parsedData);

    res.json(parsedData);
  } catch (err) {
    res.status(500).json({ error: "Failed to update record" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
