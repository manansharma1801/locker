const express = require('express');
const bodyParser = require('body-parser');
const xlsx = require('xlsx');
const fs = require('fs');

const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(__dirname)); // Serve static files from the current directory

const excelFilePath = 'users.xlsx';

function initializeExcelFile() {
    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet([], { header: ['Name', 'Country'] });
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Users');
    xlsx.writeFile(workbook, excelFilePath);
}

if (!fs.existsSync(excelFilePath)) {
    // If the file does not exist, create it with headers
    initializeExcelFile();
}

app.post('/submit', (req, res) => {
    const { name, country } = req.body;

    // Read existing data from the file
    const existingWorkbook = xlsx.readFile(excelFilePath);
    const existingData = xlsx.utils.sheet_to_json(existingWorkbook.Sheets.Users);

    // Append new data
    existingData.push({ Name: name, Country: country });

    // Create a new workbook with the updated data
    const updatedWorkbook = xlsx.utils.book_new();
    const updatedWorksheet = xlsx.utils.json_to_sheet(existingData, { header: ['Name', 'Country'] });
    xlsx.utils.book_append_sheet(updatedWorkbook, updatedWorksheet, 'Users');

    // Write the updated workbook back to the file
    xlsx.writeFile(updatedWorkbook, excelFilePath);

    res.json({ message: 'Form submitted successfully!' });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
