// src/App.jsx

// 1. Imports
import React, { useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css'; // Basic tab styling
import './App.css'; // Your custom styles

// Import all your logic
import * as Logic from './logic.js';

// Import chart components
import { Radar, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title, // Import Title
} from 'chart.js';

// Register chart components
ChartJS.register(
  RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title // Register Title
);

// 2. Main App Component
function App() {
  // 3. State (replaces st.session_state)
  const [submitted, setSubmitted] = useState(false);
  const [scores, setScores] = useState(null);
  const [archetype, setArchetype] = useState(null);
  const [recs, setRecs] = useState(null);
  const [shadow, setShadow] = useState(null);
  const [userName, setUserName] = useState("");
  const [storyLen, setStoryLen] = useState(8);
  const [activeTab, setActiveTab] = useState(0); // To control which tab is open

  const [mindfulnessExercise, setMindfulnessExercise] = useState("Box Breathing (4-4-4-4)");
  const [quizHistory, setQuizHistory] = useState([]);
  const archetypeClass = archetype ? `theme-${archetype.toLowerCase().replace(' ', '-')}` : '';

  // State for the quiz answers
  const defaultAnswers = Array(Logic.QUESTIONS.length).fill(2);
  const [responses, setResponses] = useState(defaultAnswers);
  
  // State for new tabs
  const [moodHistory, setMoodHistory] = useState([]);
  const [currentMood, setCurrentMood] = useState("😊 Happy");
  const [habitComplete, setHabitComplete] = useState(false);

  // 4. Handle Functions (like your button click)
  const handleQuizSubmit = () => {
    // Call your translated logic functions
    const T = Logic.scoreTraits(responses); // We pass responses
    const arch = Logic.getArchetypeFromTraits(T);
    const rec = Logic.recsFromTraits(T, arch);
    const sh = Logic.shadowFromTraits(T);

    // Create a new entry with today's date
    const newHistoryEntry = { 
      scores: T, 
      archetype: arch, 
      date: new Date().toLocaleDateString() 
    };
    // Save it to our history
    setQuizHistory([...quizHistory, newHistoryEntry]);

    // Set all the states (this triggers the UI to update)
    setScores(T);
    setArchetype(arch);
    setRecs(rec);
    setShadow(sh);
    setSubmitted(true);
    setActiveTab(1); // Switch to the "Results" tab
  };

  const handleResponseChange = (questionIndex, answerIndex) => {
    const newResponses = [...responses];
    newResponses[questionIndex] = answerIndex;
    setResponses(newResponses);
  };
  
  const handleLogMood = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newLog = {
      date: todayStr,
      mood: currentMood,
      habit: habitComplete,
    };
    // Add new log to history
    setMoodHistory([...moodHistory, newLog]);
  };

  const downloadFile = (content, fileName, contentType) => {
    const blob = new Blob([content], { type: contentType });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };

  const downloadReport = () => {
    // Build the report text (matches your Python version)
    const report = [
      `Name: ${userName || 'Anonymous'}`,
      `Archetype: ${archetype}`,
      `Tagline: ${recs.tagline}`,
      `Traits (0-100): ${Object.entries(scores).map(([k, v]) => `${k}=${v}`).join(", ")}`,
      "\nStudy Strategies:\n- " + recs.study.join("\n- "),
      "\nOrganization Tips:\n- " + recs.organize.join("\n- "),
      "\nMeditations:\n- " + recs.meditations.join("\n- "),
      "\nGeneral Tips:\n- " + recs.general_tips.join("\n- "),
      "\nBooks:\n- " + recs.books.join("\n- "),
      "\nMovies:\n- " + recs.movies.join("\n- "),
      "\nShadow Fears:\n- " + shadow.fears.join("\n- "),
      "\nShadow Patterns:\n- " + shadow.shadows.join("\n- "),
      "\nShadow Suggestions:\n- " + shadow.suggestions.join("\n- "),
    ];
    downloadFile(report.join("\n\n"), "personality_guidance.txt", "text/plain");
  };

  const downloadStory = () => {
    // NOTE: Make sure 'shadow.fairs' is not a typo. If it is, change to 'shadow.fears'
    const story = Logic.horror_story(userName, archetype, shadow.fears, scores, storyLen);
    downloadFile(story, "shadow_story.txt", "text/plain");
  };

  const getWorksheetContent = (selection) => {
    const worksheets = {
      "Self-Reflection Journal": "Date: ______\nHow did I feel today?\nWhat thoughts stood out?\nWhat am I grateful for?\n",
      "CBT Thought Record": "Date: ______\nSituation:\nEmotion:\nAutomatic Thought:\nEvidence For:\nEvidence Against:\nAlternative Thought:\nOutcome:\n",
      "Habit Tracker": "Date: ______\nHabit (describe):\nDid you complete it today? (Y/N)\nBarriers today:\nPlan for tomorrow:\n",
      "Gratitude Worksheet": "Date: ______\n3 things I'm grateful for today:\n1.\n2.\n3.\nHow can I express more gratitude?"
    };
    return worksheets[selection] || "";
  };


  // --- Data for Charts (must be inside the component) ---
  let radarData, radarOptions, barData, barOptions;
  if (submitted) {
    radarData = {
      labels: ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"],
      datasets: [{
        label: 'Your Score',
        data: [scores.O, scores.C, scores.E, scores.A, scores.N],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }],
    };
    radarOptions = {
      scales: { r: { angleLines: { display: true }, suggestedMin: 0, suggestedMax: 100 } },
    };
  }
  
  if (moodHistory.length > 0) {
    const moodCounts = moodHistory.reduce((acc, log) => {
      acc[log.mood] = (acc[log.mood] || 0) + 1;
      return acc;
    }, {});
    barData = {
      labels: Object.keys(moodCounts),
      datasets: [{
        label: 'Mood Count',
        data: Object.values(moodCounts),
        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 206, 86, 0.6)', 'rgba(255, 99, 132, 0.6)'],
      }],
    };
    barOptions = {
      plugins: { legend: { display: false } },
    };
  }

  // Format data for the new Line Chart
  // THIS IS THE CODE BLOCK THAT WAS MOVED TO THE CORRECT SPOT
  const lineChartData = {
    // Get all the dates for the X-axis
    labels: quizHistory.map(entry => entry.date), 
    datasets: [
      {
        label: 'Openness',
        data: quizHistory.map(entry => entry.scores.O),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0.1
      },
      {
        label: 'Conscientiousness',
        data: quizHistory.map(entry => entry.scores.C),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        tension: 0.1
      },
      {
        label: 'Extraversion',
        data: quizHistory.map(entry => entry.scores.E),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1
      },
      {
        label: 'Agreeableness',
        data: quizHistory.map(entry => entry.scores.A),
        borderColor: 'rgb(153, 102, 255)',
        backgroundColor: 'rgba(153, 102, 255, 0.5)',
        tension: 0.1
      },
      {
        label: 'Neuroticism',
        data: quizHistory.map(entry => entry.scores.N),
        borderColor: 'rgb(255, 159, 64)',
        backgroundColor: 'rgba(255, 159, 64, 0.5)',
        tension: 0.1
      }
    ],
  };


  // 5. Return the UI (this is JSX, which looks like HTML)
  return (
    <div className={`app-container ${archetypeClass}`}>
      {/* ---------- Sidebar (replaces st.sidebar) ---------- */}
      <div className="sidebar">
        <h3>About</h3>
        <p>Non-clinical, educational tool for your mini-project. Uses a short Big-Five style questionnaire to generate a mythic archetype, study tips, and a personalized PG-13 horror story.</p>
        <label>Your name (optional):</label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
        <label>Story length: {storyLen}</label>
        <input
          type="range"
          min="6"
          max="14"
          value={storyLen}
          onChange={(e) => setStoryLen(Number(e.target.value))}
        />
        <caption>Disclaimer: Educational only.</caption>
      </div>

      {/* ---------- Main Content (replaces st.tabs) ---------- */}
      <div className="main-content">
        <h1>🪞 Mythic Personality Mirror</h1>
        
        <Tabs selectedIndex={activeTab} onSelect={index => setActiveTab(index)}>
          <TabList>
            <Tab>Take Test</Tab>
            <Tab>Results & Guidance</Tab>
            <Tab>Horror Story</Tab>
            <Tab>Mood & Habit Tracker</Tab>
            <Tab>Dashboard</Tab>
            <Tab>Challenges & Quests</Tab>
            <Tab>Content Recommendations</Tab>
            <Tab>Mindfulness</Tab>
            <Tab>Worksheets & Journals</Tab>
            <Tab>The Oracle</Tab>
          </TabList>

          {/* ---------- Tab 1: Test ---------- */}
          <TabPanel>
            <h3>Answer honestly (first thought is usually best)</h3>
            
            <details>
              <summary>Tips for Taking the Test</summary>
              <ul>
                <li>Go with your first instinct.</li>
                <li>Be honest with yourself.</li>
                <li>No right or wrong answers.</li>
              </ul>
            </details>
            
            <div className="question-columns">
              <div className="column">
                {Logic.QUESTIONS.filter((_, i) => i % 2 === 0).map((q, i) => {
                  const q_index = i * 2;
                  return (
                    <QuestionBlock 
                      key={q_index} 
                      q={q} 
                      q_index={q_index}
                      response={responses[q_index]}
                      onResponseChange={handleResponseChange}
                    />
                  );
                })}
              </div>
              <div className="column">
                {Logic.QUESTIONS.filter((_, i) => i % 2 !== 0).map((q, i) => {
                  const q_index = (i * 2) + 1;
                  return (
                    <QuestionBlock 
                      key={q_index} 
                      q={q} 
                      q_index={q_index}
                      response={responses[q_index]}
                      onResponseChange={handleResponseChange}
                    />
                  );
                })}
              </div>
            </div>

            <hr />
            <button onClick={handleQuizSubmit}>Compute My Personality Profile</button>
          </TabPanel>

          {/* ---------- Tab 2: Results ---------- */}
          <TabPanel>
            {!submitted ? (
              <div className="notice">Please complete the test in the first tab.</div>
            ) : (
              <div>
                <div className="results-columns">
                  <div className="column">
                    {/* --- This is the new Archetype Card --- */}
                    <div className="archetype-card">
                      <ArchetypeIcon archetype={archetype} />
                      <h3 className="card-title">{archetype}</h3>
                      <p className="card-tagline">{recs.tagline}</p>
                    </div>
                    {/* --- End of Archetype Card --- */}
                    <div 
                      className="trait-badges" 
                      dangerouslySetInnerHTML={{ __html: Logic.trait_badges(scores) }} 
                    />
                    <div className="chart-container">
                      <Radar data={radarData} options={radarOptions} />
                    </div>
                  </div>
                  <div className="column">
                    <h3>Recommendations</h3>
                    <strong>Study Strategies</strong>
                    <ul>{recs.study.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    <strong>Organization Tips</strong>
                    <ul>{recs.organize.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    <strong>Meditations</strong>
                    <ul>{recs.meditations.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    <strong>General Tips</strong>
                    <ul>{recs.general_tips.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    <strong>Books to Explore</strong>
                    <p>{recs.books.join(", ")}</p>
                    <strong>Movies to Watch</strong>
                    <p>{recs.movies.join(", ")}</p>
                  </div>
                </div>
                <hr />
                <h3>Shadow Self (Blind Spots) & Gentle Support</h3>
                <p><strong>Likely Fears:</strong> {shadow.fears.join(', ')}</p>
                <p><strong>Shadow Patterns:</strong> {shadow.shadows.join(', ')}</p>
                <strong>Suggestions:</strong>
                <ul>{shadow.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
                
                <button onClick={downloadReport}>Download My Guidance (.txt)</button>
              </div>
            )}
          </TabPanel>

          {/* ---------- Tab 3: Horror Story ---------- */}
          <TabPanel>
             {!submitted ? (
              <div className="notice">Please complete the test in the first tab.</div>
            ) : (
              <div>
                <h3>Your Personalized Horror (PG-13, mythic tone)</h3>
                <div className="story-box">
                  {/* Call your JS horror_story function. Use <p> tags for paragraphs */}
                  {Logic.horror_story(userName, archetype, shadow.fears, scores, storyLen)
                        .split('\n\n')
                        .map((para, i) => <p key={i}>{para}</p>)}
                </div>
                <button onClick={downloadStory}>Download Story (.txt)</button>
              </div>
            )}
          </TabPanel>
          
          {/* ---------- Tab 4: Mood Tracker ---------- */}
          <TabPanel>
            <h3>Mood & Habit Tracker</h3>
            <div className="columns">
                <div className="column">
                  <label>Today's mood</label>
                  <select value={currentMood} onChange={(e) => setCurrentMood(e.target.value)}>
                    <option>😊 Happy</option>
                    <option>😐 Neutral</option>
                    <option>😞 Sad</option>
                  </select>
                </div>
                <div className="column">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={habitComplete}
                      onChange={(e) => setHabitComplete(e.target.checked)}
                    />
                    Completed your target habit today?
                  </label>
                </div>
            </div>
            <button onClick={handleLogMood}>Log Mood & Habit</button>
            
            {moodHistory.length > 0 && (
              <div className="mood-history">
                <hr />
                <h4>Mood Overview</h4>
                <div className="chart-container-small">
                  <Bar data={barData} options={barOptions} />
                </div>
                <h4>Mood & Habit Log</h4>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Mood</th>
                      <th>Habit Done</th>
                    </tr>
                  </thead>
                  <tbody>
                    {moodHistory.map((log, i) => (
                      <tr key={i}>
                        <td>{log.date}</td>
                        <td>{log.mood}</td>
                        <td>{log.habit ? '✔️' : '❌'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabPanel>

          {/* ---------- Tab 5: Dashboard ---------- */}
          <TabPanel>
            <h3>My Dashboard</h3>
            <button onClick={() => {
              setResponses(defaultAnswers); // Reset answers
              setActiveTab(0); // Go to the "Take Test" tab
            }}>
              Take the Quiz Again
            </button>  
            {!submitted ? (
              <div className="notice">No personality profile available yet. Complete the quiz on the 'Take Test' tab.</div>
            ) : (
              <div>
                <h4>Your Big Five Trait Scores</h4>
                <div className="columns-3">
                  <div className="column">
                    <div className="metric">Openness: {scores.O}%</div>
                    <progress value={scores.O} max="100"></progress>
                    <div className="metric">Conscientiousness: {scores.C}%</div>
                    <progress value={scores.C} max="100"></progress>
                  </div>
                  <div className="column">
                    <div className="metric">Extraversion: {scores.E}%</div>
                    <progress value={scores.E} max="100"></progress>
                    <div className="metric">Agreeableness: {scores.A}%</div>
                    <progress value={scores.A} max="100"></progress>
                  </div>
                  <div className="column">
                    <div className="metric">Neuroticism: {scores.N}%</div>
                    <progress value={scores.N} max="100"></progress>
                  </div>
                </div>
                <hr />
                <div className="chart-container">
                  <Radar data={radarData} options={radarOptions} />
                </div>
                <hr />
                <h4>Your Personality Over Time</h4>
                {quizHistory.length < 2 ? (
                  <div className="notice">
                    Take the quiz a second time to see your progress chart!
                  </div>
                ) : (
                  <div className="chart-container">
                    <Line data={lineChartData} />
                  </div>
                )}  

                <h4>Achievements 🏆</h4>
                <p>🏅 Quiz Completed, 📈 Mood Tracking Streak, 🎯 Consistent Study Habits</p>
              </div>
            )}
          </TabPanel>
          
          {/* ---------- Tab 6: Challenges & Quests ---------- */}
          <TabPanel>
            <h3>Custom Challenges & Quests</h3>
            <p>Based on your archetype, here are daily/weekly challenges.</p>
            {/* You would build state for these checkboxes if you want to track them */}
            <h4>Your {archetype || 'Personal'} Challenges</h4>
            <ul>
              <li>{Logic.getChallenges(archetype)[0]}</li>
              <li>{Logic.getChallenges(archetype)[1]}</li>
            </ul>
            <hr />
            <h4>Reflection</h4>
            <p>What did you learn or feel during your challenges this week?</p>
            <textarea placeholder="Write a short reflection..." />
          </TabPanel>

          {/* ---------- Tab 7: Content Recommendations ---------- */}
          <TabPanel>
            <h3>Content Recommendations</h3>
            <p>Personalized books, podcasts, videos, and music for you.</p>
            {(() => {
              // This IIFE (Immediately Invoked Function Expression) is fine
              // but we must check if archetype is null
              if (!archetype) return null; 
              const recs = Logic.getContentRecs(archetype);
              return (
                <div>
                  <h4>🎧 Podcasts</h4>
                  <ul>{recs.Podcasts.map(p => <li key={p}>{p}</li>)}</ul>
                  <h4>📚 Books</h4>
                  <ul>{recs.Books.map(b => <li key={b}>{b}</li>)}</ul>
                  <h4>▶️ Videos</h4>
                  <ul>{recs.Videos.map(v => <li key={v}>{v}</li>)}</ul>
                  <h4>🎵 Music</h4>
                  <ul>{recs.Music.map(m => <li key={m}>{m}</li>)}</ul>
                </div>
              );
            })()}
          </TabPanel>

          {/* ---------- Tab 8: Mindfulness ---------- */}
          <TabPanel>
            <h3>Guided Meditations & Mindfulness</h3>
            <p>Try these meditation/audiovisual guides to boost your focus and calm.</p>

            {/* This select box is now connected to state! */}
            <select 
              value={mindfulnessExercise} 
              onChange={(e) => setMindfulnessExercise(e.target.value)}
            >
              <option>Box Breathing (4-4-4-4)</option>
              <option>Body Scan Meditation</option>
              <option>Loving-Kindness</option>
              <option>Mindful Music</option>
            </select>

            <div className="mindfulness-content" style={{marginTop: '1.5rem'}}>
              {/* This component will change based on the state */}
              <MindfulnessContent exercise={mindfulnessExercise} />
            </div>
          </TabPanel>
          
          {/* ---------- Tab 9: Worksheets & Journals ---------- */}
          <TabPanel>
            <h3>Downloadable Worksheets & Journals</h3>
            <p>Download self-reflection journals and CBT exercises.</p>
            <select id="worksheet-select">
              <option>Self-Reflection Journal</option>
              <option>CBT Thought Record</option>
              <option>Habit Tracker</option>
              <option>Gratitude Worksheet</option>
            </select>
            <button onClick={() => {
              const selection = document.getElementById("worksheet-select").value;
              const content = getWorksheetContent(selection);
              downloadFile(content, `${selection.replace(/ /g, "_").toLowerCase()}.txt`, "text/plain");
            }}>
              Download Worksheet
            </button>
            <hr />
            <h4>Write Here (Journaling)</h4>
            <textarea id="journal-entry" placeholder="Write your thoughts..." style={{width: '100%', height: '150px'}} />
            <button onClick={() => {
              const entry = document.getElementById("journal-entry").value;
              if (entry) {
                downloadFile(entry, "my_journal_entry.txt", "text/plain");
              }
            }}>
              Download My Journal Entry
            </button>
          </TabPanel>

          {/* ---------- Tab 10: The Oracle ---------- */}
          <TabPanel>
            <h3>The Oracle's Advice</h3>
            {!submitted ? (
              <div className="notice">Please complete the test in the first tab to consult the Oracle.</div>
            ) : (
              <div>
                <p>You are the <strong>{archetype}</strong>. When you feel stuck, write your challenge below, and the Oracle will offer wisdom.</p>

                <label>What is your challenge?</label>
                <textarea 
                  id="oracle-prompt" 
                  placeholder="e.g., I am procrastinating on my main project..." 
                  style={{height: '100px'}}
                />

                <button onClick={() => {
                  const prompt = document.getElementById('oracle-prompt').value;
                  const advice = Logic.getOracleAdvice(archetype, scores, prompt);
                  document.getElementById('oracle-answer').innerHTML = advice;
                }}>
                  Ask the Oracle
                </button>

                <hr />
                <h4>The Oracle speaks:</h4>
                <div className="story-box" id="oracle-answer">
                  <p style={{fontStyle: 'italic', color: '#777'}}>The Oracle waits for your question...</p>
                </div>
              </div>
            )}
          </TabPanel>

        </Tabs>
      </div>
    </div>
  );
}

// 6. Helper Component for Questions (replaces st.radio)
function QuestionBlock({ q, q_index, response, onResponseChange }) {
  return (
    <div className="question-block">
      <p>{q_index + 1}. {q.text}</p>
      <fieldset className="likert-scale">
        <legend className="sr-only">Select your answer:</legend>
        {Logic.LIKERT.map((label, i) => (
          <label key={i}>
            <input
              type="radio"
              name={`q${q_index}`}
              value={i}
              checked={response === i}
              onChange={() => onResponseChange(q_index, i)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

// Helper Component for Mindfulness
function MindfulnessContent({ exercise }) {
  if (exercise === "Box Breathing (4-4-4-4)") {
    return (
      <div>
        <strong>Box Breathing (4-4-4-4):</strong>
        <ol>
          <li>Inhale for 4 seconds</li>
          <li>Hold your breath for 4 seconds</li>
          <li>Exhale slowly for 4 seconds</li>
          <li>Pause for 4 seconds</li>
        </ol>
      </div>
    );
  }

  if (exercise === "Body Scan Meditation") {
    return (
      <div>
        <strong>Body Scan Meditation:</strong>
        <p>Focus your attention on each part of your body, starting from the toes up to the head. Notice sensations without judgment.</p>
        {/* This is the YouTube video iframe */}
        <iframe 
          style={{width: '100%', aspectRatio: '16/9', marginTop: '1rem'}} 
          src="https://www.youtube.com/embed/w6T02g5hnT4" 
          title="YouTube video player" 
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen>
        </iframe>
      </div>
    );
  }

  if (exercise === "Loving-Kindness") {
    return (
      <div>
        <strong>Loving-Kindness:</strong>
        <p>Silently repeat phrases like 'May I be happy. May I be safe. May you be happy. May you be safe.' Send kindness to yourself and others.</p>
      </div>
    );
  }

  if (exercise === "Mindful Music") {
    return (
      <div>
        <strong>Mindful Music:</strong>
        <p>Play peaceful music to help create a mindful atmosphere.</p>
        <audio controls src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" style={{width: '100%', marginTop: '1rem'}}>
          Your browser does not support the audio element.
        </audio>
      </div>
    );
  }

  return null; // Default case
}

// Helper Component for Archetype Icon
function ArchetypeIcon({ archetype }) {
  const iconMap = {
    "Bannerbearer": "🚩",
    "Wayfinder": "🧭",
    "Runesmith": "🔨",
    "Hearthwarden": "🔥",
    "Iron Architect": "🏛️",
    "Seer of Depths": "🌊",
    "Grovekeeper": "🌳",
    "Sentinel": "🛡️",
    "Nightblade": "🌙",
    "Aether Weaver": "🔮"
  };
  // This returns the icon for the archetype, or a default sparkle if not found
  return (
    <div className="card-icon">
      {iconMap[archetype] || '✨'}
    </div>
  );
}

export default App;