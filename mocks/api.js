const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT ?? 3000;
const PUBLIC_PORT = process.env.PUBLIC_PORT ?? PORT;

const IMAGES_SERVE_PATH = 'images';

const KNOWN_TOTE_BARCODES = ['10234', '20543', '30123'];

app.use(`/${IMAGES_SERVE_PATH}`, express.static(path.join(__dirname, 'assets')));
app.use(bodyParser.json());

app.use(
    cors({
        origin: '*',
        credentials: true,
        optionsSuccessStatus: 200,
    })
);

app.get('/api/tote/:id/contents', (req, res) => {
    switch (req.params.id) {
        case KNOWN_TOTE_BARCODES[0]:
            res.json({
                contents: {
                    article: {
                        name: 'Apples',
                        image: `http://localhost:${PUBLIC_PORT}/${IMAGES_SERVE_PATH}/apple.jpeg`,
                    },
                    quantity: 5,
                }
            });
            break;
        case KNOWN_TOTE_BARCODES[1]:
            res.json({
                contents: {
                    article: {
                        name: 'Bananas',
                        image: `http://localhost:${PUBLIC_PORT}/${IMAGES_SERVE_PATH}/bananas.jpeg`,
                    },
                    quantity: 10,
                }
            });
            break;
        case KNOWN_TOTE_BARCODES[2]:
            res.json({
                contents: {
                    article: {
                        name: 'Oranges',
                        image: `http://localhost:${PUBLIC_PORT}/${IMAGES_SERVE_PATH}/oranges.jpeg`,
                    },
                    quantity: 1,
                }
            });
            break;
        default:
            res.status(404).json({
                error: `Tote with id ${req.params.id} not found.`
            });
    }
});

app.post('/api/tote/:id/report-issue', (req, res) => {
    if (!req.body?.issue || !req.body?.quantity) {
        res.status(422).json({
            error: 'Invalid request body'
        });
    } else if (!KNOWN_TOTE_BARCODES.includes(req.params.id)) {
        res.status(404).json({
            error: `Tote ${req.params.id} not found.`
        });
    }

    res.json({
        message: `Issue reported for tote ${req.params.id}`
    });
});

app.post('/api/tote/:id/complete', (req, res) => {
    if (!KNOWN_TOTE_BARCODES.includes(req.params.id)) {
        res.status(404).json({
            error: `Tote ${req.params.id} not found.`
        });
    }

    res.json({
        message: `Tote ${req.params.id} returned successfully`
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
