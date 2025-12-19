require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

app.post('/api/mejorar-imagen', upload.single('image'), async (req, res) => {
    const DEEPAI_KEY = process.env.DEEPAI_API_KEY; 

    if (!DEEPAI_KEY) {
        return res.status(500).json({ error: 'Falta configuración de API Key en el servidor' });
    }

    const formData = new FormData();
    
    // Si viene archivo (File) o URL (texto)
    if (req.file) {
        const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
        formData.append('image', blob, req.file.originalname);
    } else if (req.body.imageUrl) {
        formData.append('image', req.body.imageUrl);
    } else {
        return res.status(400).json({ error: 'No se envió imagen ni URL' });
    }

    try {
        const response = await fetch('https://api.deepai.org/api/torch-srgan', {
            method: 'POST',
            headers: { 'api-key': DEEPAI_KEY },
            body: formData
        });

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error procesando la imagen' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor listo en puerto ${PORT}`));
