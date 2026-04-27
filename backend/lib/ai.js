const Groq = require('groq-sdk');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// إعداد Groq باستخدام المفتاح من ملف .env
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY // تأكد من وجود GROQ_API_KEY في .env
});

const ai = {
  /**
   * دالة لإرسال الطلبات إلى Groq والحصول على استجابة JSON نظيفة
   */
  chat: async (systemPrompt, userPrompt) => {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model: 'llama-3.3-70b-versatile', // أحدث وأقوى موديل متاح في Groq
        response_format: { type: 'json_object' }, // إجبار الموديل على الرد بصيغة JSON
        temperature: 0.1, // درجة حرارة منخفضة لضمان الدقة وعدم التخريف
      });

      // تحويل النص المستلم إلى كائن JavaScript
      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error("❌ Groq API Error:", error.message);
      throw error;
    }
  }
};

module.exports = ai;