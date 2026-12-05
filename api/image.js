
export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({
            error: 'Method not allowed.'
        });
    }

    const file = req.query.file;

    if (
        typeof file !== 'string' ||
        !/^[a-z0-9-]+\.jpg$/i.test(file)
    ) {
        return res.status(400).json({
            error: 'Invalid image filename.'
        });
    }

    try {
        const imageUrl = `https://images.novatech.co.uk/${file}`;

        const response = await fetch(imageUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 ComponentCorner/1.0'
            }
        });

        if (!response.ok) {
            return res.status(502).json({
                error: 'Upstream image request failed.',
                upstreamStatus: response.status,
                upstreamStatusText: response.statusText
            });
        }

        const contentType = response.headers.get('content-type');

        if (!contentType || !contentType.startsWith('image/')) {
            return res.status(502).json({
                error: 'Invalid image response.',
                contentType
            });
        }

        const imageData = Buffer.from(
            await response.arrayBuffer()
        );

        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

        return res.status(200).send(imageData);

    } catch (error) {
        console.error('Image proxy error:', error);

        return res.status(502).json({
            error: 'Product image could not be loaded.',
            details: error.message
        });
    }
}
