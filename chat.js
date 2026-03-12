// api/chat.js

export default async function handler(req, res) {
    // 1. 安全校验：仅允许 POST 请求
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed. Please use POST.' });
    }

    // 2. 提取前端传来的上下文
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Invalid request: "messages" array is required.' });
    }

    // 3. 获取环境变量中的 API Key
    const apiKey = process.env.ZHIPU_API_KEY;
    if (!apiKey) {
        console.error('Server Error: ZHIPU_API_KEY is not defined in environment variables.');
        return res.status(500).json({ error: 'Server configuration error.' });
    }

    try {
        // 4. 向智谱真实 API 发起请求
        // 将模型配置下沉到服务端，防止前端篡改
        const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'glm-4-flash',
                messages: messages,
                temperature: 0.7 // 保持魏晋风度的随机性
            })
        });

        // 5. 处理上游 API 报错
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Upstream API Error [${response.status}]:`, errorText);
            return res.status(response.status).json({ error: 'Failed to fetch from Zhipu API.' });
        }

        const data = await response.json();

        // 6. 将智谱的响应原样透传给前端
        return res.status(200).json(data);

    } catch (error) {
        // 捕获网络异常或超时
        console.error('Serverless Function Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}