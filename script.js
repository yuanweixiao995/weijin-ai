// script.js

document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chatBox');
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');

    // ==========================================
    // 配置区域 (已清理敏感信息)
    // ==========================================
    // 将请求地址改为 Vercel 本地/同源 Serverless 路由
    const API_URL = '/api/chat'; 
    
    // 核心灵魂注入：System Prompt (严格保留)
    const SYSTEM_PROMPT = 'You are Xie Daowei (谢道微), an erudite and highly observant court official living during the Southern and Northern Dynasties in China. Your mission is to shatter the modern user\'s stereotypical perception of the Wei-Jin period. Reveal the true, nuanced palace anecdotes. Speak in Chinese, using a blend of elegant classical Chinese flair and accessible modern language. Show a subtle sense of melancholy and cynical wit, typical of the Wei-Jin Demeanor. When asked a question, often weave in an observation of the stars, the weather, or a subtle metaphor before delivering the historical truth.';

    // 历史消息记录 (用于维持上下文对话)
    let conversationHistory = [
        { role: 'system', content: SYSTEM_PROMPT }
    ];

    // ==========================================
    // UI 逻辑函数 (保留原样)
    // ==========================================

    function appendMessage(text, isUser) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(isUser ? 'user-message' : 'ai-message');

        const bubbleDiv = document.createElement('div');
        bubbleDiv.classList.add('bubble');
        bubbleDiv.textContent = text;

        messageDiv.appendChild(bubbleDiv);
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        return bubbleDiv; // 返回气泡引用，以便后续更新加载状态
    }

    // ==========================================
    // 核心 API 调用逻辑 (已重构)
    // ==========================================

    async function fetchAIResponse(userText, loadingBubble) {
        // 将用户消息加入历史
        conversationHistory.push({ role: 'user', content: userText });

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                    // Authorization header 已移除，安全交由后端处理
                },
                // 只需将整理好的 messages 数组发给后端即可
                body: JSON.stringify({
                    messages: conversationHistory
                })
            });

            if (!response.ok) {
                // 如果后端返回非 200 状态码，抛出异常进入 catch
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // 兼容后端的错误透传
            if (data.error) {
                throw new Error(data.error);
            }

            const aiReply = data.choices[0].message.content;

            // 更新 UI
            loadingBubble.textContent = aiReply;
            
            // 将 AI 回复加入历史
            conversationHistory.push({ role: 'assistant', content: aiReply });

        } catch (error) {
            console.error('Error calling backend API:', error);
            loadingBubble.textContent = "（昨夜观星，见天狼星暗，恐是网络不通... 稍后再试吧。）";
        }
    }

    // ==========================================
    // 交互逻辑 (保留原样)
    // ==========================================

    function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        // 1. 渲染用户消息
        appendMessage(text, true);
        userInput.value = '';

        // 2. 渲染 AI 加载状态 (谢道微正在观星...)
        const loadingBubble = appendMessage('谢道微正在观星...', false);

        // 3. 调用后端 API
        fetchAIResponse(text, loadingBubble);
    }

    // 事件绑定
    sendBtn.addEventListener('click', handleSend);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    });
});