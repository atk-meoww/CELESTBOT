'use strict';
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

function getAIModel() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
}

async function chatWithAI(prompt, systemInstruction = null) {
  const model = getAIModel();
  
  const options = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ]
  };

  if (systemInstruction) {
    options.systemInstruction = {
      role: 'system',
      parts: [{ text: systemInstruction }]
    };
  }

  const result = await model.generateContent(options);
  const response = result.response;
  return response.text();
}

async function buildServerJSON(prompt) {
  const model = getAIModel();
  const systemInstruction = `
Bạn là một chuyên gia thiết kế server Discord. Nhiệm vụ của bạn là nhận yêu cầu của người dùng và trả về MỘT CHUỖI JSON HỢP LỆ mô tả cấu trúc server.
KHÔNG TRẢ VỜI BẤT KỲ VĂN BẢN NÀO KHÁC NGOÀI JSON.

Định dạng JSON yêu cầu:
{
  "name": "Tên Server",
  "roles": [
    { "name": "Tên Role", "color": "#HEX", "hoist": true, "permissions": ["Administrator"] }
  ],
  "categories": [
    {
      "name": "Tên Danh Mục",
      "channels": [
        { "name": "Tên Kênh", "type": 0, "topic": "Mô tả", "nsfw": false } // type 0 là text, 2 là voice
      ]
    }
  ]
}
  `;
  
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction: { role: 'system', parts: [{ text: systemInstruction }] },
    generationConfig: { responseMimeType: "application/json" }
  });
  
  const text = result.response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error('AI không trả về JSON hợp lệ: ' + text);
  }
}

module.exports = {
  chatWithAI,
  buildServerJSON
};
