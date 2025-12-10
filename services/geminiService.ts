import { GoogleGenAI } from "@google/genai";
import { User, Habit } from '../types';
import { HABITS } from '../constants';

const getHabitLabels = (habitIds: string[]): string[] => {
  return habitIds.map(id => HABITS[id]?.label || id);
};

// Helper to initialize AI
const getAI = () => {
  if (!process.env.API_KEY) return null;
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getCompatibilityInsight = async (userA: User, userB: User): Promise<{ score: number; text: string }> => {
  const ai = getAI();
  // Fallback if no API key
  if (!ai) return { score: 75, text: "Compatibility check unavailable (API Key missing)." };

  const userAHabits = getHabitLabels(userA.habits).join(", ");
  const userBHabits = getHabitLabels(userB.habits).join(", ");

  const prompt = `
    Analyze the compatibility between two potential flatmates.
    
    User A (${userA.name}): 
    - Age: ${userA.age}
    - Occupation: ${userA.occupation}
    - Habits: ${userAHabits}
    - Bio: "${userA.bio}"
    
    User B (${userB.name}): 
    - Age: ${userB.age}
    - Occupation: ${userB.occupation}
    - Habits: ${userBHabits}
    - Bio: "${userB.bio}"
    
    Tasks:
    1. Calculate a "Compatibility Score" from 0 to 100 based on habits, age, and lifestyle overlap.
    2. Provide a 1-sentence "Vibe Check" summary of why they match or clash.
    
    Return JSON format:
    {
      "score": number,
      "text": "string (max 20 words)"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    const result = JSON.parse(response.text);
    return { 
        score: result.score || 50, 
        text: result.text || "Could not analyze compatibility." 
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { score: 0, text: "Could not generate vibe check." };
  }
};

export const generateSmartBio = async (user: User, keywords: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "Demo Mode: I am a chill software engineer looking for a cool place.";

  const habitLabels = getHabitLabels(user.habits).join(", ");
  
  const prompt = `
    Write a catchy, friendly, and short dating-app style bio for a flatmate finder app.
    Name: ${user.name}
    Occupation: ${user.occupation}
    Habits: ${habitLabels}
    User's rough thoughts: "${keywords || user.bio}"
    
    Make it sound human, approachable, and slightly witty. Max 2 sentences.
    No hashtags.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    return user.bio;
  }
};

export const generateIcebreaker = async (me: User, match: User): Promise<string> => {
  const ai = getAI();
  if (!ai) return "Hey! I saw we both like coffee. Wanna chat?";

  const myHabits = getHabitLabels(me.habits).join(", ");
  const matchHabits = getHabitLabels(match.habits).join(", ");

  const prompt = `
    Generate a fun, casual conversation starter (icebreaker) for ${me.name} to send to ${match.name}.
    
    My Context: ${me.occupation}, Interests: ${myHabits}.
    Match Context: ${match.name}, ${match.occupation}, Bio: "${match.bio}", Interests: ${matchHabits}.
    
    The message should be specific to something in their profile (a shared habit, their location, or job).
    Keep it short, friendly, and under 20 words. No "Hello" or generic greetings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.replace(/"/g, '').trim();
  } catch (error) {
    return "Hey! Your profile looks cool.";
  }
};

export const analyzeRentPrice = async (location: string, price: number, bhk: string, amenities: string[]): Promise<{ verdict: string; explanation: string }> => {
  const ai = getAI();
  if (!ai) return { verdict: "Fair Value", explanation: "Based on general market trends." };

  const prompt = `
    You are a real estate expert in Bangalore, India.
    Analyze this rental listing:
    Location: ${location}
    Price: ₹${price}
    Type: ${bhk}
    Amenities: ${amenities.join(', ')}

    Determine if this is a "Great Deal", "Fair Market Value", or "Premium/Expensive".
    Provide a very short 10-word explanation.
    
    Return JSON: { "verdict": "string", "explanation": "string" }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    return { verdict: "Analysis Unavailable", explanation: "Could not connect to pricing database." };
  }
};

// Helper to convert URL to Base64
async function urlToBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch image');
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        // remove data:image/jpeg;base64, prefix
        resolve(base64data.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Error fetching profile image:", e);
    throw e;
  }
}

export const verifyUserIdentity = async (profileImageUrl: string, selfieBase64Data: string): Promise<{ verified: boolean; reason: string }> => {
  const ai = getAI();
  if (!ai) {
    // Fallback for demo without API Key
    return { verified: true, reason: "Demo Mode: Verification simulated (No API Key)" };
  }
  
  try {
      // 1. Convert profile URL to Base64
      const profileImageBase64 = await urlToBase64(profileImageUrl);
      
      // 2. Clean selfie data if it has prefix
      const cleanSelfie = selfieBase64Data.includes(',') ? selfieBase64Data.split(',')[1] : selfieBase64Data;

      // 3. Compare with Gemini
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: {
              parts: [
                  { inlineData: { mimeType: 'image/jpeg', data: profileImageBase64 } },
                  { inlineData: { mimeType: 'image/jpeg', data: cleanSelfie } },
                  { text: `Compare these two images. Image 1 is the user's profile picture. Image 2 is a live selfie. 
                  Are they the same person? 
                  Respond with this specific JSON schema:
                  { "match": boolean, "reason": "short explanation" }
                  ` }
              ]
          },
          config: {
              responseMimeType: 'application/json'
          }
      });
      
      const result = JSON.parse(response.text);
      return { verified: result.match, reason: result.reason };

  } catch (error) {
      console.error("Verification failed", error);
      return { verified: false, reason: "Technical error during verification. Please try again." };
  }
};