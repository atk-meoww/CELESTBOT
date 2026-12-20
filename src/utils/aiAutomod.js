const axios = require('axios');

async function checkToxicity(messageContent, badwordsList = []) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return false;

    if (!messageContent || messageContent.trim().length < 2) return false;

    const badwordsStr = badwordsList.length > 0 
      ? `\n\nCHÚ Ý: Server này ĐẶC BIỆT CẤM các từ sau: ${badwordsList.join(', ')}. Hãy phạt nặng nếu người dùng dùng các từ này hoặc biến thể của chúng.` 
      : '';

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: `Bạn là hệ thống AutoMod kiểm duyệt tin nhắn tiếng Việt. 
Nhiệm vụ: Đánh giá xem tin nhắn CÓ chứa ngôn từ độc hại, chửi thề, tục tĩu, văng tục hay lăng mạ người khác KHÔNG.
Lưu ý quan trọng: 
- Bỏ qua các từ viết tắt giao tiếp bình thường (vd: "v" = "vậy", "r" = "rồi", "k" = "không", "dc" = "được").
- CHỈ phạt những từ chửi thề rõ ràng hoặc lóng chửi thề thô tục (vd: đm, vcl, cđm, đcm, vãi l, ngu).${badwordsStr}
CHỈ TRẢ VỀ ĐÚNG 1 TỪ DUY NHẤT:
- Trả về "YES" nếu tin nhắn có từ chửi thề/độc hại.
- Trả về "NO" nếu tin nhắn bình thường hoặc không chắc chắn.`
          },
          {
            role: 'user',
            content: messageContent
          }
        ],
        temperature: 0.1,
        max_tokens: 10
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = response.data.choices[0].message.content.trim().toUpperCase();
    return result.includes('YES');
  } catch (error) {

    const code = error.code || error.response?.status || '';
    const msg = error.message || '';
    const isNetworkError = ['ECONNRESET','ETIMEDOUT','ENOTFOUND','ECONNABORTED','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET'].some(e => msg.includes(e) || code === e);
    const isRateLimit = error.response?.status === 429;
    if (!isNetworkError && !isRateLimit) {
      console.error('[AI Automod] Lỗi Groq API:', msg || error.code || 'Unknown error');
    }
    return false;
  }
}

module.exports = { checkToxicity };
