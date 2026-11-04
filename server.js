const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

let latest_data = {};

app.use(express.json()); 
app.use(express.static('public')); 
app.use('/three', express.static(path.join(__dirname, 'node_modules/three')));
app.use('/ar-js', express.static(path.join(__dirname, 'node_modules/@ar-js-org/ar.js/three.js/build')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.get("/api/get_sensor_data", (req, res) => {
    res.send({data: latest_data});
})

app.post('/api/receive_sensor_data', (req, res) => {
    console.log(req.body);

    latest_data = req.body;

    res.status(201).json({
        success: true,
        message: 'success',
        data: {},
    });
});


app.listen(port, "0.0.0.0", () => {
  console.log(`running at http://localhost:${port}`);
});