// import library yang dibutuhkan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// tambahan setup untuk import
const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// masukkan express ke variabel app
const app = express();

// mengakses GoogleGenAI dengan API Key dari file .env lalu dialiaskan ke variabel ai
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// masukkan gemini 2.5 flash ke variabel GEMINI_MODEL
const GEMINI_MODEL = "gemini-2.5-flash"

// menggunakan library cors, karena kita akses express api nya dari frontend
app.use(cors());

// menggunakan express.json() karena kita akan mengakses input dan output json
app.use(express.json());

// tambahan middleware untuk file static frontend
app.use(express.static(path.join(dirname, 'public')))

// memasukkan 3000 sebagai nomor PORT
const PORT = 3000;

// ketika dijalankan dia akan menulis di console: Server ready on ...
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`))

// fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    try {
        const text =
            resp?.response?.candidates?.[0].content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.log("Error extracting text: ", err);
        return JSON.stringify(resp, null, 2);
    }
}

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error("Messages must be an array");
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{text: msg.content}]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
        