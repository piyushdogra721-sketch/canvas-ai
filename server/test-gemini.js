import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyA_YOUR_KEY'; // Let's use it if available, or just fetch without key and see if we get 401 instead of 404

// We need an api key to run listModels.
async function listModels() {
  // If no env var, we'll try to just read from the user's config or we can't test it.
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_string_to_avoid_crash');
  try {
    const models = await genAI.getGenerativeModel({model:'gemini-2.5-flash'}).generateContent('hello');
    console.log(models);
  } catch (e) {
    console.error(e.message);
  }
}
listModels();
