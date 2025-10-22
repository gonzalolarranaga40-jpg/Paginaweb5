export default async function handler(request, response) {
  const { method, headers } = request;
  const { path = [] } = request.query;

  const targetUrl = `http://34.176.250.35:8080/system/api/${Array.isArray(path) ? path.join('/') : path}`;

  try {
    const init = {
      method,
      headers: {
        // Forward only safe headers
        'content-type': headers['content-type'] || 'application/json',
        'authorization': headers['authorization'] || '',
        'accept': headers['accept'] || 'application/json',
      },
      body: ['GET', 'HEAD'].includes(method) ? undefined : request,
    };

    const upstream = await fetch(targetUrl, init);
    // Forward status and headers
    response.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      // Avoid overwriting forbidden headers
      if (!['content-encoding', 'transfer-encoding'].includes(key)) {
        response.setHeader(key, value);
      }
    });

    const buffer = await upstream.arrayBuffer();
    response.send(Buffer.from(buffer));
  } catch (error) {
    console.error('Proxy error:', error);
    response.status(502).json({ message: 'Bad gateway', error: String(error?.message || error) });
  }
}


