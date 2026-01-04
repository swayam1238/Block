import { GoogleGenerativeAI } from '@google/generative-ai';
import natural from 'natural';
import nlp from 'compromise';
import { createError } from '../middleware/errorHandler';

export interface AISuggestions {
  spelling: string[];
  grammar: string[];
  suggestions: string[];
  confidence: number;
}

export interface TopicValidation {
  isValid: boolean;
  confidence: number;
  suggestions: string[];
  relatedTopics: string[];
}

export interface QuestionQuality {
  score: number;
  feedback: string[];
  suggestions: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export class AIService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;
  private spellcheck: natural.Spellcheck;
  private tokenizer: natural.WordTokenizer;
  private lastRateLimitTime: number = 0; // Track when we last hit rate limit
  private rateLimitCooldown: number = 60000; // Wait 60 seconds after rate limit

  constructor() {
    // Initialize Gemini if API key is available
    console.log('🔧 AI Service constructor - Environment check:');
    console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '***configured***' : 'NOT SET');
    console.log('GEMINI_MODEL:', process.env.GEMINI_MODEL || 'not set');

    if (process.env.GEMINI_API_KEY) {
      try {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Try gemini-pro first as it may have better quotas, fallback to gemini-2.0-flash
        const modelName = process.env.GEMINI_MODEL || 'gemini-pro';
        console.log(`📦 Using Gemini model: ${modelName}`);

        this.model = this.genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            maxOutputTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '2000'),
            temperature: parseFloat(process.env.GEMINI_TEMPERATURE || '0.7'),
          }
        });
        console.log('✅ AI Service model initialized successfully');
      } catch (error) {
        console.error('❌ Failed to initialize AI model:', error);
      }
    } else {
      console.log('❌ No GEMINI_API_KEY found in environment');
    }

    // Initialize natural language processing
    this.spellcheck = new natural.Spellcheck([]);
    this.tokenizer = new natural.WordTokenizer();
  }

  // Spell and grammar check using multiple approaches
  async checkSpellingAndGrammar(text: string): Promise<AISuggestions> {
    try {
      const suggestions: AISuggestions = {
        spelling: [],
        grammar: [],
        suggestions: [],
        confidence: 0.8
      };

      // Basic spell check using natural
      const words = this.tokenizer.tokenize(text);
      if (words) {
        for (const word of words) {
          if (word.length > 2 && !this.spellcheck.isCorrect(word)) {
            const corrections = this.spellcheck.getCorrections(word, 1);
            if (corrections.length > 0) {
              suggestions.spelling.push(`${word} → ${corrections[0]}`);
            }
          }
        }
      }

      // Grammar check using compromise
      const doc = nlp(text);
      const sentences = doc.sentences().out('array');

      // Basic grammar rules
      sentences.forEach((sentence: string, index: number) => {
        if (sentence.length > 0) {
          // Check for sentence capitalization
          if (sentence[0] !== sentence[0].toUpperCase()) {
            suggestions.grammar.push(`Sentence ${index + 1}: Should start with capital letter`);
          }

          // Check for ending punctuation
          if (!/[.!?]$/.test(sentence)) {
            suggestions.grammar.push(`Sentence ${index + 1}: Missing ending punctuation`);
          }
        }
      });

      // Use Gemini for advanced analysis if available
      if (this.model) {
        try {
          const prompt = `You are an expert English teacher. Analyze the text for spelling and grammar errors. Provide specific corrections and suggestions.

Text to analyze: "${text}"

Please provide:
1. Spelling corrections
2. Grammar improvements
3. Overall suggestions for better writing`;

          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          const aiSuggestions = response.text();

          if (aiSuggestions) {
            suggestions.suggestions.push(aiSuggestions);
            suggestions.confidence = 0.95;
          }
        } catch (error) {
          console.warn('Gemini API call failed, using local analysis only');
        }
      }

      return suggestions;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to check spelling and grammar: ${errorMessage}`, 500);
    }
  }

  // Topic validation
  async validateTopic(topic: string, subject: string, module?: string): Promise<TopicValidation> {
    try {
      const validation: TopicValidation = {
        isValid: true,
        confidence: 0.7,
        suggestions: [],
        relatedTopics: []
      };

      // Basic topic validation using NLP
      const doc = nlp(topic);
      const nouns = doc.nouns().out('array');
      const adjectives = doc.adjectives().out('array');

      if (nouns.length === 0) {
        validation.isValid = false;
        validation.suggestions.push('Topic should contain at least one noun');
      }

      // Use Gemini for advanced validation if available
      if (this.model) {
        try {
          const prompt = `You are an expert in ${subject}. Validate if the given topic is relevant and appropriate for this subject.

Topic: "${topic}"
Subject: ${subject}
${module ? `Module: ${module}` : ''}

Please provide:
1. Is this topic valid for the subject?
2. Specific suggestions for improvement
3. Related topics that might be more appropriate
4. Confidence level in your assessment`;

          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          const aiValidation = response.text();

          if (aiValidation) {
            validation.suggestions.push(aiValidation);
            validation.confidence = 0.9;
          }
        } catch (error) {
          console.warn('Gemini API call failed, using local validation only');
        }
      }

      return validation;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to validate topic: ${errorMessage}`, 500);
    }
  }

  // Question generation
  async generateQuestions(subject: string, module: string, topic: string, count: number, difficulty?: string, marks?: number, syllabus?: string): Promise<any[]> {
    try {
      if (this.model) {
        // Build comprehensive prompt with syllabus
        const difficultyLevels = {
          'easy': 'Basic concepts, straightforward application, direct recall of facts. Suitable for students who need to build foundational understanding.',
          'medium': 'Moderate complexity, requires analysis and application of concepts. Students need to connect ideas and apply them to solve problems.',
          'hard': 'Advanced concepts, complex problem-solving, multi-step reasoning. Requires deep understanding and ability to synthesize multiple concepts.'
        };

        const difficultyDesc = difficultyLevels[difficulty?.toLowerCase() as keyof typeof difficultyLevels] || difficultyLevels.medium;

        let prompt = `You are an expert ${subject} teacher and curriculum designer with years of experience creating high-quality examination questions.

**TASK**: Generate exactly ${count} unique, original ${difficulty || 'medium'} difficulty questions for ${subject}${module ? ` in the module "${module}"` : ''}${topic && topic !== 'Mixed Topics' ? ` on the topic "${topic}"` : ''}.

**SYLLABUS CONTEXT**:${syllabus ? `\n${syllabus}\n\nIMPORTANT: All questions MUST be aligned with this syllabus. Use the syllabus topics, learning objectives, and content areas to create relevant questions.` : '\nGenerate questions that are appropriate for the subject and topic provided.'}

**DIFFICULTY LEVEL**: ${difficultyDesc}

**REQUIREMENTS FOR EACH QUESTION**:
1. **Content Quality**: 
   - Questions must be clear, unambiguous, and educationally valuable
   - Each question should test understanding, not just memorization
   - Questions should be appropriate for the specified difficulty level
   - Avoid vague or trick questions

2. **Subject Alignment**:
   - Questions must be directly related to ${subject}
   ${module ? `- Must relate to the module: ${module}` : ''}
   ${topic && topic !== 'Mixed Topics' ? `- Must cover the topic: ${topic}` : '- Should cover various topics appropriate for the subject'}

3. **Difficulty Specifications**:
   - ${difficulty === 'easy' || !difficulty ? 'Easy: Single-concept questions, straightforward calculations, direct definitions' : ''}
   - ${difficulty === 'medium' ? 'Medium: Multi-step problems, application of concepts, analysis required' : ''}
   - ${difficulty === 'hard' ? 'Hard: Complex multi-step problems, synthesis of multiple concepts, critical thinking required' : ''}

4. **Marks Distribution**: Each question is worth ${marks || 5} marks. The complexity and length should be appropriate for ${marks || 5} marks.

5. **Question Variety**: Ensure questions cover different aspects of the ${topic && topic !== 'Mixed Topics' ? `topic "${topic}"` : 'subject'}. Avoid repetition.

**QUESTION STRUCTURE**: Each question MUST be structured with a main question and 2-4 subquestions (labeled a, b, c, d). The format should be:
- Main question context or introduction (optional, can be omitted if not needed)
- Subquestion a) [first part]
- Subquestion b) [second part]
- Subquestion c) [third part] (optional)
- Subquestion d) [fourth part] (optional)

**OUTPUT FORMAT**: Provide a JSON array with exactly ${count} question objects. Each object must have:
{
  "question": "The complete question text with subquestions. Format: 'Main question text (if any)\na) First subquestion\nb) Second subquestion\nc) Third subquestion (optional)\nd) Fourth subquestion (optional)'",
  "subquestions": [
    {"label": "a", "text": "First subquestion text", "marks": ${Math.floor((marks || 5) * 0.3)}},
    {"label": "b", "text": "Second subquestion text", "marks": ${Math.floor((marks || 5) * 0.3)}},
    {"label": "c", "text": "Third subquestion text (optional)", "marks": ${Math.floor((marks || 5) * 0.2)}}
  ],
  "answer": "The correct, complete answer for all subquestions with step-by-step explanation where applicable",
  "explanation": "Detailed explanation showing the reasoning, methodology, or approach to solve each subquestion",
    "difficulty": "${difficulty || 'medium'}",
  "marks": ${marks || 5},
  "topic": "${topic}",
  "learningObjective": "Brief description of what this question tests"
}

**CRITICAL**: 
- Generate ACTUAL questions, not placeholders like "Sample question"
- Each question must be unique and different from others
- Questions should be solvable and have clear, correct answers
- For mathematics: Include actual calculations, equations, or problems
- For other subjects: Include specific scenarios, case studies, or concrete examples
- Ensure the question text is complete and self-contained

**EXAMPLE OF GOOD QUESTION FORMAT** (for ${subject}):
${subject.toLowerCase().includes('math') ?
            `Question: "Solve the following:\na) Find the discriminant of the quadratic equation 2x² + 5x - 3 = 0\nb) Using the quadratic formula, solve for x\nc) Verify your solutions by substituting back into the original equation"` :
            subject.toLowerCase().includes('physics') ?
              `Question: "A car accelerates from rest at 2 m/s² for 10 seconds.\na) Calculate the final velocity of the car\nb) Calculate the distance traveled by the car\nc) If the car continues at this final velocity for another 5 seconds, how far does it travel in total?"` :
              `Question: "Answer the following:\na) Explain the concept of [topic]\nb) Provide a real-world example of its application\nc) Discuss the implications or significance of this concept"`}

**CRITICAL FORMATTING**:
- Always include subquestions labeled as a), b), c), d) within each question
- Each subquestion should be on a new line
- The question text should naturally flow: main context (if any) followed by subquestions

Now generate exactly ${count} ${difficulty || 'medium'} difficulty questions for ${subject}${topic && topic !== 'Mixed Topics' ? ` on ${topic}` : ''} based on the syllabus and requirements above.`;

        console.log('📝 Enhanced prompt generated with syllabus support');

        // Check if we recently hit rate limit - wait longer if so
        const timeSinceLastRateLimit = Date.now() - this.lastRateLimitTime;
        if (this.lastRateLimitTime > 0 && timeSinceLastRateLimit < this.rateLimitCooldown) {
          const remainingWait = this.rateLimitCooldown - timeSinceLastRateLimit;
          console.log(`⏸️ Rate limit cooldown active. Waiting ${Math.ceil(remainingWait / 1000)} more seconds...`);
          await new Promise(resolve => setTimeout(resolve, remainingWait));
        }

        // Retry logic with exponential backoff for rate limit errors
        const maxRetries = 3;
        let lastError: any = null;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          try {
            if (attempt > 0) {
              // Longer delays for rate limit retries
              const delay = Math.min(5000 * Math.pow(2, attempt - 1), 60000); // Start at 5s, max 60s
              console.log(`⏳ Retry attempt ${attempt}/${maxRetries} after ${Math.ceil(delay / 1000)}s delay...`);
              await new Promise(resolve => setTimeout(resolve, delay));
            }

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const content = response.text();

            // Success - break out of retry loop
            lastError = null;

            if (content) {
              try {
                // Remove markdown code blocks if present
                let cleanContent = content;
                if (content.includes('```json')) {
                  cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
                  console.log('🧹 Cleaned content:', cleanContent);
                }

                // Try to parse the content
                let parsedContent = JSON.parse(cleanContent);
                console.log('✅ Parsed content:', parsedContent);

                // If the parsed content has a 'question' field that contains JSON, parse that too
                if (parsedContent.question && typeof parsedContent.question === 'string') {
                  try {
                    const innerQuestions = JSON.parse(parsedContent.question);
                    console.log('✅ Inner questions parsed:', innerQuestions);
                    return Array.isArray(innerQuestions) ? innerQuestions : [innerQuestions];
                  } catch (innerError) {
                    console.log('❌ Failed to parse inner question JSON, using outer content');
                  }
                }

                let result = Array.isArray(parsedContent) ? parsedContent : [parsedContent];

                // Normalize question objects to ensure they have the correct structure
                result = result.map((q: any, index: number) => {
                  // Handle both "question" and "content" fields
                  let questionText = q.question || q.content || q.text || '';
                  const answerText = q.answer || q.solution || '';
                  const explanationText = q.explanation || q.steps || q.reasoning || '';

                  // If subquestions array exists, format the question text with subquestions
                  if (q.subquestions && Array.isArray(q.subquestions) && q.subquestions.length > 0) {
                    const subquestionsText = q.subquestions.map((sq: any) => {
                      const label = sq.label || '';
                      const text = sq.text || sq.question || '';
                      return `${label}) ${text}`;
                    }).join('\n');

                    // Only append if not already present in the main question text
                    // Check for the presence of the first subquestion label or text to avoid duplication
                    const firstSubQ = q.subquestions[0];
                    const firstLabel = firstSubQ.label ? `${firstSubQ.label})` : 'a)';
                    const firstText = firstSubQ.text || firstSubQ.question || '';

                    const alreadyHasSubquestions = questionText.includes(firstLabel) ||
                      (firstText && questionText.includes(firstText));

                    if (!alreadyHasSubquestions) {
                      questionText = questionText ? `${questionText}\n${subquestionsText}` : subquestionsText;
                    }
                  }

                  // Ensure question has subquestions format (a, b, c) even if not explicitly provided
                  if (!questionText.includes('a)') && !questionText.includes('b)')) {
                    // Try to parse if it's already formatted but not detected
                    const lines = questionText.split('\n').filter((line: string) => line.trim());
                    if (lines.length >= 2) {
                      // Format as subquestions if we have multiple lines
                      questionText = lines.map((line: string, idx: number) => {
                        if (idx === 0 && !line.match(/^[a-d]\)/)) {
                          return line; // First line is main question
                        }
                        const letter = String.fromCharCode(97 + (idx - 1)); // a, b, c, d
                        if (!line.match(/^[a-d]\)/)) {
                          return `${letter}) ${line}`;
                        }
                        return line;
                      }).join('\n');
                    }
                  }

                  return {
                    question: questionText || `Question ${index + 1}`,
                    content: questionText || `Question ${index + 1}`, // For compatibility
                    answer: answerText || 'Answer not provided',
                    explanation: explanationText || 'Explanation not provided',
                    difficulty: q.difficulty || difficulty || 'medium',
                    marks: q.marks || marks || 5,
                    topic: q.topic || topic || 'General',
                    learningObjective: q.learningObjective || q.objective || '',
                    subquestions: q.subquestions || [] // Preserve subquestions array if available
                  };
                });

                console.log('✅ Final normalized result:', result);
                return result;
              } catch (parseError) {
                console.log('❌ Failed to parse AI response as JSON:', parseError);
                console.log('📝 Using fallback with content:', content);
                return [{ question: content, answer: 'Generated by AI', explanation: 'Please review and format manually' }];
              }
            }

            // If no content, break and use fallback
            break;
          } catch (error: any) {
            lastError = error;
            const errorMessage = error?.message || String(error);

            // Check if it's a rate limit error (429)
            const isRateLimit = errorMessage.includes('429') ||
              errorMessage.includes('RATE_LIMIT') ||
              errorMessage.includes('Quota exceeded') ||
              errorMessage.includes('Too Many Requests');

            if (isRateLimit) {
              // Record the rate limit time
              this.lastRateLimitTime = Date.now();

              if (attempt < maxRetries) {
                console.log(`⚠️ Rate limit error on attempt ${attempt + 1}/${maxRetries + 1}. Will retry...`);
                continue; // Retry
              } else {
                // Max retries reached for rate limit - use fallback instead of throwing
                console.error('❌ Rate limit exceeded after all retries. Using fallback questions.');
                console.warn('⚠️ Google Gemini API quota exceeded. Please wait a few minutes before trying again.');
                console.warn('💡 Tip: Check your Google Cloud Console quota settings or try switching to gemini-pro model.');
                // Return fallback questions instead of throwing error
                return this.generateFallbackQuestions(subject, topic, count, difficulty, marks);
              }
            } else {
              // Non-rate-limit error, throw immediately
              throw error;
            }
          }
        }

        // If we get here, there was an error and we've exhausted retries
        if (lastError) {
          throw lastError;
        }
      }

      // Fallback: generate basic questions
      return this.generateFallbackQuestions(subject, topic, count, difficulty, marks);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to generate questions: ${errorMessage}`, 500);
    }
  }

  // Question quality analysis
  async analyzeQuestionQuality(question: string, answer?: string, subject?: string, topic?: string): Promise<QuestionQuality> {
    try {
      const quality: QuestionQuality = {
        score: 0.7,
        feedback: [],
        suggestions: [],
        difficulty: 'medium'
      };

      // Basic quality checks
      if (question.length < 10) {
        quality.feedback.push('Question is too short');
        quality.score -= 0.2;
      }

      if (question.length > 200) {
        quality.feedback.push('Question is too long');
        quality.score -= 0.1;
      }

      if (question.includes('?')) {
        quality.feedback.push('Question format is good');
        quality.score += 0.1;
      }

      // Use Gemini for advanced analysis if available
      if (this.model) {
        try {
          const prompt = `You are an expert ${subject || 'education'} evaluator. Analyze the quality of this question and provide feedback.

Question: "${question}"
${answer ? `Answer: "${answer}"` : ''}
${topic ? `Topic: ${topic}` : ''}

Please provide:
1. Quality score (1-10)
2. Specific feedback points
3. Suggestions for improvement
4. Difficulty assessment (easy/medium/hard)
5. Overall recommendation`;

          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          const aiAnalysis = response.text();

          if (aiAnalysis) {
            quality.suggestions.push(aiAnalysis);
            quality.score = Math.min(1.0, quality.score + 0.2);
          }
        } catch (error) {
          console.warn('Gemini API call failed, using local analysis only');
        }
      }

      // Normalize score
      quality.score = Math.max(0, Math.min(1, quality.score));

      // Determine difficulty based on score
      if (quality.score >= 0.8) quality.difficulty = 'easy';
      else if (quality.score >= 0.6) quality.difficulty = 'medium';
      else quality.difficulty = 'hard';

      return quality;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to analyze question quality: ${errorMessage}`, 500);
    }
  }

  // Answer key generation
  async generateAnswerKey(question: string, subject?: string, topic?: string): Promise<any> {
    try {
      if (this.model) {
        const prompt = `You are an expert ${subject || 'teacher'}. Generate a comprehensive answer key for the given question.

Question: "${question}"
${topic ? `Topic: ${topic}` : ''}

Please provide:
1. Step-by-step solution
2. Key concepts covered
3. Common mistakes to avoid
4. Alternative solution methods
5. Grading rubric`;

        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        const content = response.text();

        if (content) {
          return { answer: content, generated: true };
        }
      }

      // Fallback answer
      return {
        answer: 'Answer key generation requires AI service. Please provide manually.',
        generated: false
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to generate answer key: ${errorMessage}`, 500);
    }
  }

  // Content analysis
  async analyzeContent(content: string, contentType: string, subject?: string): Promise<any> {
    try {
      const analysis = {
        contentType,
        subject,
        wordCount: content.split(' ').length,
        characterCount: content.length,
        readability: this.calculateReadability(content),
        topics: this.extractTopics(content),
        suggestions: [] as string[]
      };

      // Use Gemini for advanced content analysis if available
      if (this.model) {
        try {
          const prompt = `You are an expert content analyst. Analyze this ${contentType} content and provide insights.

Content: "${content.substring(0, 500)}..."
Content Type: ${contentType}
${subject ? `Subject: ${subject}` : ''}

Please provide:
1. Content quality assessment
2. Key themes and topics
3. Suggestions for improvement
4. Educational value assessment
5. Target audience recommendations`;

          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          const aiAnalysis = response.text();

          if (aiAnalysis) {
            analysis.suggestions.push(aiAnalysis);
          }
        } catch (error) {
          console.warn('Gemini API call failed, using local analysis only');
        }
      }

      return analysis;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw createError(`Failed to analyze content: ${errorMessage}`, 500);
    }
  }

  // Private helper methods
  private generateFallbackQuestions(subject: string, topic: string, count: number, difficulty?: string, marks?: number): any[] {
    const questions = [];
    for (let i = 1; i <= count; i++) {
      // Generate fallback questions with subquestions format
      questions.push({
        question: `[AI Service Unavailable] Question ${i} about ${topic}:\n\nThe AI service is currently experiencing high traffic (Rate Limit Exceeded). Please try again in a few minutes.\n\nIn the meantime, you can edit this placeholder to add your own question about ${topic}.`,
        content: `[AI Service Unavailable] Question ${i} about ${topic}:\n\nThe AI service is currently experiencing high traffic (Rate Limit Exceeded). Please try again in a few minutes.\n\nIn the meantime, you can edit this placeholder to add your own question about ${topic}.`,
        answer: `Answer for question ${i}: [Please replace with actual answer]`,
        explanation: `The AI service quota has been exceeded (429 Too Many Requests). This is a temporary limitation of the free tier model.`,
        difficulty: difficulty || 'medium',
        marks: marks || 5,
        topic: topic,
        learningObjective: 'Placeholder question - needs manual review',
        isFallback: true
      });
    }
    console.warn(`⚠️ Generated ${count} fallback placeholder questions due to API limitations`);
    return questions;
  }

  private calculateReadability(text: string): number {
    const words = text.split(' ').length;
    const sentences = text.split(/[.!?]+/).length;
    const syllables = text.toLowerCase().replace(/[^a-z]/g, '').split('').filter(char => 'aeiou'.includes(char)).length;

    if (words === 0 || sentences === 0) return 0;

    // Flesch Reading Ease formula
    return 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words));
  }

  private extractTopics(text: string): string[] {
    const doc = nlp(text);
    const nouns = doc.nouns().out('array');
    const uniqueNouns = [...new Set(nouns)];
    return uniqueNouns.slice(0, 5).filter((noun): noun is string => typeof noun === 'string'); // Return top 5 unique nouns as topics
  }

  // Get AI suggestions for question improvement
  async getQuestionSuggestions(question: string, answer?: string): Promise<string[]> {
    console.log('🤖 getQuestionSuggestions called with question:', question.substring(0, 50) + '...');
    console.log('🤖 Model available:', !!this.model);

    if (this.model && question) {
      try {
        const prompt = `Analyze this question and provide improvement suggestions:
        
Question: "${question}"
${answer ? `Answer: "${answer}"` : ''}

Please provide 3-5 specific suggestions to improve this question. Focus on:
1. Clarity and wording
2. Completeness of information
3. Educational value
4. Grammar and structure

Return suggestions as a JSON array of strings.`;

        console.log('🤖 Calling Gemini API...');
        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        const content = response.text();
        console.log('🤖 Gemini API response received, length:', content.length);

        try {
          const suggestions = JSON.parse(content);
          console.log('🤖 Parsed suggestions:', suggestions);
          return Array.isArray(suggestions) ? suggestions : [suggestions];
        } catch {
          // If JSON parsing fails, extract suggestions from text
          const lines = content.split('\n').filter((line: string) => line.trim());
          console.log('🤖 Using text parsing, lines:', lines.length);
          return lines.slice(0, 5); // Return first 5 lines as suggestions
        }
      } catch (error) {
        console.warn('❌ AI suggestions failed, using fallback:', error);
      }
    } else {
      console.log('❌ No model available or no question provided');
    }

    // Fallback suggestions
    return [
      'Consider adding more context to the question',
      'The answer could be more detailed',
      'Grammar check: Review sentence structure',
      'Ensure the question tests the intended learning objective',
      'Consider adding examples or diagrams if helpful'
    ];
  }

  // Parse question file using AI/OCR
  async parseQuestionFile(file: Express.Multer.File): Promise<any> {
    try {
      const fileType = file.mimetype;
      let extractedText = '';

      // Handle different file types
      if (fileType.startsWith('text/')) {
        extractedText = file.buffer.toString('utf-8');
      } else if (fileType === 'application/pdf') {
        // For PDF files, we would need a PDF parser library
        // For now, return mock data
        extractedText = 'PDF content would be extracted here';
      } else if (fileType.startsWith('image/')) {
        // For image files, we would need OCR
        // For now, return mock data
        extractedText = 'Image content would be extracted via OCR here';
      }

      // Use AI to parse the extracted text
      if (this.model && extractedText) {
        try {
          const prompt = `Parse this question content and extract the following information in JSON format:
          
Content: "${extractedText}"

Extract and return:
{
  "content": "The main question text",
  "answer": "The answer to the question",
  "difficulty": 1-3 (1=easy, 2=medium, 3=hard),
  "marks": "Estimated marks (1-20)",
  "subjectName": "Subject name (e.g., Mathematics, Physics)",
  "subjectCode": "Subject code (e.g., MATH101, PHY201)",
  "moduleId": "Module number (1-10)",
  "topicName": "Topic name (e.g., Calculus, Algebra)",
  "confidence": "Confidence score (0-1)"
}`;

          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          const content = response.text();

          try {
            return JSON.parse(content);
          } catch {
            // If JSON parsing fails, return structured data
            return {
              content: extractedText,
              answer: 'Answer not found',
              difficulty: 2,
              marks: 5,
              subjectName: 'General',
              subjectCode: 'GEN101',
              moduleId: 1,
              topicName: 'General Topic',
              confidence: 0.5
            };
          }
        } catch (error) {
          console.warn('AI parsing failed, using fallback:', error);
        }
      }

      // Fallback parsing
      return {
        content: extractedText,
        answer: 'Answer not found',
        difficulty: 2,
        marks: 5,
        subjectName: 'General',
        subjectCode: 'GEN101',
        moduleId: 1,
        topicName: 'General Topic',
        confidence: 0.3
      };

    } catch (error) {
      console.error('File parsing error:', error);
      throw new Error('Failed to parse question file');
    }
  }
}
