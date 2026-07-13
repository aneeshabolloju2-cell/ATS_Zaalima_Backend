const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Analyzes resume text using Gemini AI.
 * Optionally compares it against a job description.
 * @param {string} resumeText - The parsed text from the resume.
 * @param {string} [jobDescription=''] - Optional job description to compare against.
 * @returns {Promise<Object>} - The JSON analysis result.
 */
const analyzeResume = async (resumeText, jobDescription = '') => {
  const prompt = `
    Analyze the following resume text.
    ${jobDescription ? `Compare it with the following job description:\n${jobDescription}\n` : ''}
    
    Provide a valid JSON response with the following structure:
    {
      "summary": "Brief summary of the candidate's profile",
      "skills": ["Skill1", "Skill2"],
      "experience": ["Experience 1", "Experience 2"],
      "education": ["Education 1", "Education 2"],
      "matchScore": ${jobDescription ? '85' : '0'}, 
      "missingSkills": ["Missing1", "Missing2"],
      "suggestions": ["Suggestion 1", "Suggestion 2"]
    }
    Make sure the 'matchScore' is a number between 0 and 100 representing the fit.
    
    Resume Text:
    ${resumeText}
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
    });

    const resultText = response.text;
    return JSON.parse(resultText);
  } catch (error) {
    console.error('Error with AI analysis:', error);
    throw new Error('Failed to analyze resume with AI');
  }
};

module.exports = { analyzeResume };
