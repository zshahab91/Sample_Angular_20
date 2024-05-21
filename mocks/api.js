const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT ?? 3000;
const PUBLIC_PORT = process.env.PUBLIC_PORT ?? PORT;

const IMAGES_SERVE_PATH = 'images';

const KNOWN_TOTE_BARCODES = ['10234', '20543', '30123'];

app.use(`/${IMAGES_SERVE_PATH}`, express.static('assets'));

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
            res.status(404).send({
                error: `Tote with id ${req.params.id} not found.`
            });
    }
});

app.post('/api/tote/:id/report-issue', (req, res) => {
    if (!req.body) {
        res.status(422).send({
            error: 'Invalid request body'
        });
    } else if (!KNOWN_TOTE_BARCODES.includes(req.params.id)) {
        res.status(404).send({
            error: `Tote ${req.body.tote} not found.`
        });
    }

    res.json({
        message: `Issue reported for tote ${req.params.tote}`
    });
});

app.post('/api/tote/:id/complete', (req, res) => {
    if (!req.body) {
        res.status(422).send({
            error: 'Invalid request body'
        });
    } else if (!KNOWN_TOTE_BARCODES.includes(req.params.id)) {
        res.status(404).send({
            error: `Tote ${req.body.tote} not found.`
        });
    }

    res.json({
        message: `Tote ${req.params.tote} returned successfully`
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
